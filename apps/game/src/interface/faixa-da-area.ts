import { criarElemento } from './elementos';

const DURACAO = 2800;

export class FaixaDaArea {
  private espera = 0;

  constructor(private readonly container: HTMLElement) {}

  anunciar(nome: string, descricao: string): void {
    this.escrever(nome, descricao);
    this.espera = window.setTimeout(() => this.esconder(), DURACAO);
  }

  escrever(nome: string, descricao: string): void {
    window.clearTimeout(this.espera);
    this.container.replaceChildren(criarElemento('strong', { texto: nome }), criarElemento('span', { texto: descricao }));
    this.container.hidden = false;
  }

  esconder(): void {
    window.clearTimeout(this.espera);
    this.container.hidden = true;
  }
}
