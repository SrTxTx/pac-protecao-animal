import type { Ponto } from '../../dominio/deslocamento';
import { ruido } from '../pincel';
import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa, lerCor } from '../tela-colorida';
import type { Rampa, TelaColorida } from '../tela-colorida';
import { CALCADA, MUNDO, SOL } from './composicao';

export interface Copa {
  readonly x: number;
  readonly y: number;
  readonly raio: number;
}

export const IPE = criarRampa('#6d3524', '#96512a', '#c47a2a', '#e8a42f', '#fbc93f', '#ffe573', '#fff8c2');
export const MATA = criarRampa('#182a30', '#223b38', '#335441', '#527345', '#86944c', '#cdb95a', '#ffe58c');
const RELVA = criarRampa('#263a35', '#3c5a3d', '#5f7f43', '#97a049', '#dcc65e', '#fff0a0');
const CASCA = criarRampa('#2f2029', '#4a3034', '#6e4738', '#a06b43', '#e3a65f', '#ffdd95');
const LUZ_DA_RELVA = lerCor('#fff3b0');
const DENSIDADE = 0.62;

export function pintarCopa(tela: TelaColorida, { x, y, raio }: Copa, rampa: Rampa, semente: number, sol: Ponto = SOL): void {
  const folhas = Math.round(raio * raio * DENSIDADE);
  for (let folha = 0; folha < folhas; folha++) {
    const avanco = folha / folhas;
    const angulo = ruido(folha, semente) * Math.PI * 2;
    const distancia = Math.sqrt(ruido(semente, folha)) * raio * (1.06 - avanco * 0.22);
    const dx = Math.cos(angulo) * distancia;
    const dy = Math.sin(angulo) * distancia * 0.8;
    pintarFolha(tela, x + dx, y + dy, escolherNaRampa(rampa, iluminarFolha({ x: x + dx, y: y + dy }, { x: dx / raio, y: dy / raio }, { x: sol.x - x, y: sol.y - y }, avanco), folha, folha >> 2));
  }
}

function iluminarFolha(folha: Ponto, naCopa: Ponto, ateOSol: Ponto, avanco: number): number {
  const voltada = (naCopa.x * ateOSol.x + naCopa.y * ateOSol.y) / (Math.hypot(ateOSol.x, ateOSol.y) || 1);
  return 0.12 + avanco * 0.3 + voltada * 0.3 - naCopa.y * 0.18 + (ruidoEmCamadas(folha.x / 9, folha.y / 7, 2) - 0.5) * 0.5;
}

function pintarFolha(tela: TelaColorida, x: number, y: number, cor: ReturnType<typeof escolherNaRampa>): void {
  const coluna = Math.round(x);
  const linha = Math.round(y);
  [[0, 0], [1, 0], [0, 1], [-1, 0], [1, 1]].forEach(([dx = 0, dy = 0]) => tela.pintar(coluna + dx, linha + dy, cor));
}

export function pintarTronco(tela: TelaColorida, x: number, topo: number, base: number, largura: number): void {
  for (let y = topo; y < base; y++) {
    const centro = x + Math.sin(y / 23) * 3;
    const metade = largura / 2 + ((y - topo) / (base - topo)) ** 3 * 4;
    for (let dx = -metade; dx <= metade; dx++) {
      const luz = dx / metade > 0.55 ? 0.42 : 0;
      tela.pintar(centro + dx, y, escolherNaRampa(CASCA, 0.2 + luz + (ruidoEmCamadas(dx / 2 + x, y / 9, 2) - 0.5) * 0.4, Math.round(centro + dx), y));
    }
  }
}

export function pintarGalho(tela: TelaColorida, de: Copa, para: Copa): void {
  const passos = Math.round(Math.hypot(para.x - de.x, para.y - de.y));
  for (let passo = 0; passo <= passos; passo++) {
    const avanco = passo / passos;
    const raio = de.raio + (para.raio - de.raio) * avanco;
    const x = de.x + (para.x - de.x) * avanco + Math.sin(avanco * 5) * 3;
    const y = de.y + (para.y - de.y) * avanco;
    for (let dy = -raio; dy <= raio; dy++) for (let dx = -raio; dx <= raio; dx++)
      tela.pintar(x + dx, y + dy, escolherNaRampa(CASCA, 0.2 + (dx > raio * 0.4 ? 0.4 : 0), Math.round(x + dx), Math.round(y + dy)));
  }
}

export function pintarRelva(tela: TelaColorida, inicio: number, base = CALCADA, alturaMaxima = 13): void {
  for (let lamina = 0; lamina < (MUNDO.largura - inicio) * 2.4; lamina++) {
    const x = inicio + ruido(lamina, 3) * (MUNDO.largura - inicio);
    const altura = 4 + ruido(lamina, 8) * (alturaMaxima - 4) * (0.6 + ruidoEmCamadas(x / 18, 2, 2) * 0.8);
    const inclinacao = (ruido(lamina, 5) - 0.5) * 5;
    const luz = Math.exp(-Math.abs(x - SOL.x) / 110) * 0.42;
    for (let passo = 0; passo < altura; passo++) {
      const avanco = passo / altura;
      const coluna = Math.round(x + inclinacao * avanco ** 2);
      tela.pintar(coluna, base - passo, escolherNaRampa(RELVA, 0.05 + avanco * 0.42 + luz * (0.3 + avanco), coluna, base - passo));
    }
    if (luz > 0.24 && lamina % 5 === 0) tela.pintar(x + inclinacao, base - altura, LUZ_DA_RELVA);
  }
}
