import { misturarCores, escolherNaRampa } from '../tela-colorida';
import type { Regiao, TelaColorida } from '../tela-colorida';
import { pintarColuna, pintarFerro, pintarJanela, pintarParede, pintarPorta, pintarTelhado } from './alvenaria';
import { DOURADO, MADEIRA, PEDRA, PEDRA_ESCURA, PENUMBRA, REBOCO, REBOCO_BRANCO, REBOCO_ROSA, TELHA_MARROM, TELHA_VERDE, TRACO } from './cores';

interface Degrau {
  readonly alcance: number;
  readonly topo: number;
}

const EIXO_DA_IGREJA = 144;
const TORRES = [10, 220];
const LARGURA_DA_TORRE = 58;
const PLATIBANDA_DA_IGREJA: readonly Degrau[] = [{ alcance: 20, topo: 138 }, { alcance: 42, topo: 146 }, { alcance: 62, topo: 154 }, { alcance: 80, topo: 162 }];
const EIXO_DO_MUSEU = 176;
const PLATIBANDA_DO_MUSEU: readonly Degrau[] = [{ alcance: 18, topo: 14 }, { alcance: 36, topo: 21 }, { alcance: 54, topo: 30 }];
const ROSA = { x: 32, y: 11, raio: 22, achatamento: 0.46, meio: 0.3 };

export function pintarIgreja(tela: TelaColorida): void {
  pintarParede(tela, { x: 64, y: 176, largura: 160, altura: 128 }, REBOCO_ROSA);
  pintarPlatibanda(tela, EIXO_DA_IGREJA, PLATIBANDA_DA_IGREJA, 178, 9);
  [74, 86, 196, 208].forEach(x => pintarColuna(tela, { x, y: 180, largura: 6, altura: 115 }, REBOCO));
  pintarPortico(tela);
  TORRES.forEach(x => pintarTorre(tela, x));
  pintarEscadaria(tela, { x: 84, y: 300, largura: 120, altura: 30 }, 6);
}

function pintarPlatibanda(tela: TelaColorida, eixo: number, degraus: readonly Degrau[], base: number, ameia: number): void {
  const topo = Math.min(...degraus.map(degrau => degrau.topo));
  const alcance = Math.max(...degraus.map(degrau => degrau.alcance));
  tela.preencher((x, y) => {
    const degrau = degraus.find(opcao => Math.abs(x - eixo) < opcao.alcance);
    if (!degrau || y < degrau.topo || (y < degrau.topo + 4 && Math.abs(x - eixo) % ameia > ameia - 3)) return undefined;
    return escolherNaRampa(REBOCO_BRANCO, y < degrau.topo + 6 ? 0.95 : 0.62 - (x - eixo) / 500, x, y);
  }, { x: eixo - alcance, y: topo, largura: alcance * 2, altura: base - topo });
}

function pintarPortico(tela: TelaColorida): void {
  const arco = { x: EIXO_DA_IGREJA, y: 236 };
  tela.preencher((x, y) => {
    const distancia = y < arco.y ? Math.hypot(x - arco.x, y - arco.y) : Math.abs(x - arco.x);
    if (distancia > 48) return undefined;
    if (distancia > 41) return escolherNaRampa(REBOCO_BRANCO, x < arco.x ? 0.95 : 0.6, x, y);
    return misturarCores(escolherNaRampa(REBOCO_ROSA, 0.3, x, y), PENUMBRA, 0.35);
  }, { x: 96, y: 188, largura: 97, altura: 114 });
  pintarJanela(tela, { x: 116, y: 206, largura: 56, altura: 40, arco: true }, true);
  pintarPorta(tela, { x: 124, y: 260, largura: 40, altura: 38 }, 2);
}

function pintarTorre(tela: TelaColorida, x: number): void {
  const eixo = x + LARGURA_DA_TORRE / 2;
  pintarParede(tela, { x, y: 98, largura: LARGURA_DA_TORRE, altura: 212 }, REBOCO_ROSA);
  [x, x + LARGURA_DA_TORRE - 6].forEach(lado => pintarColuna(tela, { x: lado, y: 98, largura: 6, altura: 203 }, REBOCO));
  [96, 152, 236].forEach(y => pintarCornija(tela, x - 3, y, LARGURA_DA_TORRE + 6));
  pintarRelogio(tela, eixo, 126);
  pintarJanela(tela, { x: eixo - 7, y: 170, largura: 14, altura: 52, arco: true }, x < EIXO_DA_IGREJA);
  pintarJanela(tela, { x: eixo - 7, y: 254, largura: 14, altura: 30, arco: true }, false);
  pintarCampanario(tela, eixo);
}

function pintarCampanario(tela: TelaColorida, eixo: number): void {
  tela.preencher((x, y) => escolherNaRampa(MADEIRA, 0.05 + (y - 50) / 200, x, y), { x: eixo - 16, y: 48, largura: 32, altura: 48 });
  [-18, -7, 3, 13].forEach(recuo => pintarColuna(tela, { x: eixo + recuo, y: 48, largura: 5, altura: 48 }, REBOCO_BRANCO));
  pintarParede(tela, { x: eixo - 10, y: 24, largura: 20, altura: 24 }, REBOCO_BRANCO);
  pintarCornija(tela, eixo - 21, 46, 42);
  pintarCornija(tela, eixo - 13, 25, 26);
  tela.preencher((x, y) => (Math.hypot((x - eixo) / 10, (y - 25) / 9) <= 1 ? escolherNaRampa(TELHA_MARROM, 0.75 - (x - eixo) / 24, x, y) : undefined), { x: eixo - 10, y: 16, largura: 21, altura: 9 });
  pintarFerro(tela, { x: eixo - 1, y: 0, largura: 2, altura: 17 });
  pintarFerro(tela, { x: eixo - 5, y: 4, largura: 10, altura: 2 });
}

function pintarCornija(tela: TelaColorida, x: number, y: number, largura: number): void {
  tela.preencher((px, py) => escolherNaRampa(REBOCO, 1 - (py - y) * 0.22, px, py), { x, y, largura, altura: 5 });
}

function pintarRelogio(tela: TelaColorida, x: number, y: number): void {
  tela.preencher((px, py) => {
    const distancia = Math.hypot(px - x, py - y);
    if (distancia > 14) return undefined;
    if (distancia > 11) return escolherNaRampa(MADEIRA, px < x ? 0.9 : 0.35, px, py);
    return escolherNaRampa(REBOCO_BRANCO, 0.98 - distancia / 60, px, py);
  }, { x: x - 15, y: y - 15, largura: 31, altura: 31 });
  for (let hora = 0; hora < 12; hora++) tela.pintar(x + Math.sin((hora * Math.PI) / 6) * 9, y - Math.cos((hora * Math.PI) / 6) * 9, TRACO);
  for (let passo = 0; passo < 8; passo++) {
    tela.pintar(x, y + passo * 0.7, TRACO);
    tela.pintar(x + passo, y - passo * 0.35, TRACO);
  }
}

function pintarEscadaria(tela: TelaColorida, { x, y, largura, altura }: Regiao, abertura: number): void {
  const espelho = 5;
  tela.preencher((px, py) => {
    const degrau = Math.floor((py - y) / espelho);
    if (px < x - degrau * abertura || px >= x + largura + degrau * abertura) return undefined;
    return escolherNaRampa(PEDRA, (py - y) % espelho < 2 ? 0.95 : 0.4 - (px - x) / (largura * 5), px, py);
  }, { x: x - altura, y, largura: largura + altura * 2, altura });
}

export function pintarMuseu(tela: TelaColorida): void {
  pintarTelhado(tela, { x: 0, y: 26, largura: 352, altura: 40, recuo: 34 }, TELHA_MARROM);
  pintarParede(tela, { x: 6, y: 58, largura: 340, altura: 112 }, REBOCO_BRANCO);
  pintarCornija(tela, 2, 56, 348);
  pintarParede(tela, { x: 124, y: 44, largura: 104, altura: 126 }, REBOCO_BRANCO);
  pintarPlatibanda(tela, EIXO_DO_MUSEU, PLATIBANDA_DO_MUSEU, 60, 18);
  [20, 48, 76, 104, 232, 260, 288, 316].forEach((x, indice) => pintarJanelasDaAla(tela, x, indice));
  [40, 68, 96, 252, 280, 308].forEach(x => pintarColuna(tela, { x, y: 66, largura: 4, altura: 94 }, REBOCO_BRANCO));
  [130, 146, 198, 214].forEach(x => pintarColuna(tela, { x, y: 62, largura: 8, altura: 98 }, REBOCO_BRANCO));
  pintarJanela(tela, { x: 164, y: 72, largura: 24, altura: 26 }, true);
  pintarBrasao(tela);
  pintarPorta(tela, { x: 162, y: 116, largura: 28, altura: 44 }, 2);
  pintarEscadaria(tela, { x: 146, y: 158, largura: 60, altura: 12 }, 6);
}

function pintarJanelasDaAla(tela: TelaColorida, x: number, indice: number): void {
  pintarJanela(tela, { x, y: 72, largura: 16, altura: 24 }, indice % 3 === 0);
  pintarJanela(tela, { x, y: 120, largura: 16, altura: 26 }, indice % 3 === 1);
}

function pintarBrasao(tela: TelaColorida): void {
  tela.preencher((x, y) => {
    const distancia = Math.hypot(x - EIXO_DO_MUSEU, y - 40);
    if (distancia > 11) return undefined;
    return distancia > 8 ? DOURADO : escolherNaRampa(TELHA_VERDE, 0.75 - distancia / 20, x, y);
  }, { x: EIXO_DO_MUSEU - 12, y: 28, largura: 25, altura: 25 });
}

export function pintarMarcoZero(tela: TelaColorida): void {
  tela.preencher((x, y) => {
    const margem = 9 - (y - 20) * 0.35;
    if (x < margem || x >= 64 - margem) return undefined;
    return escolherNaRampa(PEDRA, y > 40 ? 0.1 : 0.62 - x / 160 + (y % 9 === 0 ? -0.18 : 0), x, y);
  }, { x: 0, y: 20, largura: 64, altura: 24 });
  tela.preencher((x, y) => (Math.hypot((x - ROSA.x) / 26, (y - ROSA.y) / 11) <= 1 ? escolherNaRampa(PEDRA, 0.95, x, y) : undefined), { x: 0, y: 0, largura: 64, altura: 23 });
  tela.preencher(pintarRosaDosVentos, { x: 8, y: 0, largura: 50, altura: 23 });
}

function pintarRosaDosVentos(x: number, y: number): ReturnType<typeof escolherNaRampa> | undefined {
  const dx = x - ROSA.x;
  const dy = (y - ROSA.y) / ROSA.achatamento;
  const angulo = Math.atan2(dy, dx);
  const quarto = Math.PI / 2;
  const desvio = Math.abs(angulo - Math.round(angulo / quarto) * quarto);
  const alcance = ROSA.meio / (ROSA.meio + (1 - ROSA.meio) * Math.sin(desvio * 2));
  if (Math.hypot(dx, dy) > ROSA.raio * alcance) return undefined;
  const claro = Math.floor(angulo / (quarto / 2)) % 2 === 0;
  return claro ? TELHA_VERDE[1] : TELHA_MARROM[3];
}

export function pintarPilar(tela: TelaColorida): void {
  tela.preencher((x, y) => {
    const fiada = Math.floor(y / 9);
    const emenda = y % 9 === 8 || (x + (fiada % 2) * 7) % 14 === 13;
    const margem = 5 - y / 16;
    if (x < margem || x >= 40 - margem) return undefined;
    if (y > 70) return escolherNaRampa(TELHA_VERDE, 0.32 - (y - 70) / 60, x, y);
    return escolherNaRampa(PEDRA_ESCURA, emenda ? 0.02 : 0.85 - x / 60 + (y < 5 ? 0.3 : 0), x, y);
  }, { x: 0, y: 0, largura: 40, altura: 82 });
  tela.preencher((x, y) => ((x + y * 3) % 11 < 7 ? DOURADO : undefined), { x: 1, y: 82, largura: 38, altura: 1 });
}
