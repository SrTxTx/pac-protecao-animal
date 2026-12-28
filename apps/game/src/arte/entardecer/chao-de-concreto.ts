import { ruido } from '../pincel';
import { ruidoEmCamadas } from '../ruido-suave';
import { criarRampa, escolherNaRampa } from '../tela-colorida';
import type { Cor, TelaColorida } from '../tela-colorida';
import { CALCADA, HORIZONTE, MUNDO, SOL } from './composicao';

interface AparenciaDoConcreto {
  readonly claridade: number;
  readonly aberturaDaLuz: number;
}

const CONCRETO = criarRampa('#1f1a2c', '#332b3e', '#4f4350', '#74605f', '#a2816d', '#d3aa7c', '#f8d99c', '#fff3cc');
const TINTA = criarRampa('#5c4030', '#96682f', '#d39a35', '#fbcf56', '#fff0a8');
const PLACA = { largura: 3.1, profundidade: 900 };
const FAIXA = { inicio: 448, altura: 7 };

export const AO_AR_LIVRE: AparenciaDoConcreto = { claridade: 0.3, aberturaDaLuz: 1.1 };
export const DENTRO_DO_GALPAO: AparenciaDoConcreto = { claridade: 0.12, aberturaDaLuz: 1.5 };

export function pintarChaoDeConcreto(tela: TelaColorida, aparencia: AparenciaDoConcreto): void {
  tela.preencher((x, y) => escolherCorDoConcreto(x, y, aparencia), { x: 0, y: CALCADA, largura: MUNDO.largura, altura: MUNDO.altura - CALCADA });
}

function escolherCorDoConcreto(x: number, y: number, { claridade, aberturaDaLuz }: AparenciaDoConcreto): Cor {
  const luz = iluminar(x, y, aberturaDaLuz);
  const mancha = (ruidoEmCamadas(x / 46, y / 13, 3) - 0.5) * 0.26;
  const oleo = Math.max(0, ruidoEmCamadas(x / 60 + 8, y / 16, 5) - 0.62) * 1.1;
  const tom = claridade + luz + mancha - oleo + (ruido(x, y) - 0.5) * 0.07;
  if (naFaixa(x, y)) return escolherNaRampa(TINTA, tom + 0.22, x, y);
  return escolherNaRampa(CONCRETO, tom - (naJunta(x, y) ? 0.2 : 0), x, y);
}

function iluminar(x: number, y: number, abertura: number): number {
  const avanco = y - CALCADA;
  return Math.exp(-(((x - SOL.x) / (74 + avanco * abertura)) ** 2)) * (0.46 - (avanco / (MUNDO.altura - CALCADA)) * 0.2);
}

function naJunta(x: number, y: number): boolean {
  const profundidade = y - HORIZONTE;
  const coluna = ((x - SOL.x) * PLACA.largura) / profundidade;
  const fileira = PLACA.profundidade / profundidade;
  return coluna - Math.floor(coluna) < 0.02 || fileira - Math.floor(fileira) < 0.05;
}

const naFaixa = (x: number, y: number): boolean => y >= FAIXA.inicio && y < FAIXA.inicio + FAIXA.altura && ruidoEmCamadas(x / 9, y / 4, 11) > 0.36;
