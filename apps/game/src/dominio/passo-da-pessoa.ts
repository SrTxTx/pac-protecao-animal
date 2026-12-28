export const PASSOS_DO_CICLO = 10;
export const PIXELS_DO_CICLO = 52;

export type SituacaoDoPasso = 'parada' | 'meioPasso' | 'andando';

const TRANSICAO_MS = 90;
const TOLERANCIA_MS = 70;
const MOVIMENTO_MINIMO = 0.02;

export class PassoDaPessoa {
  private percurso = 0;
  private embalo = 0;
  private semAndar = Infinity;

  get situacao(): SituacaoDoPasso {
    if (this.embalo === 0) return 'parada';
    return this.embalo < 1 ? 'meioPasso' : 'andando';
  }

  get passo(): number {
    return Math.floor(this.fracao * PASSOS_DO_CICLO) % PASSOS_DO_CICLO;
  }

  get peDaFrente(): 0 | 1 {
    return this.fracao < 0.5 ? 0 : 1;
  }

  avancar(percorrido: number, intervalo: number): void {
    this.semAndar = percorrido > MOVIMENTO_MINIMO ? 0 : this.semAndar + intervalo;
    const andando = this.semAndar < TOLERANCIA_MS;
    this.percurso += percorrido;
    this.embalo = Math.max(0, Math.min(1, this.embalo + (andando ? intervalo : -intervalo) / TRANSICAO_MS));
    if (this.embalo === 0) this.juntarOsPes();
  }

  private get fracao(): number {
    const ciclos = this.percurso / PIXELS_DO_CICLO;
    return ciclos - Math.floor(ciclos);
  }

  private juntarOsPes(): void {
    const meioCiclo = PIXELS_DO_CICLO / 2;
    this.percurso = (Math.round(this.percurso / meioCiclo) % 2) * meioCiclo;
  }
}
