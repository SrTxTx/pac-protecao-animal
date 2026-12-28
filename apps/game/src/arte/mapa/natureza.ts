import { MATA, pintarCopa } from '../entardecer/folhagem';
import { ruido } from '../pincel';
import { escolherNaRampa } from '../tela-colorida';
import type { TelaColorida } from '../tela-colorida';
import { BARRO, MADEIRA, PALHA, PEDRA, PEDRA_ESCURA } from './cores';
import { pintarBarra, pintarElipse } from './formas';

const SOL_DO_MAPA = { x: -500, y: -420 };
const ARAUCARIA = { x: 60, base: 176, topo: 24 };
const GALHOS = [{ y: 30, alcance: 34 }, { y: 44, alcance: 48 }, { y: 60, alcance: 40 }, { y: 76, alcance: 26 }];

export function pintarAraucaria(tela: TelaColorida): void {
  const { x, base, topo } = ARAUCARIA;
  for (let y = topo; y < base; y++) {
    const metade = 3 + ((y - topo) / (base - topo)) ** 5 * 4;
    for (let dx = -metade; dx <= metade; dx++) tela.pintar(x + dx, y, escolherNaRampa(MADEIRA, (y % 9 === 0 ? 0.2 : 0.55) - (dx / metade) * 0.25, Math.round(x + dx), y));
  }
  GALHOS.forEach(({ y, alcance }, andar) => [-1, 1].forEach(lado => pintarGalho(tela, y, alcance * lado, andar)));
  pintarCopa(tela, { x, y: 20, raio: 13 }, MATA, 31, SOL_DO_MAPA);
}

function pintarGalho(tela: TelaColorida, y: number, alcance: number, andar: number): void {
  const { x } = ARAUCARIA;
  const lado = Math.sign(alcance);
  for (let passo = 0; passo < Math.abs(alcance); passo++) tela.pintar(x + passo * lado, y + 8 - (passo / Math.abs(alcance)) ** 2 * 12, escolherNaRampa(MADEIRA, 0.35, passo, y));
  [0.45, 0.78, 1].forEach((avanco, indice) => pintarCopa(tela, { x: x + alcance * avanco, y: y + 4 - avanco ** 2 * 12, raio: 9 - indice }, MATA, 50 + andar * 7 + indice + (lado > 0 ? 3 : 0), SOL_DO_MAPA));
}

export function pintarPedra(tela: TelaColorida): void {
  pintarElipse(tela, { x: 17, y: 18 }, 16, 12, PEDRA_ESCURA, 0.6);
  pintarElipse(tela, { x: 34, y: 21 }, 11, 8, PEDRA, 0.45);
  for (let musgo = 0; musgo < 46; musgo++) tela.pintar(6 + ruido(musgo, 1) * 20, 7 + ruido(musgo, 2) * 5, escolherNaRampa(MATA, 0.4 + ruido(musgo, 3) * 0.3, musgo, 1));
}

export function pintarTaboa(tela: TelaColorida): void {
  for (let haste = 0; haste < 9; haste++) {
    const x = 5 + haste * 3.8;
    const topo = 8 + ruido(haste, 7) * 14;
    pintarBarra(tela, { x: x + (ruido(haste, 8) - 0.5) * 8, y: topo }, { x, y: 45 }, 1, MATA, 0.5 + ruido(haste, 9) * 0.3);
    if (haste % 2 === 0) for (let espiga = 0; espiga < 9; espiga++) [0, 1, 2].forEach(largura => tela.pintar(x + largura - 1, topo + espiga, escolherNaRampa(BARRO, 0.35 - largura * 0.1, largura, espiga)));
    else pintarBarra(tela, { x: x + 5, y: topo + 8 }, { x, y: 45 }, 2, MATA, 0.65);
  }
}

export function pintarTronco(tela: TelaColorida): void {
  tela.preencher((x, y) => escolherNaRampa(MADEIRA, 0.75 - (y - 8) / 26 + (ruido(x >> 3, y >> 1) - 0.5) * 0.3, x, y), { x: 8, y: 8, largura: 66, altura: 18 });
  pintarElipse(tela, { x: 8, y: 17 }, 7, 9, PALHA, 0.65);
  pintarElipse(tela, { x: 8, y: 17 }, 3, 4, MADEIRA, 0.4);
}
