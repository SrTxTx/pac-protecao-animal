import type { TipoDeChao, Zona } from '../conteudo/esquemas';
import type { Pincel } from './pincel';
import { ruido } from './pincel';

export const TILE = 16;

type PintorDeTile = (pincel: Pincel, x: number, y: number, coluna: number, linha: number) => void;

const TILES: Readonly<Record<TipoDeChao, PintorDeTile>> = {
  grama(pincel, x, y, coluna, linha) {
    pincel.retangulo(x, y, TILE, TILE, '#7fb465');
    const sorte = ruido(coluna, linha);
    if (sorte > 0.45) {
      const [dx, dy] = [Math.floor(sorte * 97) % 11, Math.floor(sorte * 61) % 12];
      pincel.retangulo(x + dx, y + dy, 1, 3, '#66994f');
      pincel.retangulo(x + dx + 2, y + dy + 1, 1, 2, '#66994f');
    }
    if (sorte > 0.93) pincel.retangulo(x + 7, y + 6, 2, 2, '#f3e08a');
  },
  agua(pincel, x, y, coluna, linha) {
    pincel.retangulo(x, y, TILE, TILE, '#4c9fc4');
    pincel.retangulo(x + (ruido(coluna, linha) * 8), y + 4, 6, 1, '#86cbe0');
    pincel.retangulo(x + (ruido(linha, coluna) * 9), y + 11, 5, 1, '#6bb8d5');
  },
  terra(pincel, x, y, coluna, linha) {
    pincel.retangulo(x, y, TILE, TILE, '#c9a873');
    pincel.retangulo(x, y, TILE, 2, '#a98757');
    pincel.retangulo(x + ruido(coluna, linha) * 12, y + 8, 3, 2, '#b3925f');
  },
  calcada(pincel, x, y) {
    pincel.retangulo(x, y, TILE, TILE, '#d2c9b9');
    pincel.retangulo(x, y + TILE - 1, TILE, 1, '#b8ae9d');
    pincel.retangulo(x + TILE - 1, y, 1, TILE, '#b8ae9d');
    pincel.retangulo(x, y, TILE - 1, 1, '#e2dacb');
  },
  praca(pincel, x, y, coluna, linha) {
    pincel.retangulo(x, y, TILE, TILE, '#b98f6b');
    for (let fileira = 0; fileira < 4; fileira++)
      for (let pedra = 0; pedra < 2; pedra++) {
        const cor = ruido(coluna * 2 + pedra, linha * 4 + fileira) > 0.5 ? '#d8b48c' : '#cfa77e';
        pincel.retangulo(x + pedra * 8, y + fileira * 4, 7, 3, cor);
      }
  },
  asfalto(pincel, x, y, coluna, linha) {
    pincel.retangulo(x, y, TILE, TILE, '#6d6f78');
    if (ruido(coluna, linha) > 0.6) pincel.retangulo(x + ruido(linha, coluna) * 13, y + 7, 2, 1, '#7d7f88');
  }
};

export function pintarChao(pincel: Pincel, zona: Zona): void {
  zona.chao.forEach(({ tipo, x, y, colunas, linhas }) => {
    for (let linha = y; linha < y + linhas; linha++)
      for (let coluna = x; coluna < x + colunas; coluna++) TILES[tipo](pincel, coluna * TILE, linha * TILE, coluna, linha);
    if (tipo === 'asfalto') pintarFaixas(pincel, x * TILE, y * TILE, colunas * TILE, linhas * TILE);
  });
}

function pintarFaixas(pincel: Pincel, x: number, y: number, largura: number, altura: number): void {
  pincel.retangulo(x, y, largura, 2, '#e2dacb');
  pincel.retangulo(x, y + altura - 2, largura, 2, '#54565e');
  for (let traco = x + 4; traco < x + largura; traco += 28) pincel.retangulo(traco, y + altura / 2 - 1, 14, 2, '#e9d27a');
}
