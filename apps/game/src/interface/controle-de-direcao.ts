import type { Ponto } from '../dominio/deslocamento';
import { SEM_DIRECAO } from '../dominio/comando';
import type { ComandoDoJogador } from '../dominio/comando';
import { criarElemento } from './elementos';
import { EVENTOS_DE_SOLTAR } from './entrada-do-desafio';
import type { EntradaDoDesafio } from './entrada-do-desafio';

const FOLGA_NO_CENTRO = 10;
const DIRECAO_DA_TECLA: Readonly<Record<string, Ponto>> = {
  arrowup: { x: 0, y: -1 }, w: { x: 0, y: -1 }, arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
  arrowleft: { x: -1, y: 0 }, a: { x: -1, y: 0 }, arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 }
};

export class ControleDeDirecao implements EntradaDoDesafio {
  readonly elemento = criarElemento('button', { classe: 'segurar direcionador' });
  private readonly encerramento = new AbortController();
  private readonly teclas = new Set<string>();
  private toque: Ponto | undefined;

  constructor() {
    const { signal } = this.encerramento;
    this.elemento.type = 'button';
    this.elemento.addEventListener('pointerdown', evento => {
      this.elemento.setPointerCapture(evento.pointerId);
      this.apontar(evento);
    });
    this.elemento.addEventListener('pointermove', evento => { if (this.toque) this.apontar(evento); });
    EVENTOS_DE_SOLTAR.forEach(nome => this.elemento.addEventListener(nome, () => { this.toque = undefined; }));
    this.elemento.addEventListener('contextmenu', evento => evento.preventDefault());
    window.addEventListener('keydown', evento => this.aoPressionar(evento), { capture: true, signal });
    window.addEventListener('keyup', ({ key }) => this.teclas.delete(key.toLowerCase()), { capture: true, signal });
    window.addEventListener('blur', () => this.soltarTudo(), { signal });
  }

  get comando(): ComandoDoJogador {
    return { segurando: false, direcao: this.toque ?? this.somarTeclas() };
  }

  orientar(texto: string): void {
    if (this.elemento.textContent !== texto) this.elemento.textContent = texto;
  }

  encerrar(): void {
    this.soltarTudo();
    this.encerramento.abort();
  }

  private aoPressionar(evento: KeyboardEvent): void {
    const tecla = evento.key.toLowerCase();
    if (!DIRECAO_DA_TECLA[tecla]) return;
    evento.preventDefault();
    evento.stopImmediatePropagation();
    if (!evento.repeat) this.teclas.add(tecla);
  }

  private apontar({ clientX, clientY }: PointerEvent): void {
    const { left, top, width, height } = this.elemento.getBoundingClientRect();
    const x = clientX - left - width / 2;
    const y = clientY - top - height / 2;
    const distancia = Math.hypot(x, y);
    this.toque = distancia < FOLGA_NO_CENTRO ? SEM_DIRECAO : { x: x / distancia, y: y / distancia };
  }

  private somarTeclas(): Ponto {
    return [...this.teclas].reduce<Ponto>((soma, tecla) => {
      const { x, y } = DIRECAO_DA_TECLA[tecla] ?? SEM_DIRECAO;
      return { x: soma.x + x, y: soma.y + y };
    }, SEM_DIRECAO);
  }

  private soltarTudo(): void {
    this.teclas.clear();
    this.toque = undefined;
  }
}
