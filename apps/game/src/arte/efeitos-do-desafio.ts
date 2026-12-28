import { CARTAO, CENTRO, COR } from './cartao-do-desafio';
import type { Pincel } from './pincel';
import { ruido } from './pincel';

export type Acontecimento = 'acerto' | 'erro';

interface Faisca {
  readonly x: number;
  readonly y: number;
  readonly velocidadeX: number;
  readonly velocidadeY: number;
  readonly cor: string;
  readonly idade: number;
}

const VIDA = 620;
const GRAVIDADE = 130;
const DURACAO_DO_TREMOR = 260;
const CORES: Readonly<Record<Acontecimento, readonly string[]>> = { acerto: [COR.verde, COR.amarelo, COR.claro], erro: [COR.vermelho, '#c94a3c'] };

export class EfeitosDoDesafio {
  private faiscas: readonly Faisca[] = [];
  private tempoTremendo = 0;
  private lancadas = 0;

  get tremor(): number {
    return this.tempoTremendo > 0 ? Math.round(Math.sin(this.tempoTremendo / 22) * 2) : 0;
  }

  registrar(acontecimento: Acontecimento, quantidade = 12): void {
    if (acontecimento === 'erro') this.tempoTremendo = DURACAO_DO_TREMOR;
    this.faiscas = [...this.faiscas, ...Array.from({ length: quantidade }, () => criarFaisca(this.lancadas++, CORES[acontecimento]))];
  }

  avancar(intervalo: number): void {
    const segundos = intervalo / 1000;
    this.tempoTremendo = Math.max(0, this.tempoTremendo - intervalo);
    this.faiscas = this.faiscas
      .filter(({ idade }) => idade < VIDA)
      .map(faisca => ({ ...faisca, idade: faisca.idade + intervalo, x: faisca.x + faisca.velocidadeX * segundos, y: faisca.y + faisca.velocidadeY * segundos, velocidadeY: faisca.velocidadeY + GRAVIDADE * segundos }));
  }

  desenhar({ retangulo }: Pincel): void {
    if (this.tempoTremendo > 0) contornarCartao(retangulo, COR.vermelho);
    this.faiscas.forEach(({ x, y, cor, idade }) => retangulo(x, y, idade < VIDA / 2 ? 2 : 1, idade < VIDA / 2 ? 2 : 1, cor));
  }
}

function criarFaisca(numero: number, cores: readonly string[]): Faisca {
  const angulo = ruido(numero, 1) * Math.PI * 2;
  const forca = 30 + ruido(numero, 2) * 55;
  return { x: CENTRO.x, y: CENTRO.y - 5, velocidadeX: Math.cos(angulo) * forca, velocidadeY: Math.sin(angulo) * forca - 25, cor: cores[numero % cores.length] ?? COR.claro, idade: 0 };
}

function contornarCartao(retangulo: Pincel['retangulo'], cor: string): void {
  const { x, y, largura, altura } = CARTAO;
  [y + 1, y + altura - 2].forEach(linha => retangulo(x + 1, linha, largura - 2, 1, cor));
  [x + 1, x + largura - 2].forEach(coluna => retangulo(coluna, y + 1, 1, altura - 2, cor));
}
