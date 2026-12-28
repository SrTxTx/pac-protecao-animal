import { criarRampa, escolherNaRampa, lerCor } from '../tela-colorida';
import type { Rampa, Regiao, TelaColorida } from '../tela-colorida';
import { brilhoDoSol } from './composicao';

const PAREDE = criarRampa('#5a4a62', '#7a5f6d', '#a37d77', '#cfa283', '#f3cf9a', '#fff0c4');
const TELHADO = criarRampa('#472c40', '#66394a', '#8d4c4a', '#bb6a4e', '#ec9d62', '#ffd592');
const MADEIRA = lerCor('#4a2f3a');
const JANELA = lerCor('#ffd27a');
const JANELA_CLARA = lerCor('#fff0b8');
const FAIXA_DE_LUZ = 3;

const CASAS_DO_BAIRRO: readonly (readonly [Regiao, number])[] = [
  [{ x: 60, y: 322, largura: 60, altura: 46 }, 24], [{ x: 180, y: 326, largura: 54, altura: 42 }, 21],
  [{ x: 376, y: 334, largura: 40, altura: 32 }, 16], [{ x: 446, y: 320, largura: 66, altura: 46 }, 25], [{ x: 582, y: 324, largura: 72, altura: 42 }, 23]
];

export function pintarCidade(tela: TelaColorida): void {
  pintarCasa(tela, { x: 556, y: 330, largura: 46, altura: 34 }, 17);
  pintarCasa(tela, { x: 400, y: 336, largura: 34, altura: 28 }, 13);
  pintarCasa(tela, { x: 640, y: 326, largura: 52, altura: 38 }, 19);
  pintarIgreja(tela);
}

export function pintarVizinhanca(tela: TelaColorida): void {
  CASAS_DO_BAIRRO.forEach(([casa, alturaDoTelhado]) => pintarCasa(tela, casa, alturaDoTelhado));
}

function pintarFace(tela: TelaColorida, { x, y, largura, altura }: Regiao, rampa: Rampa, claridade: number): void {
  tela.preencher((coluna, linha) => {
    const luz = coluna - x < FAIXA_DE_LUZ ? 0.45 : 0;
    return escolherNaRampa(rampa, claridade + luz + brilhoDoSol(coluna, linha, 90) * 0.35 - ((linha - y) / altura) * 0.12, coluna, linha, 0.7);
  }, { x, y, largura, altura });
}

function pintarTelhado(tela: TelaColorida, { x, y, largura }: Regiao, altura: number): void {
  for (let linha = 0; linha < altura; linha++) {
    const recuo = Math.round((1 - linha / altura) * (largura / 2 + 3));
    const inicio = x - 3 + recuo;
    const fim = x + largura + 3 - recuo;
    for (let coluna = inicio; coluna < fim; coluna++) {
      const luz = coluna - inicio < 3 ? 0.55 : 0;
      tela.pintar(coluna, y - altura + linha, escolherNaRampa(TELHADO, 0.24 + luz + (linha % 3 === 2 ? -0.12 : 0.04), coluna, linha, 0.5));
    }
  }
}

function pintarCasa(tela: TelaColorida, casa: Regiao, alturaDoTelhado: number): void {
  pintarFace(tela, casa, PAREDE, 0.3);
  pintarVigas(tela, casa);
  pintarTelhado(tela, casa, alturaDoTelhado);
  for (let x = casa.x + 8; x < casa.x + casa.largura - 8; x += 13) pintarJanela(tela, x, casa.y + 9, 5, 7);
}

function pintarVigas(tela: TelaColorida, { x, y, largura, altura }: Regiao): void {
  for (let coluna = 0; coluna <= largura; coluna += 13) tela.retangulo({ x: x + Math.min(coluna, largura - 1), y, largura: 1, altura }, MADEIRA);
  [0, Math.round(altura / 2) + 3].forEach(linha => tela.retangulo({ x, y: y + linha, largura, altura: 1 }, MADEIRA));
  for (let passo = 0; passo < 12; passo++) {
    tela.pintar(x + 1 + passo, y + altura - 1 - passo, MADEIRA);
    tela.pintar(x + largura - 2 - passo, y + altura - 1 - passo, MADEIRA);
  }
}

function pintarJanela(tela: TelaColorida, x: number, y: number, largura: number, altura: number): void {
  tela.retangulo({ x: x - 1, y: y - 1, largura: largura + 2, altura: altura + 2 }, MADEIRA);
  tela.retangulo({ x, y, largura, altura }, JANELA);
  tela.retangulo({ x, y, largura: Math.ceil(largura / 2), altura: Math.ceil(altura / 2) }, JANELA_CLARA);
}

function pintarIgreja(tela: TelaColorida): void {
  const fachada = { x: 488, y: 316, largura: 36, altura: 50 };
  pintarFace(tela, fachada, PAREDE, 0.42);
  [10, 6, 2].forEach((alcance, degrau) => pintarFace(tela, { x: 506 - alcance - 4, y: 311 - degrau * 4, largura: alcance * 2 + 8, altura: 5 }, PAREDE, 0.5));
  pintarJanela(tela, 500, 332, 12, 14);
  tela.retangulo({ x: 502, y: 353, largura: 8, altura: 13 }, MADEIRA);
  [474, 522].forEach(x => pintarTorre(tela, x));
}

function pintarTorre(tela: TelaColorida, x: number): void {
  const eixo = x + 8;
  pintarFace(tela, { x, y: 288, largura: 16, altura: 78 }, PAREDE, 0.46);
  pintarFace(tela, { x: x + 3, y: 268, largura: 10, altura: 20 }, PAREDE, 0.4);
  tela.retangulo({ x: x + 6, y: 272, largura: 4, altura: 12 }, MADEIRA);
  [287, 267, 312].forEach(y => tela.retangulo({ x: x - 1, y, largura: 18, altura: 1 }, MADEIRA));
  pintarTelhado(tela, { x: x + 5, y: 267, largura: 6, altura: 0 }, 9);
  tela.retangulo({ x: eixo - 1, y: 246, largura: 2, altura: 13 }, MADEIRA);
  tela.retangulo({ x: eixo - 3, y: 249, largura: 6, altura: 2 }, MADEIRA);
  pintarJanela(tela, eixo - 3, 296, 6, 6);
  pintarJanela(tela, eixo - 2, 322, 4, 12);
}
