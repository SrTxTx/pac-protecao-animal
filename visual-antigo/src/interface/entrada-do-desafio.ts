import type { Ponto } from '../dominio/deslocamento';

export interface ComandoDoJogador {
  readonly segurando: boolean;
  readonly direcao: Ponto;
}

export interface EntradaDoDesafio {
  readonly elemento: HTMLElement;
  readonly comando: ComandoDoJogador;
  encerrar(): void;
}

export const EVENTOS_DE_SOLTAR = ['pointerup', 'pointercancel', 'lostpointercapture'] as const;
export const SEM_DIRECAO: Ponto = { x: 0, y: 0 };
