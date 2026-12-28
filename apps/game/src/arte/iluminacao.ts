import { lerCor, lerTrama, misturarCores, TelaColorida } from './tela-colorida';
import type { Cor } from './tela-colorida';
import { TOM_TRACO, TOM_VAZIO } from './tela-indexada';
import type { TelaIndexada } from './tela-indexada';

export interface DirecaoDaLuz {
  readonly x: number;
  readonly y: number;
  readonly contorno?: number;
}

const DOURADO = lerCor('#ffe6a0');
const SOL_QUENTE = lerCor('#ffb45c');
const PENUMBRA = lerCor('#3a2f58');
const ALCANCE = 16;
const DEGRAUS = 6;
const FORCA_DA_PENUMBRA = 0.34;
const FORCA_DO_SOL = 0.42;
const LARGURA_DO_CONTORNO = 2;

const paletasLidas = new Map<readonly string[], readonly (Cor | undefined)[]>();

function lerPaleta(paleta: readonly string[]): readonly (Cor | undefined)[] {
  const lida = paletasLidas.get(paleta) ?? paleta.map(cor => (cor ? lerCor(cor) : undefined));
  paletasLidas.set(paleta, lida);
  return lida;
}

export function iluminar(origem: TelaIndexada, paleta: readonly string[], luz: DirecaoDaLuz, destino: TelaColorida, origemX = 0): void {
  const cores = lerPaleta(paleta);
  for (let indice = 0; indice < origem.pixels.length; indice++) {
    const tom = origem.pixels[indice] ?? TOM_VAZIO;
    const cor = cores[tom];
    if (!cor) continue;
    const x = indice % origem.largura;
    const y = Math.floor(indice / origem.largura);
    destino.pintar(origemX + x, y, colorirSobLuz(cor, tom, medirProfundidade(origem, x, y, luz), luz.contorno ?? LARGURA_DO_CONTORNO, x, y));
  }
}

function medirProfundidade(tela: TelaIndexada, x: number, y: number, luz: DirecaoDaLuz): number {
  if (luz.y < 0 && tela.lerTom(x, y) === TOM_TRACO && tela.lerTom(x, y - 1) === TOM_VAZIO) return 1;
  for (let passo = 1; passo <= ALCANCE; passo++) if (tela.lerTom(x + luz.x * passo, y + luz.y * passo) === TOM_VAZIO) return passo;
  return ALCANCE;
}

function colorirSobLuz(cor: Cor, tom: number, profundidade: number, contorno: number, x: number, y: number): Cor {
  if (profundidade === 1 && tom === TOM_TRACO && contorno > 0) return DOURADO;
  if (tom === TOM_TRACO) return cor;
  if (profundidade <= contorno) return misturarCores(cor, DOURADO, 0.72);
  const intensidade = Math.exp(-(profundidade - contorno) / 6);
  const degrau = Math.floor(intensidade * DEGRAUS + lerTrama(x, y)) / DEGRAUS;
  return misturarCores(misturarCores(cor, PENUMBRA, FORCA_DA_PENUMBRA * (1 - degrau)), SOL_QUENTE, FORCA_DO_SOL * degrau);
}
