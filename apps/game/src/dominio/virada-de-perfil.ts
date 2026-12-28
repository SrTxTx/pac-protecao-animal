const DURACAO = 190;
const LARGURA_MINIMA = 0.42;

export class ViradaDePerfil {
  private lado = 1;
  private alvo = 1;

  constructor(private readonly semMovimento: boolean) {}

  get paraEsquerda(): boolean {
    return this.alvo < 0;
  }

  get espelhado(): boolean {
    return this.lado < 0;
  }

  get largura(): number {
    return Math.max(LARGURA_MINIMA, Math.sin((Math.abs(this.lado) * Math.PI) / 2));
  }

  avancar(intervalo: number, paraEsquerda: boolean): void {
    this.alvo = paraEsquerda ? -1 : 1;
    const passo = this.semMovimento ? 2 : (intervalo * 2) / DURACAO;
    this.lado += Math.max(-passo, Math.min(passo, this.alvo - this.lado));
  }

  desfazer(): void {
    this.alvo = this.lado = 1;
  }
}
