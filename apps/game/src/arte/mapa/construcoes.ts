import { ruido } from '../pincel';
import { escolherNaRampa } from '../tela-colorida';
import type { Rampa, TelaColorida } from '../tela-colorida';
import { pintarColuna, pintarJanela, pintarParede, pintarPorta, pintarTelhado, pintarVeneziana } from './alvenaria';
import { DOURADO, FERRO, MADEIRA, PEDRA, REBOCO, REBOCO_AMARELO, REBOCO_AZUL, REBOCO_BRANCO, REBOCO_VERDE, TELHA, TELHA_MARROM, TELHA_VERDE } from './cores';
import { pintarFloreira } from './vegetacao';

interface EstiloDaCasa {
  readonly parede: Rampa;
  readonly telha: Rampa;
  readonly veneziana: Rampa;
  readonly enxaimel: boolean;
}

export const CASA_AZUL: EstiloDaCasa = { parede: REBOCO_AZUL, telha: TELHA, veneziana: REBOCO_AZUL, enxaimel: false };
export const CASA_VERDE: EstiloDaCasa = { parede: REBOCO_VERDE, telha: TELHA_MARROM, veneziana: REBOCO_BRANCO, enxaimel: false };
export const CASA_AMARELA: EstiloDaCasa = { parede: REBOCO_AMARELO, telha: TELHA, veneziana: TELHA_VERDE, enxaimel: false };
export const CASA_ROSA: EstiloDaCasa = { parede: REBOCO, telha: TELHA, veneziana: TELHA_VERDE, enxaimel: true };

export function pintarSede(tela: TelaColorida): void {
  pintarParede(tela, { x: 10, y: 68, largura: 236, altura: 108 }, REBOCO);
  pintarTelhado(tela, { x: 0, y: 8, largura: 256, altura: 66, recuo: 24 }, TELHA_VERDE);
  [30, 194].forEach(x => {
    pintarJanela(tela, { x, y: 110, largura: 32, altura: 32 }, true);
    pintarFloreira(tela, x - 3, 146, 38);
  });
  pintarPorta(tela, { x: 114, y: 120, largura: 28, altura: 52 });
  [92, 160].forEach(x => pintarColuna(tela, { x, y: 92, largura: 6, altura: 80 }, REBOCO));
  pintarTelhado(tela, { x: 82, y: 84, largura: 94, altura: 18, recuo: 8 }, TELHA_VERDE);
  pintarLetreiro(tela);
}

function pintarLetreiro(tela: TelaColorida): void {
  tela.preencher((x, y) => escolherNaRampa(MADEIRA, y === 54 || x === 104 ? 0.95 : 0.35 + (y % 5 === 0 ? -0.15 : 0), x, y), { x: 104, y: 54, largura: 48, altura: 28 });
  const almofada = (cx: number, cy: number, raioX: number, raioY: number): void =>
    tela.preencher((x, y) => (((x - cx) / raioX) ** 2 + ((y - cy) / raioY) ** 2 <= 1 ? DOURADO : undefined), { x: cx - 8, y: cy - 8, largura: 17, altura: 17 });
  almofada(128, 73, 7, 5);
  [[119, 66], [125, 61], [131, 61], [137, 66]].forEach(([x = 0, y = 0]) => almofada(x, y, 2.6, 3.4));
}

export function pintarCasa(tela: TelaColorida, { parede, telha, veneziana, enxaimel }: EstiloDaCasa): void {
  pintarParede(tela, { x: 10, y: 76, largura: 180, altura: 92 }, parede);
  if (enxaimel) pintarVigas(tela);
  pintarColuna(tela, { x: 150, y: 4, largura: 16, altura: 34 }, TELHA_MARROM);
  pintarTelhado(tela, { x: 0, y: 14, largura: 200, altura: 68, recuo: 26 }, telha);
  [34, 140].forEach((x, indice) => {
    pintarJanela(tela, { x, y: 104, largura: 24, altura: 30 }, indice === 0);
    [x - 13, x + 28].forEach(lado => pintarVeneziana(tela, { x: lado, y: 103, largura: 9, altura: 32 }, veneziana));
    pintarFloreira(tela, x - 4, 138, 32);
  });
  pintarPorta(tela, { x: 86, y: 114, largura: 28, altura: 50 });
}

function pintarVigas(tela: TelaColorida): void {
  const espessura = 4;
  tela.preencher((x, y) => {
    const noQuadro = [0, 88, 176].some(inicio => x - 10 >= inicio && x - 10 < inicio + espessura) || [84, 142].some(inicio => y >= inicio && y < inicio + espessura);
    const daBorda = Math.min(x - 10, 189 - x);
    const naEscora = y > 142 && Math.abs(daBorda - (159 - y) * 1.4) < espessura / 1.4;
    return noQuadro || naEscora ? escolherNaRampa(MADEIRA, 0.25 + ruido(x >> 1, y >> 2) * 0.2, x, y) : undefined;
  }, { x: 10, y: 84, largura: 180, altura: 75 });
}

export function pintarMuro(tela: TelaColorida): void {
  tela.preencher((x, y) => escolherNaRampa(REBOCO_VERDE, y > 42 ? 0.15 : 0.62 - Math.max(0, 18 - y) * 0.05 + ruido(x >> 1, y) * 0.1, x, y), { x: 0, y: 8, largura: 32, altura: 40 });
  tela.preencher((x, y) => escolherNaRampa(TELHA, 0.75 - y * 0.06 + Math.cos(((x % 8) / 8) * Math.PI * 2) * 0.18, x, y), { x: 0, y: 0, largura: 32, altura: 9 });
  tela.preencher((x, y) => escolherNaRampa(FERRO, 0.1, x, y), { x: 0, y: 9, largura: 32, altura: 1 });
}

export function pintarCoreto(tela: TelaColorida): void {
  [0, 1, 2].forEach(degrau => tela.preencher((x, y) => escolherNaRampa(PEDRA, (y - 98) % 11 < 3 ? 0.95 - (x / 128) * 0.2 : 0.4 - (x / 128) * 0.2, x, y), { x: 12 - degrau * 4, y: 98 + degrau * 11, largura: 104 + degrau * 8, altura: 11 }));
  tela.preencher((x, y) => escolherNaRampa(MADEIRA, 0.1 + (y - 48) / 160, x, y), { x: 18, y: 48, largura: 92, altura: 50 });
  [22, 80].forEach(inicio => pintarGradil(tela, inicio));
  [16, 44, 78, 106].forEach(x => pintarColuna(tela, { x, y: 46, largura: 6, altura: 54 }, REBOCO));
  pintarTelhado(tela, { x: 0, y: 10, largura: 128, altura: 42, recuo: 54 }, TELHA_VERDE);
  pintarColuna(tela, { x: 62, y: 0, largura: 4, altura: 12 }, MADEIRA);
  for (let lampada = 0; lampada < 14; lampada++) tela.retangulo({ x: 6 + lampada * 9, y: 54 + Math.round(Math.sin((lampada / 13) * Math.PI * 4) * 2), largura: 2, altura: 2 }, DOURADO);
}

function pintarGradil(tela: TelaColorida, inicio: number): void {
  tela.preencher((x, y) => (y < 82 || (x - inicio) % 6 < 2 ? escolherNaRampa(REBOCO, y < 81 ? 0.95 : 0.55, x, y) : undefined), { x: inicio, y: 78, largura: 26, altura: 20 });
}
