import { escolherNaRampa } from '../tela-colorida';
import type { Rampa, TelaColorida } from '../tela-colorida';
import { pintarJanela, pintarParede, pintarPorta } from './alvenaria';
import { CHAPA_AZUL, CHAPA_VERDE, CHAPA_VERMELHA, DOURADO, FERRO, MADEIRA, REBOCO_AMARELO, REBOCO_AZUL, REBOCO_BRANCO, REBOCO_ROSA, VIDRO_FRIO } from './cores';
import { pintarBloco, pintarChapaOndulada } from './formas';
import { pintarFloreira } from './vegetacao';

interface EstiloDaLoja {
  readonly parede: Rampa;
  readonly toldo: Rampa;
}

export const LOJA_AMARELA: EstiloDaLoja = { parede: REBOCO_AMARELO, toldo: CHAPA_VERMELHA };
export const LOJA_AZUL: EstiloDaLoja = { parede: REBOCO_AZUL, toldo: CHAPA_AZUL };
export const LOJA_ROSA: EstiloDaLoja = { parede: REBOCO_ROSA, toldo: CHAPA_VERDE };
const LISTRA = 12;

export function pintarLoja(tela: TelaColorida, { parede, toldo }: EstiloDaLoja): void {
  pintarParede(tela, { x: 4, y: 14, largura: 152, altura: 136 }, parede);
  pintarBloco(tela, { x: 0, y: 8, largura: 160, altura: 9 }, REBOCO_BRANCO, 0.7);
  pintarBloco(tela, { x: 54, y: 0, largura: 52, altura: 9 }, REBOCO_BRANCO, 0.7);
  [18, 68, 118].forEach((x, indice) => {
    pintarJanela(tela, { x, y: 28, largura: 24, altura: 24 }, indice !== 1);
    pintarFloreira(tela, x - 3, 56, 30);
  });
  pintarLetreiro(tela);
  [12, 104].forEach(x => pintarJanela(tela, { x, y: 104, largura: 44, altura: 32 }, true));
  pintarPorta(tela, { x: 66, y: 100, largura: 28, altura: 46 }, 2);
  pintarToldo(tela, toldo);
}

function pintarLetreiro(tela: TelaColorida): void {
  pintarBloco(tela, { x: 30, y: 67, largura: 100, altura: 14 }, MADEIRA, 0.3);
  [38, 50, 58, 72, 80, 92, 104, 112].forEach((x, indice) => tela.retangulo({ x, y: 71, largura: indice % 3 === 0 ? 8 : 5, altura: 6 }, DOURADO));
}

function pintarToldo(tela: TelaColorida, toldo: Rampa): void {
  tela.preencher((x, y) => {
    const listra = Math.floor((x - 4) / LISTRA);
    const barra = Math.sin((((x - 4) % LISTRA) / LISTRA) * Math.PI) * 4;
    if (y > 98 + barra) return undefined;
    return escolherNaRampa(listra % 2 === 0 ? toldo : REBOCO_BRANCO, 0.82 - (y - 84) * 0.03, x, y, 0.6);
  }, { x: 4, y: 84, largura: 152, altura: 20 });
}

export function pintarPontoDeOnibus(tela: TelaColorida): void {
  [8, 84].forEach(x => pintarBloco(tela, { x, y: 14, largura: 4, altura: 58 }, FERRO, 0.4));
  tela.preencher((x, y) => escolherNaRampa(VIDRO_FRIO, 0.35 + ((x + y) % 22 < 7 ? 0.4 : 0), x, y), { x: 14, y: 20, largura: 68, altura: 34 });
  pintarBloco(tela, { x: 14, y: 54, largura: 68, altura: 5 }, MADEIRA, 0.6);
  [20, 72].forEach(x => pintarBloco(tela, { x, y: 59, largura: 4, altura: 12 }, FERRO, 0.4));
  pintarChapaOndulada(tela, { x: 0, y: 4, largura: 96, altura: 11 }, CHAPA_VERDE, 0.75);
}
