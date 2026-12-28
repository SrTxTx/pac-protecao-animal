import { ruido } from '../pincel';
import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa, lerCor } from '../tela-colorida';
import type { Cor, TelaColorida } from '../tela-colorida';
import { MURO } from './composicao';

const REBOCO = criarRampa('#24333f', '#2f4751', '#3f6066', '#578079', '#7ba08e', '#abbf9d', '#e2d3a2');
const TIJOLO = criarRampa('#3b222a', '#5b3230', '#824735', '#ab653f', '#d38c50', '#f3c07a');
const PEDRA = criarRampa('#4b3f49', '#6d5b5b', '#94806f', '#c2a883', '#efd39c', '#fff1c4');
const ARGAMASSA = lerCor('#4a4247');
const PAPEL = criarRampa('#a08672', '#c9ad87', '#ead2a0', '#fbeabf');
const TINTA = lerCor('#7a3b2e');
const PILAR = 266;
const ALTURA_DO_REMATE = 9;
const TIJOLINHO = { largura: 13, altura: 6 };
const CARTAZ = { x: 122, y: 308, largura: 26, altura: 32 };
const PATINHA = ['..##..##..', '..##..##..', '##......##', '##..##..##', '...####...', '..######..', '..######..', '...#..#...'];

export function pintarMuro(tela: TelaColorida): void {
  tela.preencher(escolherCorDoMuro, { x: 0, y: MURO.topo, largura: MURO.fim, altura: MURO.base - MURO.topo });
  pintarRemate(tela, 0, PILAR, MURO.topo - ALTURA_DO_REMATE + 3);
  pintarRemate(tela, PILAR - 5, MURO.fim + 5, MURO.topo - ALTURA_DO_REMATE - 5);
  pintarCartaz(tela);
}

function escolherCorDoMuro(x: number, y: number): Cor {
  const altura = (y - MURO.topo) / (MURO.base - MURO.topo);
  const rebatida = Math.exp(-(MURO.fim - x) / 46) * 0.3;
  const quina = x > MURO.fim - 3 ? 0.5 : 0;
  const claridade = 0.44 - altura * 0.16 + rebatida + quina - escurecerJunta(x, y);
  const mancha = ruidoEmCamadas(x / 34, y / 22, 4);
  if (x < PILAR - 6 && mancha > 0.6) return escolherCorDoTijolo(x, y, claridade, mancha);
  const umidade = Math.max(0, altura - 0.72) * 0.7;
  return escolherNaRampa(REBOCO, claridade + (mancha - 0.5) * 0.36 - umidade + (ruido(x, y) - 0.5) * 0.06, x, y);
}

function escurecerJunta(x: number, y: number): number {
  const sobOPilar = x < PILAR && x > PILAR - 7 ? 0.14 : 0;
  const sobORemate = y < MURO.topo + 7 ? 0.2 * (1 - (y - MURO.topo) / 7) : 0;
  return sobOPilar + sobORemate;
}

function escolherCorDoTijolo(x: number, y: number, claridade: number, mancha: number): Cor {
  const fileira = Math.floor(y / TIJOLINHO.altura);
  const deslocado = x + (fileira % 2) * (TIJOLINHO.largura / 2);
  const noTijolo = { x: Math.floor(deslocado % TIJOLINHO.largura), y: y % TIJOLINHO.altura };
  if (mancha < 0.612) return escolherNaRampa(REBOCO, claridade + 0.24, x, y);
  if (noTijolo.x === 0 || noTijolo.y === 0) return ARGAMASSA;
  const variacao = (ruido(Math.floor(deslocado / TIJOLINHO.largura), fileira) - 0.5) * 0.34;
  return escolherNaRampa(TIJOLO, claridade + variacao + (noTijolo.y === 1 ? 0.14 : 0), x, y, 0.7);
}

function pintarRemate(tela: TelaColorida, inicio: number, fim: number, topo: number): void {
  tela.preencher((x, y) => {
    const linha = y - topo;
    const luz = linha < 2 ? 0.5 : linha > ALTURA_DO_REMATE - 3 ? -0.2 : 0;
    const emenda = x % 38 === 0 ? -0.3 : 0;
    const proximidade = Math.exp(-(MURO.fim - x) / 120) * 0.26;
    return escolherNaRampa(PEDRA, 0.3 + luz + emenda + proximidade + (ruidoEmCamadas(x / 6, y / 4, 2) - 0.5) * 0.24, x, y);
  }, { x: inicio, y: topo, largura: fim - inicio, altura: ALTURA_DO_REMATE });
}

function pintarCartaz(tela: TelaColorida): void {
  const { x, y, largura, altura } = CARTAZ;
  tela.preencher((coluna, linha) => {
    const cantoRasgado = coluna - x + (y + altura - linha) < 6;
    return cantoRasgado ? undefined : escolherNaRampa(PAPEL, 0.62 - ((linha - y) / altura) * 0.4 + (ruido(coluna, linha) - 0.5) * 0.2, coluna, linha);
  }, CARTAZ);
  PATINHA.forEach((fileira, dy) => [...fileira].forEach((ponto, dx) => { if (ponto === '#') tela.pintar(x + 8 + dx, y + 5 + dy, TINTA); }));
  [17, 20, 23, 26].forEach((dy, indice) => tela.retangulo({ x: x + 6, y: y + dy, largura: largura - 12 - (indice % 2) * 4, altura: 1 }, TINTA));
}
