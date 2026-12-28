import { criarPincel } from '../arte/pincel';
import type { Pincel } from '../arte/pincel';
import { criarElemento } from './elementos';
import { RESOLUCAO } from './escala';

export class QuadroDoDesafio {
  private readonly contexto: CanvasRenderingContext2D;

  constructor(private readonly container: HTMLElement) {
    const quadro = criarElemento('canvas');
    Object.assign(quadro, { width: RESOLUCAO.largura, height: RESOLUCAO.altura });
    const contexto = quadro.getContext('2d');
    if (!contexto) throw new Error('Canvas 2D indisponível neste navegador');
    this.contexto = contexto;
    container.append(quadro);
  }

  desenhar(pintar: (pincel: Pincel) => void): void {
    this.contexto.clearRect(0, 0, RESOLUCAO.largura, RESOLUCAO.altura);
    pintar(criarPincel(this.contexto));
    this.container.hidden = false;
  }

  fechar(): void {
    this.container.hidden = true;
  }
}
