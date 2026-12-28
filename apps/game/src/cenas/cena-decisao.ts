import Phaser from 'phaser';
import { CHAO } from '../arte/entardecer/composicao';
import { buscarAnimal, buscarCasoDeDecisao } from '../conteudo/biblioteca';
import type { Animal, Cartao, CasoDeDecisao, CasoDeMausTratos, CasoDeRegistro, PontoDaCena, QuemPassa, Sinal } from '../conteudo/esquemas';
import { iniciarJulgamento, listarPendentes } from '../dominio/julgamento';
import type { Julgamento } from '../dominio/julgamento';
import type { Tema } from '../dominio/relatorio';
import { PainelDeCartoes } from '../interface/painel-de-cartoes';
import { perguntar } from '../interface/painel-de-perguntas';
import { contarCartoes, contarPontos, TEXTOS } from '../textos';
import { Ambiente } from './ambiente';
import { AnimalAnimado, POSICAO } from './animal-animado';
import { mostrarConclusao } from './conclusao';
import { CENA } from './contexto';
import type { ContextoDoJogo } from './contexto';
import type { Corrente } from './corrente';
import { decidir, repetirAteAcertar } from './decisoes';
import type { AnotarResposta } from './decisoes';
import { Enquadramento } from './enquadramento';
import { montarObjetos } from './objetos-do-caso';
import { PessoaAnimada } from './pessoa-animada';
import { VisitaEmCena } from './visita-em-cena';
import { darVozAoAnimal } from './voz-em-cena';

const FOCO = { esquerda: 96, direita: 404 };
const VOLUNTARIO = { x: 418, y: CHAO.pessoas + 5 };
const PAUSA_DO_ENCERRAMENTO = 1100;
const LUGAR_DA_VISITA = 512;
const CLAREAR_MS = 380;
const REENCONTRO = { familia: 340, voluntario: 446, avanco: 82, pausa: 2200 };
const POSTURA_INICIAL: Readonly<Record<CasoDeDecisao['tipo'], Sinal['id']>> = { 2: 'orelhasBaixas', 4: 'relaxado' };
const RESPOSTAS_DO_PONTO = [{ id: 'sinal', rotulo: TEXTOS.ehSinal }, { id: 'comum', rotulo: TEXTOS.naoEhSinal }] as const;

export class CenaDecisao extends Phaser.Scene {
  private caso!: CasoDeDecisao;
  private ambiente!: Ambiente;
  private enquadramento!: Enquadramento;
  private cachorro!: AnimalAnimado;
  private voluntario!: PessoaAnimada;
  private corrente: Corrente | undefined;
  private focoDireito = FOCO.direita;

  constructor(private readonly contexto: ContextoDoJogo) {
    super(CENA.decisao);
  }

  init({ casoId }: { casoId: string }): void {
    this.caso = buscarCasoDeDecisao(casoId);
    this.focoDireito = FOCO.direita;
  }

  create(): void {
    const { palco, progresso, legenda, som } = this.contexto;
    palco.mostrar('caso');
    som.ambientar({ musica: 'cuidado', zona: this.caso.zonaId });
    palco.definirTensao(0);
    legenda.esconder();
    progresso.descobrir(this.caso.id);
    this.ambiente = new Ambiente(this, this.caso.cenario);
    this.ambiente.definirCalma(0.4);
    this.enquadramento = new Enquadramento(this.cameras.main, palco);
    this.cachorro = new AnimalAnimado(this, buscarAnimal(this.caso.animalId), POSTURA_INICIAL[this.caso.tipo]);
    this.cachorro.voz = darVozAoAnimal(som, buscarAnimal(this.caso.animalId));
    this.corrente = montarObjetos(this, this.caso.objetos);
    this.voluntario = new PessoaAnimada(this, 'voluntario', VOLUNTARIO.x, VOLUNTARIO.y);
    this.cameras.main.fadeIn(CLAREAR_MS, 18, 12, 32);
    void this.conduzir();
  }

  override update(tempo: number, intervalo: number): void {
    this.ambiente.atualizar(tempo, this.enquadramento.acompanhar(this.focoDireito === FOCO.direita ? FOCO.esquerda : POSICAO.x, this.focoDireito));
    this.cachorro.atualizar(intervalo);
    this.corrente?.prender(this.cachorro.coleira);
    const { scrollX, scrollY } = this.cameras.main;
    this.contexto.pontos.acompanhar({ x: scrollX, y: scrollY + this.contexto.palco.vista.topoLivre });
  }

  private async conduzir(): Promise<void> {
    const { painel } = this.contexto;
    await painel.conversar(buscarAnimal(this.caso.animalId).nome, [this.caso.abertura]);
    if (this.caso.tipo === 2) await this.examinarPontos(this.caso);
    else await this.separarCartoes(this.caso);
    if (this.caso.tipo === 2 && this.caso.visita) await this.ouvirVisita(this.caso.visita);
    const certa = await decidir(painel, this.caso, this.anotarEm('decisao', 'final'));
    if (certa) painel.mostrarProgresso(certa.rotulo, certa.mensagem);
    this.reagirAoAcerto(buscarAnimal(this.caso.animalId));
    this.ambiente.definirCalma(1);
    this.voluntario.assumirGesto('acenando');
    if (this.caso.tipo === 4 && this.caso.quemBusca) await this.receberFamilia(this.caso.quemBusca);
    await this.esperar(PAUSA_DO_ENCERRAMENTO);
    await painel.conversar(TEXTOS.oQueAconteceu, [this.caso.conclusao], TEXTOS.verFicha);
    this.scene.start(await mostrarConclusao(this.contexto, this.caso));
  }

  private anotarEm(tema: Tema, item: string): AnotarResposta {
    const { progresso, som } = this.contexto;
    return acertou => {
      som.tocar(acertou ? 'certo' : 'repensar');
      progresso.registrarResposta({ tema, casoId: this.caso.id, item }, acertou);
    };
  }

  private async examinarPontos({ pontos }: CasoDeMausTratos): Promise<void> {
    const { painel, pontos: marcas } = this.contexto;
    let julgamento = iniciarJulgamento();
    let mensagem: string = TEXTOS.examineACena;
    marcas.abrir(pontos);
    while (listarPendentes(julgamento, pontos).length) {
      painel.mostrarProgresso(contarPontos(julgamento.acertados.length, pontos.length), mensagem);
      const escolhido = await marcas.escolher();
      const ponto = pontos.find(({ id }) => id === escolhido);
      if (!ponto) continue;
      julgamento = await this.julgarPonto(ponto, julgamento);
      marcas.concluir(ponto.id, ponto.respostaCerta);
      marcas.tirarFoco(ponto.id);
      mensagem = ponto.motivo;
    }
    painel.mostrarProgresso(contarPontos(pontos.length, pontos.length), mensagem);
    await painel.conversar(TEXTOS.cenaExaminada, [mensagem]);
    marcas.fechar();
  }

  private async julgarPonto(ponto: PontoDaCena, julgamento: Julgamento): Promise<Julgamento> {
    return repetirAteAcertar(julgamento, ponto, async errou =>
      perguntar(this.contexto.painel, {
        titulo: `${ponto.rotulo}: ${ponto.observacao}`,
        mensagem: errou ? `${TEXTOS.penseDeNovo} ${ponto.motivo}` : TEXTOS.ehSinalOuNao,
        opcoes: RESPOSTAS_DO_PONTO
      }),
      this.anotarEm('mausTratos', ponto.id)
    );
  }

  private async separarCartoes({ cartoes }: CasoDeRegistro): Promise<void> {
    const painelDeCartoes = new PainelDeCartoes();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => painelDeCartoes.encerrar());
    let julgamento = iniciarJulgamento();
    let mensagem: string = TEXTOS.arrasteOCartao;
    this.contexto.painel.ocupar(painelDeCartoes.elemento);
    for (const cartao of Phaser.Utils.Array.Shuffle([...cartoes])) {
      julgamento = await this.julgarCartao(painelDeCartoes, cartao, julgamento, contarCartoes(julgamento.acertados.length + 1, cartoes.length), mensagem);
      mensagem = cartao.motivo;
    }
    painelDeCartoes.encerrar();
    await this.contexto.painel.conversar(TEXTOS.cadernoPronto, [mensagem]);
  }

  private async julgarCartao(painel: PainelDeCartoes, cartao: Cartao, julgamento: Julgamento, progresso: string, mensagem: string): Promise<Julgamento> {
    const avancou = await repetirAteAcertar(julgamento, cartao, async errou => {
      if (errou) await painel.recusar();
      return painel.mostrar(cartao, progresso, errou ? `${TEXTOS.penseDeNovo} ${cartao.motivo}` : mensagem);
    }, this.anotarEm('registro', cartao.id));
    void this.voluntario.fazer('falando');
    await painel.guardar(cartao.respostaCerta);
    return avancou;
  }

  private reagirAoAcerto({ condicao }: Animal): void {
    if (condicao === 'magro') this.cachorro.mostrarSinal('farejando');
    else this.cachorro.festejar();
  }

  private async ouvirVisita({ quem, autor, fala }: NonNullable<CasoDeMausTratos['visita']>): Promise<void> {
    this.focoDireito = LUGAR_DA_VISITA;
    await new VisitaEmCena(this, quem).chegar(LUGAR_DA_VISITA, 'falando');
    await this.contexto.painel.conversar(autor, [fala]);
  }

  private async receberFamilia(quem: QuemPassa): Promise<void> {
    void this.voluntario.andarAte(REENCONTRO.voluntario);
    await new VisitaEmCena(this, quem).chegar(REENCONTRO.familia, 'agachado');
    this.cachorro.caminharParaFrente(REENCONTRO.avanco);
    this.cachorro.festejar();
    this.contexto.som.tocar('familia');
    await this.esperar(REENCONTRO.pausa);
  }

  private esperar(duracao: number): Promise<void> {
    return new Promise(resolver => this.time.delayedCall(duracao, resolver));
  }
}
