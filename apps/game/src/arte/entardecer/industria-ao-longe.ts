import { criarRampa, escolherNaRampa, lerCor } from '../tela-colorida';
import type { Regiao, TelaColorida } from '../tela-colorida';
import { brilhoDoSol } from './composicao';

interface Chamine {
  readonly x: number;
  readonly topo: number;
  readonly largura: number;
}

const PAREDE = criarRampa('#453f5c', '#5f546b', '#857079', '#b18f82', '#e0b78c', '#ffe2a6');
const TELHADO = criarRampa('#3a3354', '#544866', '#7c6474', '#b0857a', '#e8b486', '#ffe2a6');
const FUMACA = criarRampa('#8f7f9b', '#bb98a0', '#e2b598', '#ffdca2');
const JANELA = lerCor('#ffd27a');
const DENTE = 24;
const GALPOES: readonly Regiao[] = [{ x: 0, y: 322, largura: 96, altura: 54 }, { x: 118, y: 332, largura: 72, altura: 44 }, { x: 408, y: 330, largura: 96, altura: 46 }, { x: 528, y: 318, largura: 144, altura: 58 }];
const CHAMINES: readonly Chamine[] = [{ x: 196, topo: 262, largura: 10 }, { x: 214, topo: 276, largura: 9 }, { x: 512, topo: 248, largura: 11 }, { x: 684, topo: 238, largura: 13 }];

export function pintarIndustriaAoLonge(tela: TelaColorida): void {
  CHAMINES.forEach(chamine => pintarChamine(tela, chamine));
  GALPOES.forEach(galpao => pintarGalpao(tela, galpao));
  pintarCaixaDagua(tela);
}

function pintarGalpao(tela: TelaColorida, galpao: Regiao): void {
  const { x: inicio, y: topo, largura, altura } = galpao;
  tela.preencher((x, y) => {
    const noDente = (x - inicio) % DENTE;
    if (y < topo - (noDente / DENTE) * 13) return undefined;
    return escolherNaRampa(TELHADO, 0.24 + (noDente > DENTE - 5 ? 0.42 : 0) + brilhoDoSol(x, y, 90) * 0.4, x, y);
  }, { x: inicio, y: topo - 13, largura, altura: 13 });
  tela.preencher((x, y) => escolherNaRampa(PAREDE, 0.2 + (x % 4 === 0 ? 0.1 : 0) + (x - inicio < 3 ? 0.3 : 0) + brilhoDoSol(x, y, 90) * 0.4 - ((y - topo) / altura) * 0.1, x, y), galpao);
  for (let x = inicio + 10; x < inicio + largura - 10; x += 16) tela.retangulo({ x, y: topo + 9, largura: 8, altura: 5 }, JANELA);
}

function pintarChamine(tela: TelaColorida, { x: inicio, topo, largura }: Chamine): void {
  tela.preencher((x, y) => {
    const faixa = y - topo < 26 && Math.floor((y - topo) / 7) % 2 === 1 ? -0.24 : 0;
    return escolherNaRampa(PAREDE, 0.5 + faixa - ((x - inicio) / largura) * 0.26 + brilhoDoSol(x, y, 90) * 0.3, x, y);
  }, { x: inicio, y: topo, largura, altura: 376 - topo });
  for (let baforada = 0; baforada < 7; baforada++) pintarBaforada(tela, inicio + largura / 2 + baforada * 9, topo - 5 - baforada * 5, 4 + baforada * 1.5);
}

function pintarBaforada(tela: TelaColorida, centroX: number, centroY: number, raio: number): void {
  tela.preencher((x, y) => {
    const distancia = Math.hypot(x - centroX, (y - centroY) * 1.4) / raio;
    return distancia < 1 ? escolherNaRampa(FUMACA, 0.62 - ((y - centroY) / raio) * 0.3, x, y) : undefined;
  }, { x: Math.floor(centroX - raio), y: Math.floor(centroY - raio), largura: Math.ceil(raio * 2), altura: Math.ceil(raio * 2) });
}

function pintarCaixaDagua(tela: TelaColorida): void {
  [444, 474].forEach(x => tela.preencher((coluna, linha) => escolherNaRampa(PAREDE, 0.2, coluna, linha), { x, y: 298, largura: 3, altura: 34 }));
  tela.preencher((x, y) => escolherNaRampa(PAREDE, 0.72 - ((x - 440) / 42) * 0.44 - (y % 12 === 0 ? 0.2 : 0), x, y), { x: 440, y: 270, largura: 42, altura: 30 });
  tela.preencher((x, y) => (Math.abs(x - 461) < (y - 260) * 2.3 ? escolherNaRampa(TELHADO, 0.5 - ((x - 440) / 42) * 0.3, x, y) : undefined), { x: 438, y: 261, largura: 46, altura: 9 });
}
