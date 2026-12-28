import { DesafioDeCarinho } from './carinho';
import type { ComandoDoJogador } from './comando';
import { DesafioDeEquilibrio } from './equilibrio';
import { DesafioDeEscudo } from './escudo';
import { DesafioDeEsquiva } from './esquiva';
import { DesafioDeFolhas } from './folhas';
import { DesafioDeMelodia } from './melodia';
import { DesafioDeRitmo } from './ritmo';

export type Patinhas = 1 | 2 | 3;

const LIMIARES_DA_NOTA = { tres: 0.85, duas: 0.6 };
const limitar = (valor: number): number => Math.max(0, Math.min(1, valor));

export function converterEmPatinhas(nota: number): Patinhas {
  if (nota >= LIMIARES_DA_NOTA.tres) return 3;
  return nota >= LIMIARES_DA_NOTA.duas ? 2 : 1;
}

export class DesafioDeRespiracao {
  static readonly CICLOS = 2;
  private static readonly MEIO_CICLO = 2000;
  private static readonly TOLERANCIA = 450;
  readonly tipo = 'respiracao';
  readonly erros = 0;
  private tempo = 0;
  private avaliado = 0;
  private acertado = 0;
  comecou = false;

  get inspirando(): boolean {
    return Math.floor(this.tempo / DesafioDeRespiracao.MEIO_CICLO) % 2 === 0;
  }

  get abertura(): number {
    const avanco = (this.tempo % DesafioDeRespiracao.MEIO_CICLO) / DesafioDeRespiracao.MEIO_CICLO;
    return this.inspirando ? avanco : 1 - avanco;
  }

  get ciclosCompletos(): number {
    return Math.floor(this.tempo / (2 * DesafioDeRespiracao.MEIO_CICLO));
  }

  get acertos(): number {
    return this.ciclosCompletos;
  }

  get concluido(): boolean {
    return this.ciclosCompletos >= DesafioDeRespiracao.CICLOS;
  }

  get nota(): number {
    return this.avaliado ? this.acertado / this.avaliado : 0;
  }

  avancar(intervalo: number, { segurando }: ComandoDoJogador): void {
    this.comecou ||= segurando;
    if (!this.comecou || this.concluido) return;
    if (this.tempo % DesafioDeRespiracao.MEIO_CICLO > DesafioDeRespiracao.TOLERANCIA) {
      this.avaliado += intervalo;
      if (segurando === this.inspirando) this.acertado += intervalo;
    }
    this.tempo += intervalo;
  }
}

export class DesafioDeVoz {
  private static readonly FAIXA = { centro: 0.47, metade: 0.15, passeio: 0.16, ritmo: 1100 };
  private static readonly SUBIDA_POR_MS = 0.00055;
  private static readonly DESCIDA_POR_MS = 0.00042;
  private static readonly TEMPO_NA_FAIXA = 3200;
  private static readonly TEMPO_ALTO_MAXIMO = 1800;
  readonly tipo = 'voz';
  readonly acertos = 0;
  volume = 0;
  erros = 0;
  private tempo = 0;
  private tempoNaFaixa = 0;
  private tempoAlto = 0;

  get faixa(): { readonly inicio: number; readonly fim: number } {
    const { centro, metade, passeio, ritmo } = DesafioDeVoz.FAIXA;
    const meio = centro + Math.sin(this.tempo / ritmo) * passeio;
    return { inicio: meio - metade, fim: meio + metade };
  }

  get situacao(): 'baixa' | 'calma' | 'alta' {
    const { inicio, fim } = this.faixa;
    if (this.volume > fim) return 'alta';
    return this.volume >= inicio ? 'calma' : 'baixa';
  }

  get progresso(): number {
    return limitar(this.tempoNaFaixa / DesafioDeVoz.TEMPO_NA_FAIXA);
  }

  get concluido(): boolean {
    return this.progresso === 1;
  }

  get nota(): number {
    return limitar(1 - this.tempoAlto / DesafioDeVoz.TEMPO_ALTO_MAXIMO);
  }

  avancar(intervalo: number, { segurando }: ComandoDoJogador): void {
    if (this.concluido) return;
    const estavaAlta = this.situacao === 'alta';
    if (this.volume > 0) this.tempo += intervalo;
    const variacao = segurando ? DesafioDeVoz.SUBIDA_POR_MS : -DesafioDeVoz.DESCIDA_POR_MS;
    this.volume = limitar(this.volume + variacao * intervalo);
    if (this.situacao === 'calma') this.tempoNaFaixa += intervalo;
    if (this.situacao !== 'alta') return;
    this.tempoAlto += intervalo;
    if (!estavaAlta) this.erros++;
  }
}

export class DesafioDeAgua {
  static readonly FAIXA = { inicio: 0.66, fim: 0.84 };
  private static readonly ENCHIMENTO_POR_MS = 0.00032;
  private static readonly PAUSA_PARA_CONCLUIR = 600;
  private static readonly DESCONTO_POR_EXCESSO = 3.2;
  readonly tipo = 'agua';
  readonly acertos = 0;
  nivel = 0;
  despejando = false;
  private tempoSolto = 0;

  get concluido(): boolean {
    return this.nivel >= 1 || (this.nivel >= DesafioDeAgua.FAIXA.inicio && this.tempoSolto >= DesafioDeAgua.PAUSA_PARA_CONCLUIR);
  }

  get passouDaLinha(): boolean {
    return this.nivel > DesafioDeAgua.FAIXA.fim;
  }

  get erros(): number {
    return Number(this.passouDaLinha);
  }

  get nota(): number {
    const excesso = Math.max(0, this.nivel - DesafioDeAgua.FAIXA.fim);
    return limitar(excesso ? 0.84 - excesso * DesafioDeAgua.DESCONTO_POR_EXCESSO : 1);
  }

  avancar(intervalo: number, { segurando }: ComandoDoJogador): void {
    if (this.concluido) return;
    this.despejando = segurando;
    this.tempoSolto = segurando ? 0 : this.tempoSolto + intervalo;
    if (segurando) this.nivel = limitar(this.nivel + DesafioDeAgua.ENCHIMENTO_POR_MS * intervalo);
  }
}

export type AtencaoDoAnimal = 'distraido' | 'virando' | 'olhando';

export class DesafioDeDescida {
  private static readonly DESCIDA_POR_MS = 0.00023;
  private static readonly DURACOES = { distraido: 2200, virando: 1100, olhando: 1500 };
  private static readonly TOLERANCIA = 300;
  private static readonly DESCONTO_POR_SUSTO = 0.3;
  readonly tipo = 'descida';
  readonly acertos = 0;
  progresso = 0;
  erros = 0;
  private tempoNoCiclo = 0;
  private assustouNesteOlhar = false;

  get atencao(): AtencaoDoAnimal {
    const { distraido, virando } = DesafioDeDescida.DURACOES;
    if (this.tempoNoCiclo < distraido) return 'distraido';
    return this.tempoNoCiclo < distraido + virando ? 'virando' : 'olhando';
  }

  get concluido(): boolean {
    return this.progresso === 1;
  }

  get nota(): number {
    return limitar(1 - this.erros * DesafioDeDescida.DESCONTO_POR_SUSTO);
  }

  avancar(intervalo: number, { segurando }: ComandoDoJogador): void {
    if (this.concluido) return;
    this.avancarCiclo(intervalo);
    if (!segurando) return;
    if (this.atencao === 'olhando') this.registrarSusto();
    else this.progresso = limitar(this.progresso + DesafioDeDescida.DESCIDA_POR_MS * intervalo);
  }

  private avancarCiclo(intervalo: number): void {
    const { distraido, virando, olhando } = DesafioDeDescida.DURACOES;
    this.tempoNoCiclo += intervalo;
    if (this.tempoNoCiclo < distraido + virando + olhando) return;
    this.tempoNoCiclo = 0;
    this.assustouNesteOlhar = false;
  }

  private registrarSusto(): void {
    const { distraido, virando } = DesafioDeDescida.DURACOES;
    const tempoOlhando = this.tempoNoCiclo - distraido - virando;
    if (this.assustouNesteOlhar || tempoOlhando < DesafioDeDescida.TOLERANCIA) return;
    this.assustouNesteOlhar = true;
    this.erros++;
  }
}

export type DesafioNoCartao = DesafioDeRespiracao | DesafioDeVoz | DesafioDeAgua | DesafioDeDescida | DesafioDeEsquiva | DesafioDeRitmo | DesafioDeMelodia | DesafioDeEscudo | DesafioDeEquilibrio | DesafioDeFolhas;
export type Desafio = DesafioNoCartao | DesafioDeCarinho;
export type TipoDeDesafio = Desafio['tipo'];

const CRIADORES: Readonly<Record<TipoDeDesafio, (rodada: number, especie?: DesafioDeCarinho['especie']) => Desafio>> = {
  respiracao: () => new DesafioDeRespiracao(),
  voz: () => new DesafioDeVoz(),
  agua: () => new DesafioDeAgua(),
  descida: () => new DesafioDeDescida(),
  esquiva: rodada => new DesafioDeEsquiva(rodada),
  ritmo: rodada => new DesafioDeRitmo(rodada),
  melodia: rodada => new DesafioDeMelodia(rodada),
  escudo: rodada => new DesafioDeEscudo(rodada),
  equilibrio: rodada => new DesafioDeEquilibrio(rodada),
  folhas: rodada => new DesafioDeFolhas(rodada),
  carinho: (_, especie) => new DesafioDeCarinho(especie)
};

export const criarDesafio = (tipo: TipoDeDesafio, rodada: number, especie?: DesafioDeCarinho['especie']): Desafio => CRIADORES[tipo](rodada, especie);
