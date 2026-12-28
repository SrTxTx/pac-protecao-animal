import { lerSentido, SENTIDOS, sortearComSemente } from './comando';
import type { ComandoDoJogador, Sentido } from './comando';
import type { TipoDeSusto } from './esquiva';

export interface Barulho {
  readonly origem: Sentido;
  readonly tipo: TipoDeSusto;
  readonly chegada: number;
  readonly situacao: 'vindo' | 'barrado' | 'sentido';
}

const TIPOS: readonly TipoDeSusto[] = ['latido', 'trovao', 'buzina'];
const QUANTIDADE = 14;
const PRIMEIRA_CHEGADA = 1700;
const ESPERAS = { inicial: 860, final: 560 };

export class DesafioDeEscudo {
  static readonly TEMPO_DE_VOO = 1500;
  readonly tipo = 'escudo';
  escudo: Sentido = 'cima';
  tempo = 0;
  barulhos: readonly Barulho[];
  private comecou = false;

  constructor(rodada = 0) {
    this.barulhos = criarBarulhos(rodada);
  }

  get esperandoComecar(): boolean {
    return !this.comecou;
  }

  get acertos(): number {
    return this.contar('barrado');
  }

  get erros(): number {
    return this.contar('sentido');
  }

  get progresso(): number {
    return (this.acertos + this.erros) / this.barulhos.length;
  }

  get concluido(): boolean {
    return this.progresso === 1;
  }

  get nota(): number {
    return this.acertos / this.barulhos.length;
  }

  avancar(intervalo: number, { direcao }: ComandoDoJogador): void {
    if (this.concluido) return;
    const sentido = lerSentido(direcao);
    if (sentido) {
      this.escudo = sentido;
      this.comecou = true;
    }
    if (!this.comecou) return;
    this.tempo += intervalo;
    this.barulhos = this.barulhos.map(barulho => this.receber(barulho));
  }

  private receber(barulho: Barulho): Barulho {
    if (barulho.situacao !== 'vindo' || barulho.chegada > this.tempo) return barulho;
    return { ...barulho, situacao: barulho.origem === this.escudo ? 'barrado' : 'sentido' };
  }

  private contar(situacao: Barulho['situacao']): number {
    return this.barulhos.filter(barulho => barulho.situacao === situacao).length;
  }
}

function criarBarulhos(rodada: number): readonly Barulho[] {
  let chegada = PRIMEIRA_CHEGADA;
  return Array.from({ length: QUANTIDADE }, (_, indice) => {
    const origem = SENTIDOS[sortearComSemente(rodada * 31 + indice, SENTIDOS.length)] ?? 'cima';
    const tipo = TIPOS[sortearComSemente(rodada * 13 + indice + 90, TIPOS.length)] ?? 'latido';
    const barulho: Barulho = { origem, tipo, chegada, situacao: 'vindo' };
    chegada += ESPERAS.inicial + (ESPERAS.final - ESPERAS.inicial) * (indice / QUANTIDADE);
    return barulho;
  });
}
