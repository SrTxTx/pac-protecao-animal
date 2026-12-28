export class LembreteDoObjetivo {
  private textoAtual = '';

  constructor(private readonly container: HTMLElement) {}

  mostrar(texto: string): void {
    if (texto !== this.textoAtual) this.escrever(texto);
    this.container.hidden = false;
  }

  darPassagem(topoDoJogador: number): void {
    this.container.classList.toggle('transparente', topoDoJogador < this.container.getBoundingClientRect().bottom);
  }

  esconder(): void {
    this.container.hidden = true;
  }

  private escrever(texto: string): void {
    this.textoAtual = texto;
    this.container.textContent = texto;
  }
}
