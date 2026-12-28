import { IPE, MATA, pintarCopa } from '../entardecer/folhagem';
import { ruido } from '../pincel';
import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa } from '../tela-colorida';
import type { Rampa, TelaColorida } from '../tela-colorida';
import { MADEIRA, PEDRA, PEDRA_ESCURA } from './cores';

const SOL_DO_MAPA = { x: -500, y: -420 };
const PETALAS = criarRampa('#ff8fa3', '#ffe573', '#fff3d6', '#ff7a5c', '#c9a4e8');
const PALMEIRA = { x: 46, topo: 42, base: 154, folhas: 11, comprimento: 44 };
const TRONCO = { x: 52, topo: 60, base: 114 };

export const COPA_VERDE: Rampa = MATA;
export const COPA_DE_IPE: Rampa = IPE;

export function pintarArvore(tela: TelaColorida, copa: Rampa, semente: number): void {
  pintarTroncoDoMapa(tela);
  [[30, 56, 24], [74, 56, 24], [52, 66, 22], [36, 34, 25], [68, 34, 25], [52, 26, 25]].forEach(([x = 0, y = 0, raio = 0], indice) =>
    pintarCopa(tela, { x, y, raio }, copa, semente + indice, SOL_DO_MAPA)
  );
}

function pintarTroncoDoMapa(tela: TelaColorida): void {
  for (let y = TRONCO.topo; y < TRONCO.base; y++) {
    const metade = 5 + ((y - TRONCO.topo) / (TRONCO.base - TRONCO.topo)) ** 6 * 5;
    for (let dx = -metade; dx <= metade; dx++)
      tela.pintar(TRONCO.x + dx, y, escolherNaRampa(MADEIRA, (dx < -metade * 0.4 ? 0.72 : 0.3) + (ruidoEmCamadas(dx / 2 + 9, y / 8, 2) - 0.5) * 0.4, Math.round(dx) + 60, y));
  }
}

export function pintarPalmeira(tela: TelaColorida): void {
  const { x, topo, base, folhas } = PALMEIRA;
  for (let y = topo; y < base; y++) {
    const metade = 3 + ((y - topo) / (base - topo)) ** 3 * 3;
    for (let dx = -metade; dx <= metade; dx++) tela.pintar(x + dx, y, escolherNaRampa(PEDRA_ESCURA, (y % 7 === 0 ? 0.25 : 0.7) - (dx / metade) * 0.35, Math.round(x + dx), y));
  }
  for (let folha = 0; folha < folhas; folha++) pintarFolhaDePalmeira(tela, (folha / (folhas - 1)) * Math.PI);
}

function pintarFolhaDePalmeira(tela: TelaColorida, angulo: number): void {
  const { x, topo, comprimento } = PALMEIRA;
  for (let passo = 0; passo < comprimento; passo++) {
    const avanco = passo / comprimento;
    const px = x + Math.cos(angulo) * passo;
    const py = topo - Math.sin(angulo) * passo * 0.85 + avanco ** 2 * 34;
    const franja = Math.round(Math.sin(avanco * Math.PI) * 9);
    for (let fio = 0; fio <= franja; fio++) if (passo % 3 !== 2 || fio < 2) tela.pintar(px - Math.sign(Math.cos(angulo)) * fio * 0.3, py + fio, escolherNaRampa(MATA, 0.78 - (fio / 9) * 0.5 - avanco * 0.1 + (Math.cos(angulo) < 0 ? 0.12 : -0.1), Math.round(px), Math.round(py + fio)));
  }
}

export function pintarArbusto(tela: TelaColorida): void {
  [[13, 20, 11], [29, 20, 11], [21, 14, 12]].forEach(([x = 0, y = 0, raio = 0], indice) => pintarCopa(tela, { x, y, raio }, MATA, 40 + indice, SOL_DO_MAPA));
  espalharFlores(tela, 6, 34, 6, 22, 9);
}

export function pintarCanteiro(tela: TelaColorida): void {
  tela.preencher((x, y) => escolherNaRampa(PEDRA, y < 21 ? 0.95 : 0.35 + ((x + (y > 28 ? 6 : 0)) % 12 === 0 ? -0.2 : 0.1), x, y), { x: 0, y: 18, largura: 60, altura: 18 });
  for (let moita = 0; moita < 6; moita++) pintarCopa(tela, { x: 7 + moita * 9.4, y: 15, raio: 8 }, MATA, 70 + moita, SOL_DO_MAPA);
  espalharFlores(tela, 3, 54, 6, 14, 16);
}

export function pintarFloreira(tela: TelaColorida, x: number, y: number, largura: number): void {
  tela.preencher((px, py) => escolherNaRampa(MADEIRA, py === y ? 0.95 : 0.4, px, py), { x, y, largura, altura: 7 });
  for (let folha = 0; folha < largura * 2; folha++) tela.pintar(x + ruido(folha, 5) * largura, y - ruido(folha, 6) * 6, escolherNaRampa(MATA, 0.2 + ruido(folha, 7) * 0.6, folha, 1));
  espalharFlores(tela, x + 1, largura - 3, y - 6, 5, Math.round(largura / 5));
}

function espalharFlores(tela: TelaColorida, x: number, largura: number, y: number, altura: number, quantidade: number): void {
  for (let flor = 0; flor < quantidade; flor++) {
    const cor = PETALAS[Math.floor(ruido(flor, x + 3) * PETALAS.length)];
    if (cor) tela.retangulo({ x: x + Math.round((flor / quantidade) * largura), y: y + Math.round(ruido(flor, y + 1) * altura), largura: 3, altura: 3 }, cor);
  }
}
