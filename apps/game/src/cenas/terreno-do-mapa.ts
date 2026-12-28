import { TILE } from '../arte/mapa/cores';
import { MODELOS } from '../arte/mapa/modelos';
import type { AreaDaZona, Zona } from '../conteudo/esquema-da-zona';
import type { Ponto, Retangulo, Terreno } from '../dominio/deslocamento';
import { listarObjetos } from '../arte/mapa/objetos-da-zona';

export const emPixels = ({ x, y }: Ponto): Ponto => ({ x: x * TILE, y: y * TILE });

export const areaEmPixels = ({ x, y, colunas, linhas }: AreaDaZona): Retangulo => ({ ...emPixels({ x, y }), largura: colunas * TILE, altura: linhas * TILE });

export function montarTerreno(zona: Zona): Terreno {
  const { colunas, linhas, bloqueios, guia } = zona;
  const bases = listarObjetos(zona).map(({ tipo, x, y }): Retangulo => {
    const { base } = MODELOS[tipo];
    return { x: x + base.recuo, y: y - base.altura, largura: base.largura, altura: base.altura };
  });
  return { largura: colunas * TILE, altura: linhas * TILE, obstaculos: [...bases, ...bloqueios.map(areaEmPixels), corpoParado(emPixels(guia))] };
}

function corpoParado({ x, y }: Ponto): Retangulo {
  return { x: x - 12, y: y - 12, largura: 24, altura: 12 };
}

export function montarTerrenoDosAnimais(zona: Zona): Terreno {
  const terreno = montarTerreno(zona);
  const ruas = zona.chao.filter(({ tipo }) => tipo === 'asfalto' || tipo === 'brita').map(areaEmPixels);
  return { ...terreno, obstaculos: [...terreno.obstaculos, ...ruas] };
}
