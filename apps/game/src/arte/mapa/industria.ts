import { ruido } from '../pincel';
import { escolherNaRampa } from '../tela-colorida';
import type { Rampa, Regiao, TelaColorida } from '../tela-colorida';
import { pintarJanela } from './alvenaria';
import { AGUA, BRITA, CHAPA, CHAPA_AZUL, CHAPA_VERMELHA, CONCRETO, FERRO, MADEIRA, PNEU, REBOCO_BRANCO, TIJOLO, VIDRO_ACESO, VIDRO_FRIO } from './cores';
import { pintarBarra, pintarBloco, pintarChapaOndulada, pintarElipse } from './formas';

const DENTE = { largura: 72, altura: 34 };
const ZEBRA = 10;

export function pintarGalpao(tela: TelaColorida): void {
  pintarTelhadoDeDentes(tela, 288);
  pintarChapaOndulada(tela, { x: 4, y: 46, largura: 280, altura: 124 }, CHAPA, 0.62);
  pintarBloco(tela, { x: 0, y: 42, largura: 288, altura: 7 }, CHAPA_AZUL, 0.7);
  [20, 60, 204, 244].forEach((x, indice) => pintarJanela(tela, { x, y: 66, largura: 26, altura: 18 }, indice % 2 === 0));
  pintarPortao(tela, { x: 108, y: 88, largura: 72, altura: 82 });
  pintarBloco(tela, { x: 4, y: 160, largura: 280, altura: 10 }, CONCRETO, 0.35);
  pintarPortao(tela, { x: 108, y: 88, largura: 72, altura: 82 });
}

function pintarTelhadoDeDentes(tela: TelaColorida, largura: number): void {
  tela.preencher((x, y) => {
    const noDente = x % DENTE.largura;
    const topo = 4 + (1 - noDente / DENTE.largura) * DENTE.altura;
    if (y < topo) return undefined;
    if (noDente > DENTE.largura - 10) return escolherNaRampa(VIDRO_ACESO, 0.85 - (y - 4) / 60, x, y);
    return escolherNaRampa(CHAPA_AZUL, y < topo + 2 ? 1 : 0.42 + ((y - Math.floor(topo)) % 7 === 0 ? -0.2 : 0.1), x, y);
  }, { x: 0, y: 4, largura, altura: 40 });
}

function pintarPortao(tela: TelaColorida, regiao: Regiao): void {
  const { x, y, largura, altura } = regiao;
  tela.preencher((px, py) => (Math.floor((px + py) / ZEBRA) % 2 === 0 ? VIDRO_ACESO[2] : PNEU[1]), { x: x - 5, y: y - 5, largura: largura + 10, altura: altura + 5 });
  tela.preencher((px, py) => escolherNaRampa(CHAPA, (py - y) % 9 === 0 ? 0.1 : 0.45 - (py - y) / 400, px, py), regiao);
  tela.preencher((px, py) => escolherNaRampa(PNEU, 0.1 + (py - y) / 300, px, py), { x: x + 4, y: y + altura - 34, largura: largura - 8, altura: 34 });
}

export function pintarFabrica(tela: TelaColorida): void {
  [34, 78].forEach(x => pintarChamine(tela, x));
  tela.preencher(assentarTijolos(236), { x: 4, y: 96, largura: 232, altura: 154 });
  pintarBloco(tela, { x: 0, y: 92, largura: 240, altura: 8 }, CONCRETO, 0.8);
  [16, 52, 88, 124, 160, 196].forEach((x, coluna) => [112, 150].forEach((y, linha) => pintarJanela(tela, { x, y, largura: 24, altura: 24 }, (coluna + linha) % 3 !== 0)));
  pintarPortao(tela, { x: 88, y: 198, largura: 64, altura: 52 });
  [20, 180].forEach(x => pintarBloco(tela, { x, y: 206, largura: 36, altura: 44 }, CHAPA_VERMELHA, 0.45));
}

const assentarTijolos = (largura: number) => (x: number, y: number) => {
  const fiada = Math.floor(y / 5);
  const junta = y % 5 === 4 || (x + (fiada % 2) * 6) % 12 === 11;
  return escolherNaRampa(TIJOLO, junta ? 0.12 : 0.52 + ruido(Math.floor((x + (fiada % 2) * 6) / 12), fiada) * 0.22 - (x / largura) * 0.2, x, y, 0.7);
};

function pintarChamine(tela: TelaColorida, x: number): void {
  tela.preencher((px, py) => {
    const margem = 5 - py / 20;
    if (px < x + margem || px >= x + 26 - margem) return undefined;
    const faixa = py > 8 && py < 44 && Math.floor((py - 8) / 12) % 2 === 0;
    return escolherNaRampa(faixa ? REBOCO_BRANCO : TIJOLO, 0.85 - ((px - x) / 26) * 0.6 - (py < 4 ? 0.5 : 0), px, py, 0.8);
  }, { x, y: 0, largura: 26, altura: 100 });
}

export function pintarConteiner(tela: TelaColorida, rampa: Rampa): void {
  pintarBloco(tela, { x: 0, y: 0, largura: 104, altura: 10 }, rampa, 0.85);
  pintarChapaOndulada(tela, { x: 0, y: 10, largura: 104, altura: 46 }, rampa, 0.52);
  [0, 100].forEach(x => pintarBloco(tela, { x, y: 8, largura: 4, altura: 48 }, rampa, 0.25));
  pintarBloco(tela, { x: 0, y: 52, largura: 104, altura: 4 }, rampa, 0.15);
  tela.retangulo({ x: 14, y: 20, largura: 26, altura: 8 }, REBOCO_BRANCO[3] ?? [255, 255, 255]);
}

export function pintarCaixaDagua(tela: TelaColorida): void {
  [[12, 20], [54, 46]].forEach(([de = 0, ate = 0]) => pintarBarra(tela, { x: ate, y: 62 }, { x: de, y: 152 }, 5, FERRO, 0.5));
  pintarBarra(tela, { x: 18, y: 90 }, { x: 52, y: 122 }, 2, FERRO, 0.6);
  pintarBarra(tela, { x: 52, y: 90 }, { x: 18, y: 122 }, 2, FERRO, 0.6);
  pintarBloco(tela, { x: 33, y: 60, largura: 5, altura: 92 }, CHAPA, 0.5);
  pintarElipse(tela, { x: 36, y: 20 }, 33, 14, CHAPA, 0.8);
  tela.preencher((x, y) => escolherNaRampa(CHAPA, 0.95 - (x / 72) * 0.75 + (y % 16 === 0 ? -0.25 : 0), x, y), { x: 3, y: 20, largura: 66, altura: 40 });
  tela.preencher((x, y) => escolherNaRampa(CHAPA_AZUL, 0.8 - (x / 72) * 0.5, x, y), { x: 3, y: 34, largura: 66, altura: 10 });
  pintarElipse(tela, { x: 36, y: 60 }, 33, 7, CHAPA, 0.35);
}

export function pintarTambores(tela: TelaColorida): void {
  ([[2, 6, CHAPA_AZUL], [23, 6, CHAPA_VERMELHA], [12, 12, CHAPA_AZUL]] as const).forEach(([x, y, rampa]) => {
    pintarBloco(tela, { x, y: y + 4, largura: 18, altura: 24 }, rampa, 0.55);
    [y + 11, y + 19].forEach(linha => pintarBloco(tela, { x, y: linha, largura: 18, altura: 2 }, rampa, 0.85));
    pintarElipse(tela, { x: x + 8.5, y: y + 4 }, 9, 4, rampa, 0.8);
  });
}

export function pintarPaletes(tela: TelaColorida): void {
  for (let camada = 0; camada < 4; camada++) {
    const y = 26 - camada * 8;
    pintarBloco(tela, { x: camada % 2, y, largura: 46, altura: 4 }, MADEIRA, 0.7);
    [2, 20, 38].forEach(x => pintarBloco(tela, { x, y: y + 4, largura: 7, altura: 4 }, MADEIRA, 0.3));
  }
}

export function pintarVagao(tela: TelaColorida): void {
  pintarChapaOndulada(tela, { x: 4, y: 6, largura: 168, altura: 48 }, CHAPA_VERMELHA, 0.45);
  pintarBloco(tela, { x: 2, y: 0, largura: 172, altura: 8 }, CHAPA_VERMELHA, 0.7);
  pintarBloco(tela, { x: 66, y: 12, largura: 44, altura: 42 }, CHAPA_VERMELHA, 0.3);
  pintarBarra(tela, { x: 68, y: 14 }, { x: 106, y: 52 }, 3, CHAPA_VERMELHA, 0.6);
  pintarBloco(tela, { x: 0, y: 54, largura: 176, altura: 6 }, FERRO, 0.3);
  [22, 44, 130, 152].forEach(x => {
    pintarElipse(tela, { x, y: 63 }, 8, 8, PNEU, 0.5);
    pintarElipse(tela, { x, y: 63 }, 3, 3, BRITA, 0.8);
  });
}

export function pintarAlambrado(tela: TelaColorida): void {
  tela.preencher((x, y) => ((x + y) % 7 === 0 || (x - y + 70) % 7 === 0 ? escolherNaRampa(CHAPA, 0.55, x, y) : undefined), { x: 0, y: 6, largura: 32, altura: 36 });
  pintarBloco(tela, { x: 0, y: 4, largura: 32, altura: 2 }, CHAPA, 0.8);
  pintarBloco(tela, { x: 14, y: 0, largura: 4, altura: 46 }, CHAPA, 0.5);
}

export function pintarCaminhao(tela: TelaColorida): void {
  pintarChapaOndulada(tela, { x: 0, y: 4, largura: 92, altura: 50 }, REBOCO_BRANCO, 0.6);
  pintarBloco(tela, { x: 0, y: 0, largura: 92, altura: 5 }, REBOCO_BRANCO, 0.8);
  tela.preencher((x, y) => (x < 120 || y > 16 + (x - 120) * 1.6 ? escolherNaRampa(CHAPA_AZUL, 0.7 - (y - 14) / 100, x, y) : undefined), { x: 96, y: 14, largura: 34, altura: 42 });
  tela.preencher((x, y) => (x < 118 || y > 20 + (x - 118) * 1.6 ? escolherNaRampa(VIDRO_FRIO, 0.75 - (y - 20) / 50, x, y) : undefined), { x: 104, y: 20, largura: 20, altura: 14 });
  pintarBloco(tela, { x: 0, y: 54, largura: 130, altura: 5 }, FERRO, 0.3);
  tela.retangulo({ x: 126, y: 44, largura: 4, altura: 5 }, VIDRO_ACESO[3] ?? [255, 230, 150]);
  [18, 38, 112].forEach(x => pintarRoda(tela, x, 60, 9));
}

export function pintarRoda(tela: TelaColorida, x: number, y: number, raio: number): void {
  pintarElipse(tela, { x, y }, raio, raio, PNEU, 0.35);
  pintarElipse(tela, { x, y }, raio * 0.45, raio * 0.45, CHAPA, 0.8);
}

export function pintarCarro(tela: TelaColorida, rampa: Rampa): void {
  tela.preencher((x, y) => {
    const teto = y < 20 && x > 20 + (20 - y) * 0.8 && x < 66 - (20 - y) * 0.7;
    const corpo = y >= 18 && y < 36 && x > 2 + Math.max(0, 22 - y) * 1.2 && x < 88 - Math.max(0, 23 - y) * 1.4;
    return teto || corpo ? escolherNaRampa(rampa, y === 24 ? 0.95 : 0.72 - y / 80, x, y, 0.7) : undefined;
  }, { x: 0, y: 6, largura: 90, altura: 30 });
  [[31, 14], [47, 14]].forEach(([x = 0, largura = 0]) => tela.preencher((px, py) => (px > 24 + (20 - py) * 0.8 && px < 62 - (20 - py) * 0.7 ? escolherNaRampa(VIDRO_FRIO, 0.7 - (py - 9) / 40, px, py) : undefined), { x, y: 9, largura, altura: 10 }));
  tela.retangulo({ x: 85, y: 24, largura: 3, altura: 4 }, AGUA[6] ?? [255, 240, 190]);
  tela.retangulo({ x: 3, y: 24, largura: 3, altura: 4 }, CHAPA_VERMELHA[3] ?? [200, 90, 70]);
  [20, 70].forEach(x => pintarRoda(tela, x, 36, 8));
}
