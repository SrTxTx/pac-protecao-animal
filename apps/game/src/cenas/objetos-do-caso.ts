import type Phaser from 'phaser';
import type { ObjetoDoCaso } from '../conteudo/esquemas';
import { PROFUNDIDADE } from './ambiente';
import { Corrente } from './corrente';
import { mostrarNinhada } from './ninhada-em-cena';
import { TEXTURA } from './texturas';

interface AparenciaDoObjeto {
  readonly textura: string;
  readonly sombra: { readonly largura: number; readonly altura: number };
  readonly profundidade: number;
}

const COR_DA_SOMBRA = 0x1c1230;
const APARENCIAS: Readonly<Record<Exclude<ObjetoDoCaso['tipo'], 'corrente' | 'ninhada'>, AparenciaDoObjeto>> = {
  casinha: { textura: TEXTURA.casinha, sombra: { largura: 74, altura: 9 }, profundidade: PROFUNDIDADE.sombras },
  tigelaSeca: { textura: TEXTURA.tigelaSeca, sombra: { largura: 40, altura: 5 }, profundidade: PROFUNDIDADE.personagens },
  tigelaCheia: { textura: TEXTURA.tigelaCheia, sombra: { largura: 40, altura: 5 }, profundidade: PROFUNDIDADE.personagens },
  camaDePapelao: { textura: TEXTURA.camaDePapelao, sombra: { largura: 78, altura: 5 }, profundidade: PROFUNDIDADE.sombras },
  placaDeProcura: { textura: TEXTURA.placaDeProcura, sombra: { largura: 60, altura: 7 }, profundidade: PROFUNDIDADE.sombras },
  carro: { textura: TEXTURA.carroDoCaso, sombra: { largura: 236, altura: 18 }, profundidade: PROFUNDIDADE.personagens + 1 }
};

export function montarObjetos(cena: Phaser.Scene, objetos: readonly ObjetoDoCaso[]): Corrente | undefined {
  let corrente: Corrente | undefined;
  objetos.forEach(({ tipo, x, base }) => {
    if (tipo === 'corrente') corrente = new Corrente(cena, { x, y: base });
    else if (tipo === 'ninhada') mostrarNinhada(cena, { x, y: base });
    else montarObjeto(cena, APARENCIAS[tipo], x, base);
  });
  return corrente;
}

function montarObjeto(cena: Phaser.Scene, { textura, sombra, profundidade }: AparenciaDoObjeto, x: number, base: number): void {
  cena.add.ellipse(x, base - 1, sombra.largura, sombra.altura, COR_DA_SOMBRA, 0.5).setDepth(PROFUNDIDADE.sombras);
  cena.add.image(x, base, textura).setOrigin(0.5, 1).setDepth(profundidade);
}
