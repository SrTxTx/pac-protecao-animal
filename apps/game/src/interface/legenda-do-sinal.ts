export class LegendaDoSinal {
  constructor(private readonly container: HTMLElement) {}

  mostrar(texto: string): void {
    this.container.textContent = texto;
    this.container.hidden = false;
  }

  esconder(): void {
    this.container.hidden = true;
  }
}
