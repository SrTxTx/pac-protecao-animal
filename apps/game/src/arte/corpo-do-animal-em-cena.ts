import type { Sinal } from '../conteudo/esquemas';
import { Animo } from '../dominio/animo';
import type { AndamentoDoDesafio } from '../dominio/animo';
import type { Patinhas } from '../dominio/desafios';
import type { Ponto } from '../dominio/deslocamento';
import { FeixeDeMolas } from '../dominio/mola';
import { VidaEmRepouso } from '../dominio/vida-em-repouso';
import { AnimacaoDoAnimal } from './animacao-do-animal';
import type { Movimento } from './animal';
import type { CorpoDoAnimal } from './animal-fisico';
import type { Expressao, Pose } from './animal-poses';
import { APARENCIAS, BEBENDO } from './animal-sinais';
import { ComemoracaoDoAnimal, escolherComemoracao, medirEntrega } from './comemoracao-do-animal';
import { PatasNoChao } from './patas-no-chao';
import { expressarComAnimo, posarComAnimo } from './postura-do-animal';

export interface MomentoDoCorpo {
  readonly pose?: Pose;
  readonly andando: boolean;
  readonly curiosidade?: number;
}

const SINAIS_TRANQUILOS: ReadonlySet<Sinal['id']> = new Set(['farejando', 'relaxado']);
const PARADA: Ponto = { x: 0, y: 0 };
const REACAO_RAPIDA = { rapidez: 85, amortecimento: 1 };
const ANDAMENTO = { descansoNaSoltura: 0.4, pressaNoSusto: 0.7 };
const AGITACAO: Readonly<Record<Expressao, number>> = { calmo: 0.8, atento: 1.3, desconforto: 1.3, medo: 1.7, ameaca: 0.5 };
const ORELHA_AO_OUVIR = 4;
const PESO_DO_LADO = 1.1;
const RABO_ALIVIADO = { periodo: 95, amplitude: 9, curva: 42 };
const OUVINDO_MS = 1000;
const CHEIRANDO: Ponto = { x: 2.4, y: 1.5 };
const SOLTURA_PARA_PISCAR_DEVAGAR = 0.45;
const BALANCO_CURTO = { periodo: 62, amplitude: 9 };

export class CorpoDoAnimalEmCena {
  raboBalancando = false;
  readonly animo = new Animo();
  private readonly animacao: AnimacaoDoAnimal;
  private readonly patas: PatasNoChao;
  private readonly vida: VidaEmRepouso;
  private readonly acompanhamento = new FeixeDeMolas();
  private comemoracao: ComemoracaoDoAnimal | undefined;
  private sinal: Sinal['id'];
  private olhar: Ponto | undefined;
  private barulho: Ponto | undefined;
  private desdeOBarulho = Infinity;
  private folegoGuiado = 0;
  private tempo = 0;
  private trocasDePeso = 0;
  private movimentoAtual: Movimento = {};

  constructor(private readonly animal: CorpoDoAnimal, sinal: Sinal['id'], private readonly semMovimento: boolean, semente: number) {
    this.sinal = sinal;
    this.animacao = new AnimacaoDoAnimal(APARENCIAS[sinal]);
    this.patas = new PatasNoChao(this.animacao.pose);
    this.vida = new VidaEmRepouso(semente);
  }

  get pose(): Pose {
    return this.animacao.pose;
  }

  get ameacando(): boolean {
    return this.animacao.expressao === 'ameaca';
  }

  get recuo(): number {
    return this.animacao.recuo;
  }

  get movimento(): Movimento {
    return this.movimentoAtual;
  }

  get expressao(): Expressao {
    return this.comemoracao?.trecho?.expressao ?? expressarComAnimo(this.animacao.expressao, this.animo);
  }

  mostrar(sinal: Sinal['id']): void {
    this.sinal = sinal;
    this.animacao.mostrar(APARENCIAS[sinal]);
  }

  beber(): void {
    this.comemoracao = undefined;
    this.animacao.mostrar(BEBENDO[this.animal.especie]);
  }

  acompanharDesafio(andamento: AndamentoDoDesafio, intervalo: number, olhar?: Ponto): void {
    this.olhar = olhar;
    this.animo.acompanhar(andamento, intervalo);
  }

  respirarJunto(folego: number): void {
    this.folegoGuiado = folego;
  }

  notarBarulho(origem: Ponto): void {
    this.barulho = origem;
    this.desdeOBarulho = 0;
    this.animo.estremecer();
  }

  comemorar(patinhas: Patinhas, tranquilo = SINAIS_TRANQUILOS.has(this.sinal)): void {
    this.olhar = undefined;
    this.animo.concluir(patinhas);
    this.comemoracao = new ComemoracaoDoAnimal(escolherComemoracao(patinhas, { especie: this.animal.especie, tranquilo }), medirEntrega(patinhas, tranquilo));
  }

  descansar(): void {
    this.folegoGuiado = 0;
    this.olhar = undefined;
    this.animo.descansar();
  }

  voltarAoSinal(): void {
    this.olhar = undefined;
    this.comemoracao = undefined;
    this.animo.zerar();
  }

  recomecar(sinal: Sinal['id']): void {
    this.sinal = sinal;
    this.comemoracao = undefined;
    this.descansar();
    this.animacao.recomecar(APARENCIAS[sinal]);
    this.patas.recomecar(this.animacao.pose);
  }

  avancar(intervalo: number, { pose, andando, curiosidade = 0 }: MomentoDoCorpo): void {
    const { animo, animacao, vida } = this;
    this.desdeOBarulho += intervalo;
    this.tempo += intervalo;
    animo.avancar(intervalo);
    vida.avancar(intervalo, AGITACAO[this.expressao] * (1 - animo.soltura * 0.4));
    if (!andando) this.avancarComemoracao(intervalo);
    const destino = pose ?? (andando ? undefined : this.comemoracao?.posar(animacao.aparencia.pose)) ?? posarComAnimo(animacao.aparencia.pose, animo, this.animal.especie, this.escolherOlhar(curiosidade));
    animacao.avancar(intervalo, destino, 1 - animo.soltura * ANDAMENTO.descansoNaSoltura + animo.susto * ANDAMENTO.pressaNoSusto);
    this.trocarPeso(andando);
    this.patas.avancar(intervalo, animacao.pose, andando);
    this.movimentoAtual = this.mover(intervalo, andando);
  }

  private escolherOlhar(curiosidade: number): Ponto | undefined {
    if (this.barulho && this.desdeOBarulho < OUVINDO_MS) return this.barulho;
    return curiosidade > 0 ? { x: CHEIRANDO.x * curiosidade, y: CHEIRANDO.y * curiosidade } : this.olhar;
  }

  private avancarComemoracao(intervalo: number): void {
    this.comemoracao?.avancar(intervalo);
    if (!this.comemoracao?.trecho) this.comemoracao = undefined;
  }

  private trocarPeso(andando: boolean): void {
    const { comecos } = this.vida.peso;
    if (comecos !== this.trocasDePeso && !andando && !this.semMovimento) this.patas.trocarApoio();
    this.trocasDePeso = comecos;
  }

  private mover(intervalo: number, andando: boolean): Movimento {
    const pisadas = this.patas.medirPisadas(this.animacao.pose);
    if (this.semMovimento) return { pisadas };
    const comemorando = !andando && this.comemoracao;
    const movimento = comemorando ? comemorando.movimento : this.somarAnimo(this.animacao.movimento);
    return { ...this.amaciar(comemorando ? movimento : this.somarVida(movimento), intervalo), piscando: movimento.piscando === true || this.vida.piscada.valor > 0.5, pisadas };
  }

  private somarAnimo(movimento: Movimento): Movimento {
    const { alivio, soltura } = this.animo;
    const { tremor = 0, abano = 0, abanoDaPonta = abano * 2 } = movimento;
    const tremorRestante = tremor * (1 - soltura);
    if (this.raboBalancando && this.expressao === 'ameaca') return { ...movimento, abano: Math.sin(this.tempo / BALANCO_CURTO.periodo) * BALANCO_CURTO.amplitude };
    if (this.animal.especie === 'Gato') return { ...movimento, tremor: tremorRestante, curvaDaPonta: RABO_ALIVIADO.curva * Math.max(alivio, soltura), palpebra: Math.max(alivio, this.piscadaDeConfianca) };
    const contente = Math.sin(this.tempo / RABO_ALIVIADO.periodo) * RABO_ALIVIADO.amplitude * alivio * (0.4 + soltura);
    return { ...movimento, tremor: tremorRestante, abano: abano + contente, abanoDaPonta: abanoDaPonta + contente * 1.7 };
  }

  private get piscadaDeConfianca(): number {
    const confia = this.expressao === 'calmo' || this.animo.soltura > SOLTURA_PARA_PISCAR_DEVAGAR;
    return confia ? this.vida.piscadaLenta.valor : 0;
  }

  private somarVida(movimento: Movimento): Movimento {
    const { orelha, olhar, peso } = this.vida;
    const { cabeca = PARADA, tremor = 0, inclinacao = 0 } = movimento;
    const desvio = this.olhar ? 0 : olhar.valor * olhar.sentido;
    return {
      ...movimento,
      folego: Math.max(movimento.folego ?? 0, this.folegoGuiado * (0.4 + this.animo.soltura * 0.6)),
      orelha: (movimento.orelha ?? 0) + orelha.valor * ORELHA_AO_OUVIR,
      tremor: tremor + peso.valor * peso.sentido * PESO_DO_LADO,
      cabeca: { x: cabeca.x + Math.min(0, desvio) * 2, y: cabeca.y + desvio * 1.4 },
      inclinacao: inclinacao + desvio * 5,
      olhar: Math.min(0, desvio)
    };
  }

  private amaciar(movimento: Movimento, intervalo: number): Movimento {
    const { abano = 0, abanoDaPonta = abano * 2, curvaDaPonta = 0, inclinacao = 0, cabeca = PARADA, folego = 0, respiro = 0 } = movimento;
    const seguir = (valor: number): number => this.acompanhamento.puxar(valor, intervalo, REACAO_RAPIDA);
    this.acompanhamento.recomecarContagem();
    return { ...movimento, abano: seguir(abano), abanoDaPonta: seguir(abanoDaPonta), curvaDaPonta: seguir(curvaDaPonta), inclinacao: seguir(inclinacao), cabeca: { x: seguir(cabeca.x), y: seguir(cabeca.y) }, folego: seguir(folego), respiro: seguir(respiro) };
  }
}
