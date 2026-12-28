import { SENTIDOS, VETORES } from '../dominio/comando';
import type { Sentido } from '../dominio/comando';
import { DesafioDeEscudo } from '../dominio/escudo';
import type { Barulho } from '../dominio/escudo';
import { carimbar, CARTAO, CENTRO, COR, desenharCartao, desenharCoracao, desenharProgresso } from './cartao-do-desafio';
import type { Pincel } from './pincel';
import { SUSTOS } from './sustos-em-cena';

const MEIO = { x: CENTRO.x, y: CENTRO.y - 5 };
const ALCANCE = { x: 56, y: 28 };
const RAIO_DO_ESCUDO = 13;
const LARGURA_DO_ESCUDO = 22;
const DURACAO_DO_CLARAO = 180;

export function desenharEscudo(pincel: Pincel, { escudo, barulhos, tempo, progresso }: DesafioDeEscudo): void {
  desenharCartao(pincel);
  SENTIDOS.forEach(sentido => desenharTrilho(pincel, sentido));
  const barrouAgora = barulhos.some(({ situacao, chegada }) => situacao === 'barrado' && tempo - chegada < DURACAO_DO_CLARAO);
  desenharCoracao(pincel, MEIO, COR.amarelo, 2);
  desenharProtecao(pincel, escudo, barrouAgora ? COR.verde : COR.azul);
  barulhos.filter(({ situacao, chegada }) => situacao === 'vindo' && chegada - tempo < DesafioDeEscudo.TEMPO_DE_VOO).forEach(barulho => desenharBarulho(pincel, barulho, tempo));
  desenharProgresso(pincel, progresso);
}

function desenharTrilho({ retangulo }: Pincel, sentido: Sentido): void {
  const { x, y } = VETORES[sentido];
  for (let passo = 0.36; passo <= 1; passo += 0.16) retangulo(MEIO.x + x * ALCANCE.x * passo - 1, MEIO.y + y * ALCANCE.y * passo - 1, 2, 2, COR.apagado);
}

function desenharProtecao({ retangulo }: Pincel, sentido: Sentido, cor: string): void {
  const { x, y } = VETORES[sentido];
  const largura = x === 0 ? LARGURA_DO_ESCUDO : 4;
  const altura = y === 0 ? LARGURA_DO_ESCUDO : 4;
  const canto = { x: MEIO.x + x * RAIO_DO_ESCUDO - largura / 2, y: MEIO.y + y * RAIO_DO_ESCUDO - altura / 2 };
  retangulo(canto.x - 1, canto.y - 1, largura + 2, altura + 2, COR.traco);
  retangulo(canto.x, canto.y, largura, altura, cor);
  retangulo(canto.x, canto.y, x === 0 ? largura : 1, y === 0 ? altura : 1, COR.claro);
}

function desenharBarulho(pincel: Pincel, { origem, tipo, chegada }: Barulho, tempo: number): void {
  const { x, y } = VETORES[origem];
  const falta = (chegada - tempo) / DesafioDeEscudo.TEMPO_DE_VOO;
  const distancia = { x: RAIO_DO_ESCUDO + 4 + (ALCANCE.x - RAIO_DO_ESCUDO - 4) * falta, y: RAIO_DO_ESCUDO + 4 + (ALCANCE.y - RAIO_DO_ESCUDO - 4) * falta };
  const posicao = { x: MEIO.x + x * distancia.x - 4, y: Math.max(CARTAO.y + 4, MEIO.y + y * distancia.y - 4) };
  carimbar(pincel, SUSTOS[tipo].desenho, { x: posicao.x + 1, y: posicao.y + 1 }, COR.traco);
  carimbar(pincel, SUSTOS[tipo].desenho, posicao, SUSTOS[tipo].cor);
}
