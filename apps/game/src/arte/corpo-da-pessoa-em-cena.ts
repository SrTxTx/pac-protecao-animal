import { Animo } from '../dominio/animo';
import type { Patinhas } from '../dominio/desafios';
import type { Ponto } from '../dominio/deslocamento';
import { FeixeDeMolas, Mola } from '../dominio/mola';
import type { RitmoDaMola } from '../dominio/mola';
import { PeNoChao, revezarPisadas } from '../dominio/pe-no-chao';
import { suavizarTrecho } from '../dominio/suavidade';
import { VidaEmRepouso } from '../dominio/vida-em-repouso';
import { desenharJarra, desenharTigela } from './objetos-nas-maos';
import { firmarPernas } from './membros-da-pessoa';
import { emEscalaDeCena } from './pessoa-em-cena';
import type { ExpressaoDaPessoa } from './rosto-da-pessoa';
import { comemorarComDiscricao, DURACAO_DA_COMEMORACAO, posarEmJogo } from './pessoa-em-jogo';
import type { CorpoEmCena } from './pessoa-em-jogo';
import { buscarPose, interpolarPoseDaPessoa } from './pessoa-poses';
import type { GestoEmCena, PoseDaPessoa } from './pessoa-poses';
import type { ObjetoNasMaos, ReacaoAoDesafio } from './reacao-ao-desafio';
import type { TelaColorida } from './tela-colorida';

export interface MomentoDaPessoa {
  readonly fase: number;
  readonly pressa?: number;
  readonly caminhando?: boolean;
  ajustar?(pose: PoseDaPessoa): PoseDaPessoa;
}

const RITMOS = {
  tronco: { rapidez: 9.5, amortecimento: 1 },
  cabeca: { rapidez: 10, amortecimento: 0.85 },
  cotovelos: { rapidez: 12, amortecimento: 0.9 },
  maos: { rapidez: 11.5, amortecimento: 0.74 },
  jarra: { rapidez: 13, amortecimento: 0.9 }
} as const satisfies Record<string, RitmoDaMola>;
const FOLGA_DOS_PES = 2.4;
const EMBALO_DO_ANDAR: RitmoDaMola = { rapidez: 15, amortecimento: 1 };
const ANDANDO_DE_FATO = 0.02;
const SUSTO_QUE_TIRA_O_SORRISO = 0.3;
const TEMPO_ATE_SE_LEVANTAR = 750;
export const TIGELA_NO_CHAO: Ponto = { x: 18, y: 165 };
const DA_MAO_ATE_A_TIGELA: Ponto = { x: -28, y: -6 };
const ALTURA_DO_QUADRIL_ANDANDO = 40.1;
const INCLINACAO_DA_JARRA = { guardada: 0.15, servindo: -1.75 };
const PESO_DO_LADO = 1.3;
const GESTOS_SORRIDENTES: ReadonlySet<GestoEmCena> = new Set(['acenando', 'sentindoOCoracao', 'agachado', 'acariciando', 'sentadoNosPes']);
const SILABA_MS = 150;

export class CorpoDaPessoaEmCena {
  readonly animo = new Animo();
  gesto: GestoEmCena = 'parado';
  pose: PoseDaPessoa = buscarPose('parado', 0, 0);
  private readonly molas = new FeixeDeMolas();
  private readonly jarra = new FeixeDeMolas();
  private readonly vida: VidaEmRepouso;
  private pes: readonly [PeNoChao, PeNoChao];
  private corpo: CorpoEmCena = {};
  private comemoracao: { readonly patinhas: Patinhas; tempo: number } | undefined;
  private embalo = new Mola(0);
  private andandoSoComAsPernas = false;
  private tempo = 0;
  private inclinacaoDaJarra = INCLINACAO_DA_JARRA.guardada;
  private tigelaNoChao = false;

  constructor(semente: number, private readonly semMovimento: boolean) {
    this.vida = new VidaEmRepouso(semente);
    this.pes = plantarPes(this.pose);
  }

  assentar(gesto: GestoEmCena): void {
    this.gesto = gesto;
    this.soltarObjeto();
    this.molas.soltar();
    this.embalo = new Mola(0);
    this.pose = buscarPose(gesto, 0, 0);
    this.pes = plantarPes(this.pose);
  }

  acompanharDesafio({ gesto, corpo = {}, andamento, patinhas }: ReacaoAoDesafio, intervalo: number): void {
    this.gesto = gesto;
    this.corpo = corpo;
    this.animo.acompanhar(andamento, intervalo);
    if (patinhas) this.comemorar(patinhas);
  }

  comemorar(patinhas: Patinhas): void {
    const { objeto, descida } = this.corpo;
    this.comemoracao = { patinhas, tempo: 0 };
    this.animo.concluir(patinhas);
    this.corpo = { objeto, descida };
    if (!objeto && this.gesto !== 'agachado') this.gesto = 'parado';
  }

  encerrarDesafio({ deixarTigela = false } = {}): void {
    const serviu = this.tigelaNoChao || this.corpo.objeto !== undefined;
    this.corpo = {};
    this.comemoracao = undefined;
    this.gesto = 'parado';
    this.tigelaNoChao = deixarTigela && serviu;
    this.animo.descansar();
  }

  get expressao(): ExpressaoDaPessoa {
    const falando = this.gesto === 'falando' && !this.semMovimento && Math.floor(this.tempo / SILABA_MS) % 2 === 0;
    const contente = this.comemoracao !== undefined || this.animo.alivio > 0 || GESTOS_SORRIDENTES.has(this.gesto);
    return {
      piscando: !this.semMovimento && this.vida.piscada.valor > 0.5,
      bocaAberta: falando || this.gesto === 'gritando',
      soprando: this.corpo.soprando ?? false,
      sorrindo: contente && this.animo.susto < SUSTO_QUE_TIRA_O_SORRISO
    };
  }

  avancar(intervalo: number, { fase, pressa = 1, caminhando = false, ajustar = pose => pose }: MomentoDaPessoa): void {
    this.tempo += intervalo;
    this.animo.avancar(intervalo);
    this.vida.avancar(intervalo);
    this.avancarComemoracao(intervalo);
    const deCorpoInteiro = this.gesto === 'andando';
    const andando = deCorpoInteiro || caminhando;
    if (andando) this.andandoSoComAsPernas = !deCorpoInteiro;
    this.embalo.puxar(Number(andando), intervalo, EMBALO_DO_ANDAR);
    const parada = this.conduzir(ajustar(this.posarParada(deCorpoInteiro)), intervalo, pressa);
    const passo = this.andandoSoComAsPernas ? emprestarPernas(parada, buscarPose('andando', 0, fase)) : buscarPose('andando', 0, fase);
    const misturada = this.embalo.valor > ANDANDO_DE_FATO ? interpolarPoseDaPessoa(parada, passo, this.embalo.valor) : parada;
    this.pose = this.pousarPes(misturada, passo, intervalo, andando);
  }

  get segurandoTigela(): boolean {
    return !this.tigelaNoChao && this.corpo.objeto?.tipo === 'tigela';
  }

  desenharObjeto(tela: TelaColorida): void {
    const { objeto } = this.corpo;
    if (this.tigelaNoChao) return desenharTigela(tela, { ...TIGELA_NO_CHAO, nivel: 1 });
    if (!objeto) return;
    if (objeto.tipo === 'tigela') return desenharTigela(tela, { ...this.localizarTigela(objeto), nivel: 1 });
    desenharTigela(tela, { ...TIGELA_NO_CHAO, nivel: objeto.nivel });
    const { x, y } = emEscalaDeCena(this.pose.mao);
    const jorrando = objeto.despejando && this.inclinacaoDaJarra < -1.1;
    desenharJarra(tela, { x: x - 2, y: y - 2, inclinacao: this.inclinacaoDaJarra, fimDoJato: jorrando ? TIGELA_NO_CHAO.y + 1 : undefined, tempo: this.semMovimento ? 0 : this.tempo });
  }

  private posarParada(andando: boolean): PoseDaPessoa {
    const pose = buscarPose(andando ? 'parado' : this.gesto, this.semMovimento ? 0 : this.tempo, 0);
    const comemorando = this.comemoracao && !this.corpo.objeto ? comemorarComDiscricao(this.comemoracao.patinhas, this.comemoracao.tempo) : {};
    return this.mexerParada(posarEmJogo(pose, { ...this.corpo, ...comemorando }, this.animo));
  }

  private mexerParada(pose: PoseDaPessoa): PoseDaPessoa {
    if (this.semMovimento || this.gesto !== 'parado') return pose;
    const { olhar, peso } = this.vida;
    const lado = peso.valor * peso.sentido * PESO_DO_LADO;
    const mover = ({ x, y }: Ponto, quanto: number): Ponto => ({ x: x + lado * quanto, y });
    const cabeca = { x: pose.cabeca.x + lado * 0.6 + olhar.valor * olhar.sentido * 0.5, y: pose.cabeca.y + olhar.valor * olhar.sentido * 0.8 };
    return { ...pose, cabeca, ombro: mover(pose.ombro, 0.7), quadril: mover(pose.quadril, 1), cotovelo: mover(pose.cotovelo, 0.7), cotoveloLonge: mover(pose.cotoveloLonge, 0.7), joelhos: [mover(pose.joelhos[0], 0.5), mover(pose.joelhos[1], 0.5)] };
  }

  private avancarComemoracao(intervalo: number): void {
    const { comemoracao } = this;
    if (!comemoracao) return;
    comemoracao.tempo += intervalo;
    if (this.corpo.objeto && comemoracao.tempo > TEMPO_ATE_SE_LEVANTAR) this.deixarTigela();
    if (comemoracao.tempo > DURACAO_DA_COMEMORACAO[comemoracao.patinhas]) this.comemoracao = undefined;
  }

  private deixarTigela(): void {
    this.corpo = {};
    this.gesto = 'parado';
    this.tigelaNoChao = true;
  }

  soltarObjeto(): void {
    this.tigelaNoChao = false;
    this.corpo = { ...this.corpo, objeto: undefined };
  }

  private conduzir(alvo: PoseDaPessoa, intervalo: number, pressa: number): PoseDaPessoa {
    const { tronco, cabeca, cotovelos, maos } = RITMOS;
    const seguir = ({ x, y }: Ponto, { rapidez, amortecimento }: RitmoDaMola): Ponto => {
      const ritmo = { rapidez: rapidez * pressa, amortecimento };
      return { x: this.molas.puxar(x, intervalo, ritmo), y: this.molas.puxar(y, intervalo, ritmo) };
    };
    this.molas.recomecarContagem();
    this.inclinarJarra(intervalo);
    return {
      cabeca: seguir(alvo.cabeca, cabeca), ombro: seguir(alvo.ombro, tronco), quadril: seguir(alvo.quadril, tronco),
      joelhos: [seguir(alvo.joelhos[0], tronco), seguir(alvo.joelhos[1], tronco)], pes: alvo.pes,
      girosDosPes: [this.molas.puxar(alvo.girosDosPes[0], intervalo, tronco), this.molas.puxar(alvo.girosDosPes[1], intervalo, tronco)],
      cotovelo: seguir(alvo.cotovelo, cotovelos), cotoveloLonge: seguir(alvo.cotoveloLonge, cotovelos), mao: seguir(alvo.mao, maos), maoLonge: seguir(alvo.maoLonge, maos)
    };
  }

  private inclinarJarra(intervalo: number): void {
    this.jarra.recomecarContagem();
    this.inclinacaoDaJarra = this.jarra.puxar(this.corpo.objeto?.despejando ? INCLINACAO_DA_JARRA.servindo : INCLINACAO_DA_JARRA.guardada, intervalo, RITMOS.jarra);
  }

  private pousarPes(pose: PoseDaPessoa, passo: PoseDaPessoa, intervalo: number, andando: boolean): PoseDaPessoa {
    if (andando) {
      this.pes.forEach((pe, indice) => pe.levarAte(pe.x + ((passo.pes[indice]?.x ?? pe.x) - pe.x) * suavizarTrecho(this.embalo.valor * 1.1)));
      return { ...pose, pes: [{ x: this.pes[0].x, y: pose.pes[0].y }, { x: this.pes[1].x, y: pose.pes[1].y }] };
    }
    revezarPisadas(this.pes, pose.pes.map(({ x }) => x), intervalo, 1);
    const [longe, perto] = this.pes;
    return { ...pose, pes: [{ x: longe.x, y: pose.pes[0].y - longe.elevacao }, { x: perto.x, y: pose.pes[1].y - perto.elevacao }] };
  }

  private localizarTigela({ entrega }: ObjetoNasMaos): Ponto {
    const mao = emEscalaDeCena(this.pose.mao);
    const noChao = suavizarTrecho((entrega - 0.75) / 0.25);
    const x = mao.x + DA_MAO_ATE_A_TIGELA.x;
    const y = mao.y + DA_MAO_ATE_A_TIGELA.y;
    return { x: x + (TIGELA_NO_CHAO.x - x) * noChao, y: y + (TIGELA_NO_CHAO.y - y) * noChao };
  }
}

const emprestarPernas = (tronco: PoseDaPessoa, { quadril, pes, girosDosPes }: PoseDaPessoa): PoseDaPessoa =>
  firmarPernas({ ...tronco, quadril: { x: tronco.quadril.x, y: tronco.quadril.y + quadril.y - ALTURA_DO_QUADRIL_ANDANDO }, pes, girosDosPes });

const plantarPes = ({ pes }: PoseDaPessoa): readonly [PeNoChao, PeNoChao] => [new PeNoChao(pes[0].x, FOLGA_DOS_PES), new PeNoChao(pes[1].x, FOLGA_DOS_PES)];
