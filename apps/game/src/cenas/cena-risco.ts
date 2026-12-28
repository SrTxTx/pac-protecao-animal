import Phaser from 'phaser';
import { CHAO } from '../arte/entardecer/composicao';
import { buscarAnimal, buscarCasoDeRisco, buscarSinal } from '../conteudo/biblioteca';
import type { Animal, CasoDeRisco, Sinal } from '../conteudo/esquemas';
import type { RespostaJulgada } from '../dominio/estatisticas-da-partida';
import { RecuoSeguro } from '../dominio/recuo-seguro';
import type { AtencaoDoAnimal } from '../dominio/recuo-seguro';
import type { Tema } from '../dominio/relatorio';
import { PainelDeRecuo } from '../interface/painel-de-recuo';
import { Passadas } from '../som/passadas';
import { descreverAtencao, resumirCalma, TEXTOS } from '../textos';
import { Ambiente } from './ambiente';
import { AnimalAnimado, POSICAO } from './animal-animado';
import { anotarResposta } from './anotar-resposta';
import { mostrarConclusao } from './conclusao';
import { CENA } from './contexto';
import type { ContextoDoJogo } from './contexto';
import { decidir } from './decisoes';
import type { Escolha } from './decisoes';
import { Enquadramento } from './enquadramento';
import { observarSinal } from './observacao';
import { PessoaAnimada } from './pessoa-animada';
import { VisitaEmCena } from './visita-em-cena';
import { darVozAoAnimal } from './voz-em-cena';

const VOLUNTARIO = { perto: 352, seguro: 470, y: CHAO.pessoas + 5 };
const EQUIPE = { entrada: 640, x: 522, y: CHAO.pessoas };
const INVESTIDA = 34;
const PAUSA_DA_INVESTIDA = 900;
const INTERVALO_MAXIMO = 50;
const PASSO_DO_VOLUNTARIO = 14;

export class CenaRisco extends Phaser.Scene {
  private caso!: CasoDeRisco;
  private animal!: Animal;
  private ambiente!: Ambiente;
  private enquadramento!: Enquadramento;
  private cachorro!: AnimalAnimado;
  private voluntario!: PessoaAnimada;
  private limiteDireito = 0;
  private readonly passadas = new Passadas(PASSO_DO_VOLUNTARIO);
  private recuo: RecuoSeguro | undefined;
  private painelDeRecuo!: PainelDeRecuo;
  private aoTerminarDeRecuar: () => void = () => undefined;

  constructor(private readonly contexto: ContextoDoJogo) {
    super(CENA.risco);
  }

  init({ casoId }: { casoId: string }): void {
    this.caso = buscarCasoDeRisco(casoId);
    this.animal = buscarAnimal(this.caso.animalId);
    this.recuo = undefined;
    this.limiteDireito = 0;
  }

  create(): void {
    const { palco, progresso, legenda, controles, som } = this.contexto;
    palco.mostrar('caso');
    som.ambientar({ musica: 'risco', zona: this.caso.zonaId });
    palco.definirTensao(0.6);
    legenda.esconder();
    progresso.descobrir(this.caso.id);
    this.ambiente = new Ambiente(this, this.caso.cenario);
    this.enquadramento = new Enquadramento(this.cameras.main, palco);
    this.cachorro = new AnimalAnimado(this, this.animal, this.caso.leituras[0] ?? 'rosnando');
    this.cachorro.voz = darVozAoAnimal(som, this.animal);
    this.cachorro.raboBalancando = this.caso.raboBalancando;
    this.voluntario = new PessoaAnimada(this, 'voluntario', VOLUNTARIO.perto, VOLUNTARIO.y);
    this.painelDeRecuo = new PainelDeRecuo([controles.criarBotaoDeSentido('esquerda', TEXTOS.aproximar), controles.criarBotaoDeSentido('direita', TEXTOS.recuar)]);
    void this.conduzir();
  }

  override update(tempo: number, intervalo: number): void {
    const { binoculo } = this.contexto;
    this.ambiente.atualizar(tempo, this.enquadramento.acompanhar(POSICAO.x, Math.max(this.voluntario.x, this.limiteDireito)));
    this.cachorro.atualizar(intervalo);
    if (binoculo.aberto) binoculo.mostrar(this.cachorro.retrato);
    if (this.recuo) this.recuar(this.recuo, Math.min(intervalo, INTERVALO_MAXIMO));
  }

  private async conduzir(): Promise<void> {
    const { painel, progresso } = this.contexto;
    const { abertura, reacao, chegada } = this.caso;
    await painel.conversar(this.animal.nome, [abertura], TEXTOS.observar);
    await this.lerCorpo();
    await this.escolher(reacao, 'reacao');
    const patinhas = await this.recuarComCalma();
    progresso.registrarPatinhas(this.caso.id, patinhas);
    await painel.conversar(TEXTOS.radio, [chegada, resumirCalma(patinhas)]);
    const visita = await this.receberVisita();
    await this.escolher(this.caso, 'final');
    this.voluntario.assumirGesto('acenando');
    await visita?.irEmbora();
    await this.receberEquipe();
    await painel.conversar(TEXTOS.equipe, [this.caso.conclusao], TEXTOS.verFicha);
    this.scene.start(await mostrarConclusao(this.contexto, this.caso));
  }

  private anotar(tema: Tema, item: string, julgada: RespostaJulgada): void {
    anotarResposta(this.contexto, { tema, casoId: this.caso.id, item }, julgada);
  }

  private async lerCorpo(): Promise<void> {
    const { leituras, mudouDeSinal } = this.caso;
    for (const sinalId of leituras) {
      this.cachorro.mostrarSinal(sinalId);
      if (sinalId !== leituras[0] && mudouDeSinal) await this.contexto.painel.conversar(this.animal.nome, [mudouDeSinal], TEXTOS.observar);
      await this.lerSinal(sinalId);
    }
  }

  private async lerSinal(sinalId: Sinal['id']): Promise<void> {
    const { pistas, ...lido } = buscarSinal(sinalId, this.animal.especie);
    const sinal = { ...lido, pistas: { ...pistas, ...this.caso.pistas } };
    let entendeu = false;
    while (!entendeu)
      await observarSinal(this.contexto, sinal, (sentimento, tempoMs) => {
        entendeu = sentimento === sinal.sentimento;
        this.anotar('sinais', sinalId, { escolha: sentimento, acertou: entendeu, tempoMs });
        return entendeu;
      });
  }

  private async escolher(escolha: Escolha, item: string): Promise<void> {
    const { painel } = this.contexto;
    const certa = await decidir(painel, escolha, julgada => this.anotar('decisao', item, julgada));
    if (certa) await painel.conversar(certa.rotulo, [certa.mensagem]);
  }

  private async recuarComCalma(): Promise<RecuoSeguro['patinhas']> {
    const { painel, legenda } = this.contexto;
    const recuo = new RecuoSeguro(this.caso.distracoes);
    while (!recuo.concluido) {
      this.recuo = recuo;
      const inicio = performance.now();
      painel.exibir(this.painelDeRecuo.elemento);
      await new Promise<void>(resolver => { this.aoTerminarDeRecuar = resolver; });
      this.anotar('calma', 'recuo', { escolha: recuo.provocado ? 'provocou' : 'recuou', acertou: !recuo.provocado, tempoMs: performance.now() - inicio });
      if (recuo.provocado) await this.tentarDeNovo(recuo);
    }
    legenda.esconder();
    this.cachorro.mostrarSinal('farejando');
    this.cachorro.caminharParaFrente(this.caso.saidaDoCanto ?? 0);
    return recuo.patinhas;
  }

  private recuar(recuo: RecuoSeguro, intervalo: number): void {
    const { controles, legenda, palco } = this.contexto;
    recuo.avancar(intervalo, controles.direcao.x);
    this.voluntario.deslocar(VOLUNTARIO.perto + ((VOLUNTARIO.seguro - VOLUNTARIO.perto) * recuo.afastamento) / 100 - this.voluntario.x);
    if (this.passadas.pisou({ x: this.voluntario.x, y: 0 })) this.contexto.som.tocar('passo');
    this.cachorro.mostrarSinal(this.escolherPostura(recuo.atencao));
    this.painelDeRecuo.atualizar(recuo);
    legenda.mostrar(descreverAtencao(this.animal.nome, recuo.atencao));
    palco.definirTensao(recuo.alerta / 100);
    if (!recuo.concluido && !recuo.provocado) return;
    this.recuo = undefined;
    this.voluntario.assumirGesto('parado');
    this.aoTerminarDeRecuar();
  }

  private escolherPostura(atencao: AtencaoDoAnimal): Sinal['id'] {
    return atencao === 'virando' ? 'lambendoLabios' : this.caso.posturas[atencao];
  }

  private async tentarDeNovo(recuo: RecuoSeguro): Promise<void> {
    const { painel, legenda } = this.contexto;
    legenda.esconder();
    this.cachorro.mostrarSinal(this.caso.posturas.encarando);
    this.cachorro.investir(INVESTIDA);
    await this.esperar(PAUSA_DA_INVESTIDA);
    await painel.conversar(TEXTOS.oQueAconteceu, [this.caso.provocou], TEXTOS.tentarDeNovo);
    recuo.recomecar();
    this.cachorro.voltarAoLugar();
    this.voluntario.posicionar(VOLUNTARIO.perto);
  }

  private async receberVisita(): Promise<VisitaEmCena | undefined> {
    const { quemPassa } = this.caso;
    if (!quemPassa) return undefined;
    const visita = new VisitaEmCena(this, quemPassa);
    this.limiteDireito = EQUIPE.x;
    await visita.chegar(EQUIPE.x);
    return visita;
  }

  private async receberEquipe(): Promise<void> {
    this.contexto.palco.definirTensao(0);
    this.ambiente.definirCalma(1);
    const equipe = new PessoaAnimada(this, 'equipe', EQUIPE.entrada, EQUIPE.y);
    this.voluntario.assumirGesto('acenando');
    await equipe.andarAte(EQUIPE.x);
  }

  private esperar(duracao: number): Promise<void> {
    return new Promise(resolver => this.time.delayedCall(duracao, resolver));
  }
}
