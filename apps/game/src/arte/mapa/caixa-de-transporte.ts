import { TelaColorida } from '../tela-colorida';
import { CHAPA_AZUL, FERRO, REBOCO_BRANCO } from './cores';
import { pintarBloco } from './formas';

const TAMANHO = { largura: 34, altura: 27 };

export function pintarCaixaDeTransporte(): TelaColorida {
  const tela = new TelaColorida(TAMANHO.largura, TAMANHO.altura);
  pintarBloco(tela, { x: 11, y: 0, largura: 12, altura: 3 }, FERRO, 0.6);
  [11, 21].forEach(x => pintarBloco(tela, { x, y: 2, largura: 2, altura: 4 }, FERRO, 0.5));
  pintarBloco(tela, { x: 1, y: 6, largura: 32, altura: 10 }, REBOCO_BRANCO, 0.72);
  pintarBloco(tela, { x: 0, y: 15, largura: 34, altura: 12 }, CHAPA_AZUL, 0.6);
  pintarBloco(tela, { x: 6, y: 9, largura: 22, altura: 13 }, FERRO, 0.25);
  [9, 14, 19, 24].forEach(x => pintarBloco(tela, { x, y: 9, largura: 1, altura: 13 }, REBOCO_BRANCO, 0.6));
  return tela;
}
