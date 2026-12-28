import { SEM_DIRECAO } from '../dominio/comando';
import type { ComandoDoJogador } from '../dominio/comando';
import { criarElemento } from './elementos';
import { EVENTOS_DE_SOLTAR } from './entrada-do-desafio';
import type { EntradaDoDesafio } from './entrada-do-desafio';

const TECLAS = new Set([' ', 'enter', 'z']);

export class BotaoDeSegurar implements EntradaDoDesafio {
  readonly elemento = criarElemento('button', { classe: 'segurar' });
  private readonly encerramento = new AbortController();
  private pressionado = false;

  constructor() {
    const { signal } = this.encerramento;
    this.elemento.type = 'button';
    this.elemento.addEventListener('pointerdown', evento => {
      this.elemento.setPointerCapture(evento.pointerId);
      this.definir(true);
    });
    EVENTOS_DE_SOLTAR.forEach(nome => this.elemento.addEventListener(nome, () => this.definir(false)));
    this.elemento.addEventListener('contextmenu', evento => evento.preventDefault());
    window.addEventListener('keydown', evento => this.aoUsarTecla(evento, true), { capture: true, signal });
    window.addEventListener('keyup', evento => this.aoUsarTecla(evento, false), { capture: true, signal });
    window.addEventListener('blur', () => this.definir(false), { signal });
  }

  get comando(): ComandoDoJogador {
    return { segurando: this.pressionado, direcao: SEM_DIRECAO };
  }

  orientar(texto: string): void {
    if (this.elemento.textContent !== texto) this.elemento.textContent = texto;
  }

  encerrar(): void {
    this.definir(false);
    this.encerramento.abort();
  }

  private aoUsarTecla(evento: KeyboardEvent, pressionada: boolean): void {
    const outroBotaoEmFoco = document.activeElement instanceof HTMLButtonElement && document.activeElement !== this.elemento;
    if (!TECLAS.has(evento.key.toLowerCase()) || (pressionada && outroBotaoEmFoco)) return;
    evento.preventDefault();
    evento.stopImmediatePropagation();
    if (!evento.repeat) this.definir(pressionada);
  }

  private definir(pressionado: boolean): void {
    this.pressionado = pressionado;
    this.elemento.classList.toggle('pressionado', pressionado);
  }
}
