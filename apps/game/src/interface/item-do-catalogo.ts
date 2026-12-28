import type { CorpoDoAnimal } from '../arte/animal-fisico';
import { nomearItemDoCatalogo, TEXTOS_DOS_MORADORES } from '../textos-dos-moradores';
import { criarBotao, criarElemento } from './elementos';
import { criarRetrato } from './retrato';

export type AbrirFicha = (ficha: HTMLElement, origem: HTMLElement) => void;

interface ItemDoCatalogo {
  readonly animal: CorpoDoAnimal & { readonly nome: string };
  readonly situacao: string;
  readonly comFamilia?: boolean;
  criarFicha(): HTMLElement;
}

export function criarItemDoCatalogo({ animal, situacao, comFamilia, criarFicha }: ItemDoCatalogo, abrirFicha: AbrirFicha): HTMLElement {
  const botao = criarBotao('', () => abrirFicha(criarFicha(), botao));
  botao.setAttribute('aria-label', nomearItemDoCatalogo(animal.nome, situacao));
  botao.append(criarRetrato(animal), criarElemento('strong', { texto: animal.nome }), criarElemento('span', { texto: situacao }));
  return criarElemento('li', { classe: comFamilia ? 'com-ficha com-familia' : 'com-ficha' }, [botao]);
}

export function criarItemOculto(comoDescobrir: string): HTMLElement {
  return criarElemento('li', { classe: 'oculta' }, [
    criarElemento('strong', { texto: '?' }),
    criarElemento('span', { texto: `${TEXTOS_DOS_MORADORES.naoConhecido}. ${comoDescobrir}.` })
  ]);
}
