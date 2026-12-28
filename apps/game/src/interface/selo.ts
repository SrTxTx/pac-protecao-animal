import { pintarSelo, TAMANHO_DO_SELO } from '../arte/selo-da-zona';
import type { TipoDeSelo } from '../arte/selo-da-zona';
import { criarElemento } from './elementos';

export function desenharSelo(tipo: TipoDeSelo): HTMLCanvasElement {
  const selo = criarElemento('canvas');
  Object.assign(selo, { width: TAMANHO_DO_SELO.largura, height: TAMANHO_DO_SELO.altura });
  const contexto = selo.getContext('2d');
  if (contexto) pintarSelo(tipo).desenharEm(contexto);
  return selo;
}
