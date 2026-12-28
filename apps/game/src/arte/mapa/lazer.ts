import { ruido } from '../pincel';
import { escolherNaRampa } from '../tela-colorida';
import type { Rampa, TelaColorida } from '../tela-colorida';
import { AGUA, BARRO, CHAPA, CHAPA_AZUL, CHAPA_VERDE, CHAPA_VERMELHA, FERRO, MADEIRA, PALHA, PEDRA, REBOCO_AMARELO, REBOCO_BRANCO, RELVA } from './cores';
import { pintarBarra, pintarBloco, pintarElipse } from './formas';

export function pintarEscorregador(tela: TelaColorida): void {
  [10, 28].forEach(x => pintarBloco(tela, { x, y: 14, largura: 4, altura: 56 }, CHAPA_AZUL, 0.6));
  [26, 36, 46, 56].forEach(y => pintarBloco(tela, { x: 12, y, largura: 18, altura: 3 }, FERRO, 0.7));
  pintarBloco(tela, { x: 8, y: 18, largura: 26, altura: 4 }, MADEIRA, 0.7);
  [0, 3, 6].forEach(desvio => pintarBarra(tela, { x: 32, y: 18 + desvio }, { x: 76, y: 60 + desvio }, 6, REBOCO_AMARELO, 0.8 - desvio * 0.08));
  pintarBloco(tela, { x: 74, y: 62, largura: 10, altura: 5 }, REBOCO_AMARELO, 0.7);
  tela.preencher((x, y) => (y > 14 - Math.min(x - 4, 38 - x) * 0.7 ? escolherNaRampa(CHAPA_VERMELHA, 0.8 - x / 90, x, y) : undefined), { x: 4, y: 0, largura: 34, altura: 14 });
}

export function pintarBalanco(tela: TelaColorida): void {
  [[2, 14], [90, 78]].forEach(([de = 0, ate = 0]) => pintarBarra(tela, { x: ate, y: 4 }, { x: de, y: 62 }, 4, CHAPA_VERMELHA, 0.6));
  pintarBloco(tela, { x: 12, y: 2, largura: 70, altura: 5 }, CHAPA_VERMELHA, 0.75);
  [28, 56].forEach(x => {
    [x, x + 11].forEach(corda => pintarBloco(tela, { x: corda, y: 7, largura: 1, altura: 36 }, CHAPA, 0.7));
    pintarBloco(tela, { x: x - 1, y: 43, largura: 14, altura: 4 }, MADEIRA, 0.75);
  });
}

export function pintarGol(tela: TelaColorida): void {
  tela.preencher((x, y) => (x % 6 === 0 || y % 6 === 0 ? escolherNaRampa(CHAPA, 0.7, x, y) : undefined), { x: 4, y: 4, largura: 72, altura: 40 });
  [0, 76].forEach(x => pintarBloco(tela, { x, y: 0, largura: 4, altura: 46 }, REBOCO_BRANCO, 0.8));
  pintarBloco(tela, { x: 0, y: 0, largura: 80, altura: 4 }, REBOCO_BRANCO, 0.8);
}

export function pintarQuiosque(tela: TelaColorida): void {
  [16, 104].forEach(x => pintarBloco(tela, { x, y: 50, largura: 8, altura: 62 }, MADEIRA, 0.5));
  pintarBloco(tela, { x: 24, y: 78, largura: 80, altura: 34 }, MADEIRA, 0.4);
  pintarBloco(tela, { x: 18, y: 74, largura: 92, altura: 6 }, MADEIRA, 0.8);
  tela.preencher((x, y) => {
    const metade = 8 + y * 1.08;
    if (Math.abs(x - 64) > metade || y > 52 + Math.sin(x * 1.3) * 3) return undefined;
    return escolherNaRampa(PALHA, 0.7 - (x - 64) / 160 + (y % 13 === 0 ? -0.3 : 0) + (ruido(x, y >> 2) - 0.5) * 0.3, x, y);
  }, { x: 0, y: 0, largura: 128, altura: 56 });
}

export function pintarMesa(tela: TelaColorida): void {
  [12, 48].forEach(x => pintarBloco(tela, { x, y: 8, largura: 5, altura: 26 }, MADEIRA, 0.3));
  pintarBloco(tela, { x: 4, y: 4, largura: 56, altura: 7 }, MADEIRA, 0.75);
  pintarBloco(tela, { x: 0, y: 20, largura: 64, altura: 5 }, MADEIRA, 0.6);
}

export function pintarBarco(tela: TelaColorida): void {
  tela.preencher((x, y) => {
    const altura = 10 + ((x - 42) / 42) ** 2 * -6;
    const fundo = 32 - ((x - 42) / 42) ** 4 * 14;
    if (y < altura || y > fundo) return undefined;
    if (y < altura + 3) return escolherNaRampa(CHAPA_VERMELHA, 0.85, x, y);
    return escolherNaRampa(y < altura + 9 ? MADEIRA : CHAPA_VERDE, y < altura + 9 ? 0.25 : 0.6 - x / 200, x, y);
  }, { x: 0, y: 4, largura: 84, altura: 30 });
  [26, 54].forEach(x => pintarBloco(tela, { x, y: 13, largura: 7, altura: 5 }, MADEIRA, 0.8));
}

export function pintarVaral(tela: TelaColorida): void {
  [2, 90].forEach(x => pintarBloco(tela, { x, y: 0, largura: 4, altura: 52 }, MADEIRA, 0.5));
  tela.preencher((x, y) => (Math.round(5 + Math.sin((x / 96) * Math.PI) * 3) === y ? escolherNaRampa(CHAPA, 0.9, x, y) : undefined), { x: 4, y: 0, largura: 88, altura: 12 });
  const roupas: readonly (readonly [number, number, number, Rampa])[] = [[12, 16, 20, CHAPA_VERMELHA], [32, 14, 26, REBOCO_BRANCO], [50, 16, 18, CHAPA_AZUL], [70, 14, 24, REBOCO_AMARELO]];
  roupas.forEach(([x, largura, altura, rampa]) => pintarBloco(tela, { x, y: 8, largura, altura }, rampa, 0.7));
}

export function pintarHorta(tela: TelaColorida): void {
  pintarBloco(tela, { x: 0, y: 6, largura: 72, altura: 34 }, MADEIRA, 0.6);
  tela.preencher((x, y) => escolherNaRampa(BARRO, (y % 8 < 3 ? 0.12 : 0.34) + ruido(x, y) * 0.12, x, y), { x: 3, y: 9, largura: 66, altura: 28 });
  for (let pe = 0; pe < 15; pe++) {
    const [x, y] = [9 + (pe % 5) * 13, 12 + Math.floor(pe / 5) * 9];
    pintarElipse(tela, { x, y }, 5, 4, RELVA, 0.62);
    if (pe % 4 === 0) tela.retangulo({ x: x - 1, y, largura: 3, altura: 3 }, CHAPA_VERMELHA[3] ?? [200, 90, 70]);
  }
}

const VAO_DA_CERCA_LATERAL = 22;

export function pintarCerca(tela: TelaColorida): void {
  [10, 19].forEach(y => pintarBloco(tela, { x: 0, y, largura: 32, altura: 3 }, REBOCO_BRANCO, 0.45));
  [2, 13, 24].forEach(x => {
    pintarBloco(tela, { x, y: 4, largura: 6, altura: 24 }, REBOCO_BRANCO, 0.68);
    pintarBloco(tela, { x: x + 1, y: 2, largura: 4, altura: 2 }, REBOCO_BRANCO, 0.8);
  });
}

export function pintarCercaLateral(tela: TelaColorida): void {
  const { altura } = tela;
  pintarBloco(tela, { x: 3, y: 12, largura: 3, altura: altura - 20 }, REBOCO_BRANCO, 0.35);
  for (let y = altura - 17; y >= 0; y -= VAO_DA_CERCA_LATERAL) pintarBloco(tela, { x: 1, y, largura: 7, altura: 17 }, REBOCO_BRANCO, 0.68);
}

export function pintarLixeira(tela: TelaColorida): void {
  pintarBloco(tela, { x: 2, y: 6, largura: 14, altura: 20 }, CHAPA_VERDE, 0.55);
  pintarBloco(tela, { x: 0, y: 3, largura: 18, altura: 4 }, CHAPA_VERDE, 0.8);
}

export function pintarChafariz(tela: TelaColorida): void {
  pintarElipse(tela, { x: 56, y: 48 }, 55, 20, PEDRA, 0.45);
  pintarElipse(tela, { x: 56, y: 43 }, 53, 18, PEDRA, 0.85);
  pintarElipse(tela, { x: 56, y: 43 }, 46, 14, AGUA, 0.45);
  pintarBloco(tela, { x: 51, y: 18, largura: 10, altura: 26 }, PEDRA, 0.6);
  pintarElipse(tela, { x: 56, y: 20 }, 20, 6, PEDRA, 0.8);
  pintarElipse(tela, { x: 56, y: 19 }, 16, 4, AGUA, 0.7);
  for (let gota = 0; gota < 90; gota++) {
    const avanco = ruido(gota, 3);
    const lado = gota % 2 ? 1 : -1;
    tela.pintar(56 + lado * avanco * 24, 6 + (avanco * 2 - 0.5) ** 2 * 14 + ruido(gota, 5) * 3, AGUA[6] ?? [255, 255, 255]);
  }
}
