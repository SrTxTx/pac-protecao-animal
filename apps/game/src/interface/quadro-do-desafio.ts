import { criarPincel } from '../arte/pincel';
import type { Pincel } from '../arte/pincel';
import { criarElemento } from './elementos';

const RECORTE = { x: 30, y: 2, largura: 140, altura: 98 };

export class QuadroDoDesafio {
  private readonly contexto: CanvasRenderingContext2D;

  constructor(private readonly container: HTMLElement) {
    const quadro = criarElemento('canvas');
    Object.assign(quadro, { width: RECORTE.largura, height: RECORTE.altura });
    const contexto = quadro.getContext('2d');
    if (!contexto) throw new Error('Canvas 2D indisponível neste navegador');
    contexto.translate(-RECORTE.x, -RECORTE.y);
    this.contexto = contexto;
    container.append(quadro);
  }

  desenhar(pintar: (pincel: Pincel) => void, tremor = 0): void {
    this.contexto.clearRect(RECORTE.x, RECORTE.y, RECORTE.largura, RECORTE.altura);
    pintar(criarPincel(this.contexto));
    this.container.style.translate = `calc(${tremor}px * var(--cartao, 2)) 0`;
    this.container.hidden = false;
  }

  fechar(): void {
    this.container.hidden = true;
  }
}
