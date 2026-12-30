import type { CorpoDoAnimal } from '../arte/animal-fisico';
import { contarFaltantes, nomearItemDoCatalogo, TEXTOS_DOS_MORADORES } from '../textos-dos-moradores';
import { criarBotao, criarElemento } from './elementos';
import { criarRetrato } from './retrato';

export type AbrirFicha = (ficha: HTMLElement, origem: HTMLElement) => void;

interface ItemDoCatalogo {
  readonly animal: CorpoDoAnimal & { readonly nome: string };
  readonly situacao: string;
  readonly realce?: 'completa' | 'familia';
  criarFicha(): HTMLElement;
}

export function criarItemDoCatalogo({ animal, situacao, realce, criarFicha }: ItemDoCatalogo, abrirFicha: AbrirFicha): HTMLElement {
  const botao = criarBotao('', () => abrirFicha(criarFicha(), botao));
  botao.setAttribute('aria-label', nomearItemDoCatalogo(animal.nome, situacao));
  botao.append(criarRetrato(animal), criarElemento('strong', { texto: animal.nome }), criarElemento('span', { classe: 'situacao', texto: situacao }));
  return criarElemento('li', { classe: realce ? `com-ficha realce-${realce}` : 'com-ficha' }, [botao]);
}

export function criarCabecalhoDaColecao(titulo: string, contagem: string, fracao: number): HTMLElement {
  const preenchimento = criarElemento('div', { classe: 'confianca' });
  preenchimento.style.width = `${Math.round(fracao * 100)}%`;
  return criarElemento('div', { classe: 'cabecalho-da-colecao' }, [
    criarElemento('h3', { texto: titulo }),
    criarElemento('span', { texto: contagem }),
    criarElemento('div', { classe: 'trilho' }, [preenchimento])
  ]);
}

export function criarFaltantes(quantos: number, comoDescobrir: string): HTMLElement[] {
  if (quantos === 0) return [];
  const marcas = criarElemento('ul', { classe: 'ocultos' }, Array.from({ length: quantos }, criarMarcaOculta));
  marcas.setAttribute('aria-hidden', 'true');
  return [criarElemento('p', { classe: 'faltam', texto: contarFaltantes(quantos, comoDescobrir) }), marcas];
}

function criarMarcaOculta(): HTMLElement {
  return criarElemento('li', { classe: 'oculta' }, [criarElemento('strong', { texto: TEXTOS_DOS_MORADORES.marcaDeOculto })]);
}
