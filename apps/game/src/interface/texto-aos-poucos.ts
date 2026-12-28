import { contarLetrasEscritas } from '../dominio/preferencias';
import { criarElemento } from './elementos';

const INTERVALO_MS = 30;
const LETRAS_POR_SOM = 5;

export class TextoAosPoucos {
  readonly elemento: HTMLElement;
  private readonly escrito = criarElemento('span');
  private readonly porEscrever = criarElemento('span', { classe: 'por-escrever' });
  private readonly inicio = performance.now();
  private readonly relogio = window.setInterval(() => this.avancar(), INTERVALO_MS);
  private letras = 0;

  constructor(private readonly texto: string, private readonly letrasPorSegundo: number, private readonly aoEscrever: () => void) {
    const visivel = criarElemento('span', {}, [this.escrito, this.porEscrever]);
    visivel.setAttribute('aria-hidden', 'true');
    this.elemento = criarElemento('p', {}, [criarElemento('span', { classe: 'so-leitor-de-tela', texto }), visivel]);
    this.mostrar(contarLetrasEscritas(0, letrasPorSegundo, texto.length));
  }

  get completo(): boolean {
    return this.letras === this.texto.length;
  }

  completar(): void {
    this.mostrar(this.texto.length);
  }

  private avancar(): void {
    if (!this.elemento.isConnected) return window.clearInterval(this.relogio);
    const { letras } = this;
    this.mostrar(contarLetrasEscritas(performance.now() - this.inicio, this.letrasPorSegundo, this.texto.length));
    if (Math.floor(this.letras / LETRAS_POR_SOM) > Math.floor(letras / LETRAS_POR_SOM)) this.aoEscrever();
  }

  private mostrar(letras: number): void {
    this.letras = letras;
    this.escrito.textContent = this.texto.slice(0, letras);
    this.porEscrever.textContent = this.texto.slice(letras);
    if (this.completo) window.clearInterval(this.relogio);
  }
}
