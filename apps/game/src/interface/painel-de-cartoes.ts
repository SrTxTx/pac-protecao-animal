import type { Cartao } from '../conteudo/esquemas';
import { TEXTOS } from '../textos';
import { criarBotao, criarElemento } from './elementos';
import { pedeMenosMovimento } from './movimento';

export type DestinoDoCartao = Cartao['respostaCerta'];

const TECLAS: Readonly<Record<string, DestinoDoCartao>> = { arrowleft: 'anotar', a: 'anotar', arrowright: 'proteger', d: 'proteger' };
const LADO: Readonly<Record<DestinoDoCartao, number>> = { anotar: -1, proteger: 1 };
const ARRASTO_MINIMO = 56;
const SAIDA = { distancia: 260, duracao: 260 };

export class PainelDeCartoes {
  readonly elemento: HTMLElement;
  private readonly progresso = criarElemento('strong');
  private readonly mensagem = criarElemento('p', { classe: 'mensagem' });
  private readonly cartao = criarElemento('div', { classe: 'cartao' });
  private readonly encerramento = new AbortController();
  private readonly semMovimento = pedeMenosMovimento();
  private inicioDoArrasto: number | undefined;
  private responder: ((destino: DestinoDoCartao) => void) | undefined;

  constructor() {
    const botao = (destino: DestinoDoCartao, texto: string): HTMLButtonElement => {
      const elemento = criarBotao(texto, () => this.escolher(destino));
      elemento.className = `destino ${destino}`;
      return elemento;
    };
    this.elemento = criarElemento('div', { classe: 'cartoes' }, [
      this.progresso,
      this.mensagem,
      criarElemento('div', { classe: 'mesa' }, [botao('anotar', TEXTOS.anotar), this.cartao, botao('proteger', TEXTOS.proteger)])
    ]);
    this.prepararArrasto();
    window.addEventListener('keydown', evento => this.aoPressionar(evento), { capture: true, signal: this.encerramento.signal });
  }

  mostrar({ texto }: Cartao, progresso: string, mensagem: string): Promise<DestinoDoCartao> {
    this.progresso.textContent = progresso;
    this.mensagem.textContent = mensagem;
    this.cartao.textContent = texto;
    this.animar([{ transform: 'translateY(26px) scale(0.86)', opacity: 0 }, { transform: 'none', opacity: 1 }], 180);
    return new Promise(resolver => (this.responder = resolver));
  }

  async guardar(destino: DestinoDoCartao): Promise<void> {
    const distancia = LADO[destino] * SAIDA.distancia;
    await this.animar([{ transform: 'none', opacity: 1 }, { transform: `translateX(${distancia}px) rotate(${LADO[destino] * 14}deg)`, opacity: 0 }], SAIDA.duracao);
  }

  async recusar(): Promise<void> {
    const passo = (distancia: number): Keyframe => ({ transform: `translateX(${distancia}px)` });
    await this.animar([passo(0), passo(-10), passo(9), passo(-6), passo(0)], SAIDA.duracao);
  }

  encerrar(): void {
    this.encerramento.abort();
  }

  private escolher(destino: DestinoDoCartao): void {
    const responder = this.responder;
    this.responder = undefined;
    responder?.(destino);
  }

  private aoPressionar(evento: KeyboardEvent): void {
    const destino = TECLAS[evento.key.toLowerCase()];
    if (!destino) return;
    evento.preventDefault();
    evento.stopImmediatePropagation();
    if (!evento.repeat) this.escolher(destino);
  }

  private prepararArrasto(): void {
    this.cartao.addEventListener('pointerdown', ({ clientX, pointerId }) => {
      this.inicioDoArrasto = clientX;
      this.cartao.setPointerCapture(pointerId);
    });
    this.cartao.addEventListener('pointermove', ({ clientX }) => {
      if (this.inicioDoArrasto === undefined) return;
      const distancia = clientX - this.inicioDoArrasto;
      this.cartao.style.transform = `translateX(${distancia}px) rotate(${distancia / 16}deg)`;
    });
    this.cartao.addEventListener('pointerup', ({ clientX }) => this.soltar(clientX - (this.inicioDoArrasto ?? clientX)));
    this.cartao.addEventListener('pointercancel', () => this.soltar(0));
  }

  private soltar(distancia: number): void {
    this.inicioDoArrasto = undefined;
    this.cartao.style.transform = '';
    if (Math.abs(distancia) >= ARRASTO_MINIMO) this.escolher(distancia < 0 ? 'anotar' : 'proteger');
  }

  private async animar(quadros: Keyframe[], duracao: number): Promise<void> {
    if (this.semMovimento) return;
    await this.cartao.animate(quadros, { duration: duracao, easing: 'ease-out' }).finished;
  }
}
