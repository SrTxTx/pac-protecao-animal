const JANELA_MS = 60_000;

export class LimiteDePedidos {
  private inicio = 0;
  private readonly pedidos = new Map<string, number>();
  private readonly maximo: number;
  private readonly agora: () => number;

  constructor(maximo: number, agora: () => number = Date.now) {
    this.maximo = maximo;
    this.agora = agora;
  }

  permitir(quemPede: string): boolean {
    if (this.agora() - this.inicio >= JANELA_MS) this.abrirNovaJanela();
    const quantos = (this.pedidos.get(quemPede) ?? 0) + 1;
    this.pedidos.set(quemPede, quantos);
    return quantos <= this.maximo;
  }

  private abrirNovaJanela(): void {
    this.inicio = this.agora();
    this.pedidos.clear();
  }
}
