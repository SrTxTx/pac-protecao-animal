import type { LeituraDoAnimo } from './animo';

const PASSOS_NO_CASO = 3;
const SOLTURA_PARA_CADA_PASSO = [0.24, 0.52];
const DISTANCIA_DO_PASSO = 11;
const CURIOSIDADE_MS = 1500;

export class Aproximacao {
  private passos = 0;
  private passosNestaVez = 0;
  private desdeOPasso = Infinity;

  get distancia(): number {
    return this.passos * DISTANCIA_DO_PASSO;
  }

  get curiosidade(): number {
    return this.desdeOPasso < CURIOSIDADE_MS ? Math.sin((this.desdeOPasso / CURIOSIDADE_MS) * Math.PI) : 0;
  }

  avancar(intervalo: number, { soltura }: LeituraDoAnimo): void {
    this.desdeOPasso += intervalo;
    if (soltura < (SOLTURA_PARA_CADA_PASSO[this.passosNestaVez] ?? Infinity)) return;
    this.passosNestaVez++;
    if (this.passos === PASSOS_NO_CASO) return;
    this.passos++;
    this.desdeOPasso = 0;
  }

  recuar(): void {
    this.passos = Math.max(0, this.passos - 1);
    this.passosNestaVez = Math.max(0, this.passosNestaVez - 1);
    this.desdeOPasso = Infinity;
  }

  encerrarVez(): void {
    this.passosNestaVez = 0;
  }

  recomecar(): void {
    this.passos = this.passosNestaVez = 0;
    this.desdeOPasso = Infinity;
  }
}
