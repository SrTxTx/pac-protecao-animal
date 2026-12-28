import { desenharMiniatura } from '../arte/mapa/miniatura';
import type { MarcasDaMiniatura } from '../arte/mapa/miniatura';
import { zonas } from '../conteudo/biblioteca';
import type { IdDaZona, Zona } from '../conteudo/esquema-da-zona';
import type { Ponto } from '../dominio/deslocamento';
import type { Progresso } from '../dominio/progresso';
import { contarResgates } from '../textos-dos-moradores';
import { TEXTOS } from '../textos';
import { criarElemento } from './elementos';

export interface CasoNoMapaDaCidade {
  readonly zonaId: IdDaZona;
  readonly posicao: Ponto;
}

export function criarMapaDaCidade(progresso: Progresso, jogador: Ponto, caso?: CasoNoMapaDaCidade): HTMLElement {
  const localizarMarcas = ({ id }: Zona): MarcasDaMiniatura => ({
    jogador: id === progresso.zonaAtual ? jogador : undefined,
    caso: id === caso?.zonaId ? caso.posicao : undefined
  });
  return criarElemento('div', { classe: 'mapa' }, [
    criarElemento('h2', { texto: TEXTOS.mapa }),
    criarElemento('p', { classe: 'subtitulo', texto: caso ? `${TEXTOS.comoMudarDeArea} ${TEXTOS.marcaDoProximoCaso}` : TEXTOS.comoMudarDeArea }),
    criarElemento('ul', {}, zonas.map(zona => criarArea(zona, progresso, localizarMarcas(zona))))
  ]);
}

function criarArea(zona: Zona, progresso: Progresso, marcas: MarcasDaMiniatura): HTMLElement {
  const resgatados = zona.moradores.filter(({ id }) => progresso.foiResgatado(id)).length;
  const miniatura = criarElemento('canvas');
  desenharMiniatura(miniatura, zona, marcas);
  const legenda = criarElemento('div', { classe: 'legenda-da-area' }, [
    criarElemento('strong', { texto: zona.nome }),
    criarElemento('span', { texto: contarResgates(resgatados, zona.moradores.length) }),
    ...criarEtiquetasDaArea(marcas)
  ]);
  return criarElemento('li', { classe: classificarArea(zona, marcas) }, [miniatura, legenda]);
}

function criarEtiquetasDaArea({ jogador, caso }: MarcasDaMiniatura): HTMLElement[] {
  return [
    ...(caso ? [criarElemento('span', { classe: 'etiqueta-do-caso', texto: TEXTOS.proximoCasoAqui })] : []),
    ...(jogador ? [criarElemento('span', { classe: 'etiqueta-do-jogador', texto: TEXTOS.voceEstaAqui })] : [])
  ];
}

function classificarArea({ id }: Zona, { jogador, caso }: MarcasDaMiniatura): string {
  return [`area-${id}`, ...(jogador ? ['atual'] : []), ...(caso ? ['com-caso'] : [])].join(' ');
}
