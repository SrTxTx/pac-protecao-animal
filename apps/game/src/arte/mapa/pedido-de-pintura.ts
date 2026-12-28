import type { IdDaZona, TipoDeObjeto } from '../../conteudo/esquema-da-zona';
import { buscarZona } from '../../conteudo/biblioteca';
import type { AnimalVisivel } from '../animal-fisico';
import { TelaColorida } from '../tela-colorida';
import { pintarQuadrosDoAnimal } from './animal-no-mapa';
import { balancar, MODELOS, pintarModelo } from './modelos';
import { listarObjetos } from './objetos-da-zona';
import { projetarSombras } from './sombras-do-mapa';
import { pintarTerreno } from './terreno';

export type PedidoDePintura =
  | { readonly tipo: 'terreno'; readonly zonaId: IdDaZona }
  | { readonly tipo: 'objeto'; readonly objeto: TipoDeObjeto }
  | { readonly tipo: 'animal'; readonly animal: AnimalVisivel };

export const QUADROS_DO_BALANCO = 6;
const modelosPintados = new Map<TipoDeObjeto, TelaColorida>();

export function atenderPedido(pedido: PedidoDePintura): TelaColorida {
  if (pedido.tipo === 'terreno') return pintarZona(pedido.zonaId);
  if (pedido.tipo === 'animal') return pintarQuadrosDoAnimal(pedido.animal);
  return pintarObjeto(pedido.objeto);
}

function buscarModelo(tipo: TipoDeObjeto): TelaColorida {
  const modelo = modelosPintados.get(tipo) ?? pintarModelo(tipo);
  modelosPintados.set(tipo, modelo);
  return modelo;
}

function pintarZona(zonaId: IdDaZona): TelaColorida {
  const zona = buscarZona(zonaId);
  const terreno = pintarTerreno(zona);
  projetarSombras(terreno, listarObjetos(zona).map(({ tipo, x, y }) => ({ tela: buscarModelo(tipo), x, y })));
  return terreno;
}

function pintarObjeto(tipo: TipoDeObjeto): TelaColorida {
  const modelo = buscarModelo(tipo);
  const { balanco } = MODELOS[tipo];
  if (!balanco) return modelo;
  const quadros = new TelaColorida(modelo.largura * QUADROS_DO_BALANCO, modelo.altura);
  for (let quadro = 0; quadro < QUADROS_DO_BALANCO; quadro++) quadros.colar(balancar(modelo, balanco, (quadro / QUADROS_DO_BALANCO) * Math.PI * 2), quadro * modelo.largura);
  return quadros;
}
