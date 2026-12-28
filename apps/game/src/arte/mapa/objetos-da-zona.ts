import type { TipoDeObjeto, Zona } from '../../conteudo/esquema-da-zona';
import { TILE } from './cores';

export interface ObjetoNoMapa {
  readonly tipo: TipoDeObjeto;
  readonly x: number;
  readonly y: number;
}

export function listarObjetos({ objetos }: Zona): readonly ObjetoNoMapa[] {
  return objetos.flatMap(({ tipo, x, y, repetir }) => Array.from({ length: repetir }, (_, indice) => ({ tipo, x: Math.round((x + indice) * TILE), y: Math.round(y * TILE) })));
}
