export interface RitmoDaMola {
  readonly rapidez: number;
  readonly amortecimento: number;
}

const PASSO_MAXIMO = 0.008;

export class Mola {
  private velocidade = 0;

  constructor(public valor: number) {}

  puxar(alvo: number, intervalo: number, { rapidez, amortecimento }: RitmoDaMola): number {
    const segundos = intervalo / 1000;
    const passos = Math.ceil(segundos / PASSO_MAXIMO);
    for (let passo = 0; passo < passos; passo++) this.avancar(alvo, segundos / passos, rapidez, amortecimento);
    return this.valor;
  }

  private avancar(alvo: number, segundos: number, rapidez: number, amortecimento: number): void {
    const aceleracao = (alvo - this.valor) * rapidez ** 2 - this.velocidade * 2 * amortecimento * rapidez;
    this.velocidade += aceleracao * segundos;
    this.valor += this.velocidade * segundos;
  }
}

export class FeixeDeMolas {
  private readonly molas: Mola[] = [];
  private proxima = 0;

  recomecarContagem(): void {
    this.proxima = 0;
  }

  soltar(): void {
    this.molas.length = 0;
    this.proxima = 0;
  }

  puxar(alvo: number, intervalo: number, ritmo: RitmoDaMola): number {
    const mola = (this.molas[this.proxima] ??= new Mola(alvo));
    this.proxima++;
    return mola.puxar(alvo, intervalo, ritmo);
  }
}
