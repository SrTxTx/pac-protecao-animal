import type { Patinhas } from './desafios';
import { prenderEntreZeroEUm, subirEDescer } from './suavidade';

export interface AndamentoDoDesafio {
  readonly progresso: number;
  readonly nota: number;
  readonly acertou: boolean;
  readonly errou: boolean;
  readonly bem: boolean;
}

export interface LeituraDoAnimo {
  readonly soltura: number;
  readonly susto: number;
  readonly alivio: number;
}

const BEM_POR_ACERTO = 1300;
const ACERTOS_QUE_SOMAM = 5;
const SOLTURA = { doProgresso: 0.6, doAcerto: 0.07, perdidaNoErro: 0.22 };
const RESPOSTA = { soltando: 750, encolhendo: 260, descansando: 1400 };
const SUSTO = { chegada: 90, segura: 280, recuperacao: 900 };
const SOBRESSALTO = { tenso: 0.42, solto: 0.14 };
const DURACAO_DO_ALIVIO = 950;
const SOLTURA_DAS_PATINHAS: Readonly<Record<Patinhas, number>> = { 1: 0.25, 2: 0.65, 3: 1 };

export class Animo implements LeituraDoAnimo {
  soltura = 0;
  susto = 0;
  private alvo = 0;
  private seguidos = 0;
  private tempoBem = 0;
  private descansando = false;
  private forcaDoSusto = 1;
  private tempoDeSusto = Infinity;
  private tempoDeAlivio = Infinity;

  get alivio(): number {
    return this.tempoDeAlivio < DURACAO_DO_ALIVIO ? subirEDescer(this.tempoDeAlivio / DURACAO_DO_ALIVIO, 0.4) : 0;
  }

  acompanhar({ progresso, nota, acertou, errou, bem }: AndamentoDoDesafio, intervalo: number): void {
    this.descansando = false;
    this.tempoBem = bem ? this.tempoBem + intervalo : 0;
    if (errou) return this.assustar();
    if (acertou || this.tempoBem >= BEM_POR_ACERTO) this.aliviar();
    const base = progresso * (0.4 + nota * 0.6) * SOLTURA.doProgresso;
    this.alvo = prenderEntreZeroEUm(base + Math.min(this.seguidos, ACERTOS_QUE_SOMAM) * SOLTURA.doAcerto);
  }

  aliviar(): void {
    this.seguidos++;
    this.tempoBem = 0;
    this.tempoDeAlivio = 0;
  }

  estremecer(): void {
    if (this.susto > SOBRESSALTO.tenso) return;
    this.forcaDoSusto = SOBRESSALTO.tenso + (SOBRESSALTO.solto - SOBRESSALTO.tenso) * this.soltura;
    this.tempoDeSusto = 0;
  }

  assustar(): void {
    this.forcaDoSusto = 1;
    this.seguidos = 0;
    this.tempoBem = 0;
    this.tempoDeSusto = 0;
    this.tempoDeAlivio = Infinity;
    this.alvo = Math.max(0, this.alvo - SOLTURA.perdidaNoErro);
  }

  concluir(patinhas: Patinhas): void {
    this.alvo = SOLTURA_DAS_PATINHAS[patinhas];
  }

  descansar(): void {
    this.alvo = 0;
    this.descansando = true;
    this.seguidos = 0;
    this.tempoBem = 0;
  }

  zerar(): void {
    this.descansar();
    this.soltura = 0;
    this.susto = 0;
    this.tempoDeSusto = Infinity;
    this.tempoDeAlivio = Infinity;
  }

  avancar(intervalo: number): void {
    this.tempoDeSusto += intervalo;
    this.tempoDeAlivio += intervalo;
    this.soltura += (this.alvo - this.soltura) * (1 - Math.exp(-intervalo / this.resposta));
    this.susto = medirSusto(this.tempoDeSusto) * this.forcaDoSusto;
  }

  private get resposta(): number {
    if (this.alvo > this.soltura) return RESPOSTA.soltando;
    return this.descansando ? RESPOSTA.descansando : RESPOSTA.encolhendo;
  }
}

function medirSusto(tempo: number): number {
  const { chegada, segura, recuperacao } = SUSTO;
  if (tempo < chegada) return tempo / chegada;
  return Math.exp(-Math.max(0, tempo - chegada - segura) / recuperacao);
}
