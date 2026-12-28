import { DesafioDeEquilibrio } from '../dominio/equilibrio';
import { CARTAO, CENTRO, COR, desenharCartao, desenharProgresso } from './cartao-do-desafio';
import type { Pincel } from './pincel';

type Fatia = readonly [altura: number, esquerda: number, largura: number, cor: string];

const CHAO = CARTAO.y + 56;
const MEDIDOR = { largura: 96, y: CARTAO.y + 63, altura: 6 };
const BONECO: readonly Fatia[] = [
  [0, -11, 9, '#6b4027'], [0, 3, 10, '#6b4027'], [4, -12, 10, '#3f5f8c'], [4, 2, 12, '#3f5f8c'], [8, -12, 25, '#4a6ea3'], [12, -9, 20, '#4a6ea3'],
  [15, -8, 18, '#c9581f'], [18, -9, 18, '#e8702e'], [21, -9, 18, '#fff2b8'], [24, -9, 18, '#e8702e'], [27, -8, 16, '#e8702e'],
  [30, -6, 11, '#d99a72'], [33, -8, 14, '#d99a72'], [36, -8, 14, '#e2ab86'], [39, -13, 20, '#2f8f7a'], [42, -7, 13, '#3aa890'], [45, -5, 9, '#3aa890']
];
const ALTURA_DA_FATIA = 3;
const INCLINACAO_MAXIMA = 0.62;

export function desenharEquilibrio(pincel: Pincel, { inclinacao, vento, firme, progresso }: DesafioDeEquilibrio, tempo: number): void {
  desenharCartao(pincel);
  desenharVento(pincel, vento, tempo);
  pincel.retangulo(CARTAO.x + 8, CHAO, CARTAO.largura - 16, 2, COR.apagado);
  BONECO.forEach(([altura, esquerda, largura]) => desenharFatia(pincel, altura, esquerda - 1, largura + 2, COR.traco, inclinacao, 1));
  BONECO.forEach(([altura, esquerda, largura, cor]) => desenharFatia(pincel, altura, esquerda, largura, cor, inclinacao, 0));
  desenharFatia(pincel, 35, -6, 2, COR.traco, inclinacao, 0);
  desenharMedidor(pincel, inclinacao, firme);
  desenharProgresso(pincel, progresso);
}

function desenharFatia({ retangulo }: Pincel, altura: number, esquerda: number, largura: number, cor: string, inclinacao: number, folga: number): void {
  const deslocamento = Math.round(altura * inclinacao * INCLINACAO_MAXIMA);
  retangulo(CENTRO.x + esquerda + deslocamento, CHAO - altura - ALTURA_DA_FATIA - folga, largura, ALTURA_DA_FATIA + folga * 2, cor);
}

function desenharVento({ retangulo }: Pincel, vento: number, tempo: number): void {
  const comprimento = Math.round(Math.abs(vento) * 22);
  const curso = CARTAO.largura - 40;
  if (comprimento < 3) return;
  [10, 22, 35, 47].forEach((dy, indice) => {
    const avanco = (((tempo * 0.07 * Math.sign(vento) + indice * 37) % curso) + curso) % curso;
    retangulo(CARTAO.x + 8 + avanco, CARTAO.y + dy, comprimento, 1, COR.azul);
  });
}

function desenharMedidor({ retangulo }: Pincel, inclinacao: number, firme: boolean): void {
  const { largura, y, altura } = MEDIDOR;
  const metade = largura / 2;
  retangulo(CENTRO.x - metade - 1, y - 1, largura + 2, altura + 2, COR.traco);
  retangulo(CENTRO.x - metade, y, largura, altura, COR.apagado);
  retangulo(CENTRO.x - metade * DesafioDeEquilibrio.FAIXA, y, largura * DesafioDeEquilibrio.FAIXA, altura, COR.verdeClaro);
  retangulo(CENTRO.x + inclinacao * metade - 2, y - 2, 4, altura + 4, firme ? COR.verde : COR.vermelho);
}
