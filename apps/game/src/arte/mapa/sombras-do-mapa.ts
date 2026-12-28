import type { Ponto } from '../../dominio/deslocamento';
import { lerTrama, misturarCores } from '../tela-colorida';
import type { TelaColorida } from '../tela-colorida';
import { PENUMBRA } from './cores';

export interface ObjetoPintado extends Ponto {
  readonly tela: TelaColorida;
}

export const QUEDA_DA_SOMBRA = { x: 0.62, y: 0.26 };
const ALTURA_MAXIMA = 130;
const FOLGA_DA_BASE = 6;
const FORCA = 0.44;

export function projetarSombras(terreno: TelaColorida, objetos: readonly ObjetoPintado[]): void {
  const mascara = new Uint8Array(terreno.largura * terreno.altura);
  objetos.forEach(objeto => marcarSombra(mascara, terreno, objeto));
  for (let y = 0; y < terreno.altura; y++)
    for (let x = 0; x < terreno.largura; x++) {
      const indice = y * terreno.largura + x;
      const cor = mascara[indice] ? terreno.lerCor(x, y) : undefined;
      const borda = !mascara[indice + 2] || !mascara[indice + terreno.largura * 2];
      if (cor && !(borda && lerTrama(x, y) > 0.5)) terreno.pintar(x, y, misturarCores(cor, PENUMBRA, FORCA));
    }
}

function marcarSombra(mascara: Uint8Array, { largura, altura }: TelaColorida, { x, y, tela }: ObjetoPintado): void {
  for (let elevacao = 0; elevacao < Math.min(tela.altura, ALTURA_MAXIMA); elevacao++)
    for (let coluna = 0; coluna < tela.largura; coluna++) {
      if (!tela.lerCor(coluna, tela.altura - 1 - elevacao)) continue;
      const alvoX = Math.round(x + coluna + elevacao * QUEDA_DA_SOMBRA.x);
      const alvoY = Math.round(y - FOLGA_DA_BASE + elevacao * QUEDA_DA_SOMBRA.y);
      for (let espessura = 0; espessura < 2; espessura++)
        if (alvoX >= 0 && alvoX < largura && alvoY + espessura < altura) mascara[(alvoY + espessura) * largura + alvoX] = 1;
    }
}
