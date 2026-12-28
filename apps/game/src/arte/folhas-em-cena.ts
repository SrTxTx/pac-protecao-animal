import { QUINTAL } from '../dominio/folhas';
import type { DesafioDeFolhas, FolhaSeca } from '../dominio/folhas';
import { carimbar, COR } from './cartao-do-desafio';
import type { Pincel } from './pincel';
import { ruido } from './pincel';

const CAIXA = { x: 34, y: 8, borda: 5 };
const ORIGEM = { x: CAIXA.x + CAIXA.borda, y: CAIXA.y + CAIXA.borda };
const FOLHA = ['...##..', '.####..', '######.', '.#####.', '..###..', '.#.....'];
const FOLHA_PISADA = ['#...#..', '..#....', '#...##.', '..#..#.', '.#...#.', '...#...'];
const PATINHA = ['.#.#.', '#.#.#', '.###.', '.###.'];
const CORES_DA_FOLHA = ['#d9762e', '#e8a42f', '#b9502c'];
const PEDRA = { largura: 11, altura: 7, cores: ['#574a55', '#4d414f', '#62535a'] };
const CHEGADA = 13;

export function desenharFolhas(pincel: Pincel, { folhas, tigela, progresso }: DesafioDeFolhas, tempo: number): void {
  const { retangulo } = pincel;
  retangulo(CAIXA.x, CAIXA.y, QUINTAL.largura + CAIXA.borda * 2, QUINTAL.altura + CAIXA.borda * 2 + 6, COR.traco);
  retangulo(CAIXA.x + 2, CAIXA.y + 2, QUINTAL.largura + 6, QUINTAL.altura + 12, COR.moldura);
  retangulo(ORIGEM.x - 1, ORIGEM.y - 1, QUINTAL.largura + 2, QUINTAL.altura + 2, COR.traco);
  desenharPedras(pincel);
  desenharChegada(pincel, tempo);
  folhas.forEach(folha => desenharFolha(pincel, folha));
  desenharTigela(pincel, ORIGEM.x + tigela.x, ORIGEM.y + tigela.y);
  retangulo(ORIGEM.x, ORIGEM.y + QUINTAL.altura + 3, QUINTAL.largura, 4, COR.apagado);
  retangulo(ORIGEM.x, ORIGEM.y + QUINTAL.altura + 3, QUINTAL.largura * progresso, 4, COR.verde);
}

function desenharPedras({ retangulo }: Pincel): void {
  retangulo(ORIGEM.x, ORIGEM.y, QUINTAL.largura, QUINTAL.altura, '#3d3548');
  for (let linha = 0; linha < QUINTAL.altura / PEDRA.altura; linha++)
    for (let coluna = 0; coluna < QUINTAL.largura / PEDRA.largura; coluna++) {
      const cor = PEDRA.cores[Math.floor(ruido(coluna, linha) * PEDRA.cores.length)] ?? COR.apagado;
      const recuo = linha % 2 ? 0 : 4;
      const largura = Math.min(PEDRA.largura - 1, QUINTAL.largura - coluna * PEDRA.largura - recuo);
      if (largura > 0) retangulo(ORIGEM.x + coluna * PEDRA.largura + recuo, ORIGEM.y + linha * PEDRA.altura, largura, PEDRA.altura - 1, cor);
    }
}

function desenharChegada(pincel: Pincel, tempo: number): void {
  pincel.retangulo(ORIGEM.x, ORIGEM.y, CHEGADA, QUINTAL.altura, COR.verdeClaro);
  const brilho = Math.floor(tempo / 300) % 4;
  for (let marca = 0; marca < 4; marca++) carimbar(pincel, PATINHA, { x: ORIGEM.x + 4, y: ORIGEM.y + 8 + marca * 16 }, marca === brilho ? COR.claro : COR.verde);
}

function desenharFolha(pincel: Pincel, { x, y, coluna, pisada }: FolhaSeca): void {
  const canto = { x: ORIGEM.x + x - 3, y: ORIGEM.y + Math.max(1, Math.min(QUINTAL.altura - 7, y - 3)) };
  if (pisada) return carimbar(pincel, FOLHA_PISADA, canto, '#7d4a34');
  carimbar(pincel, FOLHA, { x: canto.x + 1, y: canto.y + 1 }, COR.traco);
  carimbar(pincel, FOLHA, canto, CORES_DA_FOLHA[(coluna + Math.round(x)) % CORES_DA_FOLHA.length] ?? COR.amarelo);
}

function desenharTigela({ disco, retangulo }: Pincel, x: number, y: number): void {
  disco(x, y + 1, 5, COR.traco);
  disco(x, y, 4, COR.tigela);
  disco(x, y - 1, 3, COR.agua);
  retangulo(x - 1, y - 3, 2, 1, COR.aguaClara);
}
