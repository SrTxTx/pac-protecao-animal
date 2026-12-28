import type { ComandoDoJogador } from '../dominio/comando';

export interface EntradaDoDesafio {
  readonly elemento: HTMLElement;
  readonly comando: ComandoDoJogador;
  orientar(texto: string): void;
  encerrar(): void;
}

export const EVENTOS_DE_SOLTAR = ['pointerup', 'pointercancel', 'lostpointercapture'] as const;
