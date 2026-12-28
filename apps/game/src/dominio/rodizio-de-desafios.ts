import type { TipoDeDesafio } from './desafios';

export interface DesafioEscolhido {
  readonly tipo: TipoDeDesafio;
  readonly rodada: number;
}

const VARIACOES_INICIAIS = 3;

export class RodizioDeDesafios {
  private readonly vezesJogadas = new Map<TipoDeDesafio, number>();
  private readonly variacaoInicial: number;
  private ultimo: TipoDeDesafio | undefined;

  constructor(private readonly sortear: () => number = Math.random) {
    this.variacaoInicial = Math.floor(sortear() * VARIACOES_INICIAIS);
  }

  escolher(opcoes: readonly TipoDeDesafio[]): DesafioEscolhido | undefined {
    const novidades = opcoes.length > 1 ? opcoes.filter(tipo => tipo !== this.ultimo) : opcoes;
    const menorUso = Math.min(...novidades.map(tipo => this.contar(tipo)));
    const candidatos = novidades.filter(tipo => this.contar(tipo) === menorUso);
    const tipo = candidatos[Math.floor(this.sortear() * candidatos.length)];
    if (!tipo) return undefined;
    this.vezesJogadas.set(tipo, menorUso + 1);
    this.ultimo = tipo;
    return { tipo, rodada: this.variacaoInicial + menorUso };
  }

  private contar(tipo: TipoDeDesafio): number {
    return this.vezesJogadas.get(tipo) ?? 0;
  }
}
