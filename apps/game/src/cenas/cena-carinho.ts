import Phaser from 'phaser';
import { medirEscala } from '../arte/animal-fisico';
import { CHAO } from '../arte/entardecer/composicao';
import { buscarConvidado } from '../conteudo/convidados';
import type { Convidado } from '../conteudo/convidados';
import { criarElemento } from '../interface/elementos';
import { TEXTOS } from '../textos';
import { despedirDaRua, TEXTOS_DOS_MORADORES } from '../textos-dos-moradores';
import type { Patinhas } from '../dominio/desafios';
import type { DesafioEscolhido } from '../dominio/rodizio-de-desafios';
import type { MomentoDoCarinho } from '../dominio/carinho';
import type { ReacaoAoDesafio } from '../arte/reacao-ao-desafio';
import { Ambiente } from './ambiente';
import { AnimalAnimado } from './animal-animado';
import { CoracoesDoCarinho } from './coracoes-do-carinho';
import { CENA } from './contexto';
import type { EtapaDoCuidado } from './convivio-no-mapa';
import type { ContextoDoJogo } from './contexto';
import { Enquadramento } from './enquadramento';
import { PalcoDoDesafio } from './palco-do-desafio';
import { PartidaDeDesafio } from './partida-de-desafio';
import { PessoaAnimada } from './pessoa-animada';
import { cenarioDaZona } from './texturas-do-entardecer';
import { darVozAoAnimal } from './voz-em-cena';

const DE_LONGE = { esquerda: 130, direita: 426 };
const VOLUNTARIO = { x: 400, y: CHAO.pessoas + 5 };
const ENTRADA_DA_EQUIPE = 620;
const ESCALA_DE_CAO_GRANDE = 0.9;
const PEITO = { x: 66, y: 50 };
const ACIMA_DAS_ORELHAS = { x: 58, y: -4 };
const DISTANCIA_DO_PEITO = { acariciando: 55, sentadoNosPes: 46 };
const ENQUADRAR_DE_PERTO = { esquerda: -76, direita: 122 };
const EQUIPE = { x: 446, aoLadoDoVoluntario: 84, y: CHAO.pessoas };
const CORTE = 220;

export class CenaCarinho extends Phaser.Scene {
  private convidado!: Convidado;
  private etapa: EtapaDoCuidado = 'carinho';
  private ambiente!: Ambiente;
  private enquadramento!: Enquadramento;
  private cachorro!: AnimalAnimado;
  private voluntario!: PessoaAnimada;
  private equipe!: PessoaAnimada;
  private palco!: PalcoDoDesafio;
  private partida: PartidaDeDesafio | undefined;
  private coracoes: CoracoesDoCarinho | undefined;
  private foco = DE_LONGE;

  constructor(private readonly contexto: ContextoDoJogo) {
    super(CENA.carinho);
  }

  init({ convidadoId, etapa }: { convidadoId: string; etapa: EtapaDoCuidado }): void {
    this.convidado = buscarConvidado(convidadoId);
    this.etapa = etapa;
    this.partida = undefined;
    this.coracoes = undefined;
    this.foco = DE_LONGE;
  }

  create(): void {
    const { palco, legenda, progresso, som } = this.contexto;
    palco.mostrar('caso');
    som.ambientar({ musica: 'carinho', zona: progresso.zonaAtual });
    palco.definirTensao(0);
    legenda.esconder();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.partida?.abandonar());
    this.ambiente = new Ambiente(this, cenarioDaZona(progresso.zonaAtual));
    this.ambiente.definirCalma(1);
    this.enquadramento = new Enquadramento(this.cameras.main, palco);
    this.cachorro = new AnimalAnimado(this, this.convidado.corpo, this.convidado.sinalInicial);
    this.cachorro.voz = darVozAoAnimal(som, this.convidado.corpo);
    if (this.convidado.dorme) this.cachorro.dormir();
    this.equipe = new PessoaAnimada(this, this.convidado.morador ? 'equipe' : 'coordenadora', this.etapa === 'carinho' ? EQUIPE.x : ENTRADA_DA_EQUIPE, EQUIPE.y);
    this.voluntario = new PessoaAnimada(this, 'voluntario', VOLUNTARIO.x, VOLUNTARIO.y);
    this.palco = new PalcoDoDesafio(this, this.voluntario, this.cachorro);
    void this.conduzir();
  }

  override update(tempo: number, intervalo: number): void {
    this.ambiente.atualizar(tempo, this.enquadramento.acompanhar(this.foco.esquerda, this.foco.direita));
    this.cachorro.atualizar(intervalo);
    this.partida?.avancar(intervalo);
    this.palco.atualizar(intervalo);
    this.voluntario.estenderMaoAte(this.cachorro.maoNoPelo);
  }

  private mostrarToque(momento: MomentoDoCarinho): void {
    this.cachorro.receberCarinho(momento);
    this.coracoes?.preencher(momento.progresso);
    if (momento.fazendoCarinho) this.coracoes?.soltar(this.cachorro.localizarNoCorpo(ACIMA_DAS_ORELHAS));
  }

  private async chegarPerto(): Promise<void> {
    const camera = this.cameras.main;
    camera.fadeOut(CORTE);
    await this.esperar(CORTE);
    const { palco } = this.contexto;
    palco.aproximar();
    const escala = medirEscala(this.convidado.corpo);
    const postura = escala > ESCALA_DE_CAO_GRANDE ? 'acariciando' : 'sentadoNosPes';
    const peito = this.cachorro.localizarNoCorpo(PEITO).x;
    const voluntario = peito + DISTANCIA_DO_PEITO[postura];
    this.cachorro.sentar();
    this.voluntario.ajoelharPertoDe(voluntario, postura);
    this.equipe.posicionar(voluntario + EQUIPE.aoLadoDoVoluntario, 'agachado');
    this.foco = { esquerda: peito + ENQUADRAR_DE_PERTO.esquerda, direita: peito + ENQUADRAR_DE_PERTO.direita };
    this.enquadramento = new Enquadramento(camera, palco);
    this.coracoes = new CoracoesDoCarinho(this, this.cachorro.localizarNoCorpo(ACIMA_DAS_ORELHAS));
    camera.fadeIn(CORTE);
  }

  private esperar(duracao: number): Promise<void> {
    return new Promise(resolver => this.time.delayedCall(duracao, resolver));
  }

  private async conduzir(): Promise<void> {
    const { painel, progresso } = this.contexto;
    const { id, carinho } = this.convidado;
    const confiou = this.etapa === 'carinho' || (await this.ganharConfianca());
    if (confiou && carinho) await this.acariciar(carinho);
    progresso.chamarEquipe(id);
    painel.exibir(criarElemento('p', { classe: 'dica' }));
    this.scene.start(CENA.mundo);
  }

  private async ganharConfianca(): Promise<boolean> {
    const { painel, progresso } = this.contexto;
    const { id, aproximacao, carinho, morador } = this.convidado;
    if (!aproximacao || !morador) return false;
    await painel.conversar(TEXTOS.radio, aproximacao.convite);
    const patinhas = await this.jogar(aproximacao.desafio);
    if (!patinhas) return false;
    progresso.registrarPatinhas(`confianca-${id}`, patinhas);
    progresso.fazerAmizade(id);
    this.cachorro.mostrarSinal('relaxado');
    await painel.conversar(TEXTOS.radio, [aproximacao.despedida], TEXTOS_DOS_MORADORES.chamarEquipe);
    await this.equipe.andarAte(EQUIPE.x);
    this.equipe.assumirGesto('acenando');
    if (!carinho) await painel.conversar(TEXTOS.equipe, [despedirDaRua(morador)]);
    return true;
  }

  private async acariciar({ convite, despedida }: NonNullable<Convidado['carinho']>): Promise<void> {
    const { painel, progresso } = this.contexto;
    const quemAcompanha = this.convidado.morador ? TEXTOS.equipe : TEXTOS.coordenadora;
    await painel.conversar(quemAcompanha, convite);
    await this.chegarPerto();
    const patinhas = await this.jogar({ tipo: 'carinho', rodada: 0 });
    this.cachorro.receberCarinho(undefined);
    this.coracoes?.esconder();
    if (!patinhas) return;
    progresso.registrarPatinhas(`carinho-${this.convidado.id}`, patinhas);
    this.cachorro.mostrarSinal('relaxado');
    await painel.conversar(quemAcompanha, [despedida]);
  }

  private async jogar(desafio: DesafioEscolhido): Promise<Patinhas | null> {
    this.partida = new PartidaDeDesafio(this.contexto, desafio, this.convidado.corpo, (reacao, intervalo) => this.reagir(reacao, intervalo));
    const patinhas = await this.partida.resultado;
    this.partida = undefined;
    if (desafio.tipo !== 'carinho') this.palco.encerrar({ deixarTigela: patinhas !== null });
    return patinhas;
  }

  private reagir(reacao: ReacaoAoDesafio, intervalo: number): void {
    const { carinho, sinal, susto } = reacao;
    this.cachorro.mostrarSinal(sinal ?? this.convidado.sinalInicial);
    if (carinho) {
      this.mostrarToque(carinho);
      if (susto) this.cachorro.assustar();
      return;
    }
    this.palco.acompanhar(reacao, intervalo);
  }
}
