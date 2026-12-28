export const PASSOS_DO_CICLO = 10;
export const PIXELS_DO_CICLO = { andando: 36, correndo: 55 } as const;
export const VELOCIDADE_DA_PESSOA = { andando: 96, correndo: 168 } as const;

export type SituacaoDoPasso = 'parada' | 'meioPasso' | 'andando' | 'correndo';

const TRANSICAO_MS = 90;
const TOLERANCIA_MS = 70;
const MOVIMENTO_MINIMO = 0.02;
const VELOCIDADE = { paraCorrer: 125, paraAndar: 105, resposta: 60 };

export class PassoDaPessoa {
  private ciclos = 0;
  private embalo = 0;
  private semAndar = Infinity;
  private velocidade = 0;
  private correndo = false;

  get situacao(): SituacaoDoPasso {
    if (this.embalo === 0) return 'parada';
    if (this.embalo < 1) return 'meioPasso';
    return this.correndo ? 'correndo' : 'andando';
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
    this.escolherMarcha(percorrido, intervalo);
    this.ciclos += percorrido / PIXELS_DO_CICLO[this.correndo ? 'correndo' : 'andando'];
    this.embalo = Math.max(0, Math.min(1, this.embalo + (andando ? intervalo : -intervalo) / TRANSICAO_MS));
    if (this.embalo === 0) this.juntarOsPes();
  }

  private escolherMarcha(percorrido: number, intervalo: number): void {
    if (intervalo <= 0) return;
    this.velocidade += ((percorrido * 1000) / intervalo - this.velocidade) * Math.min(1, intervalo / VELOCIDADE.resposta);
    this.correndo = this.velocidade > (this.correndo ? VELOCIDADE.paraAndar : VELOCIDADE.paraCorrer);
  }

  private get fracao(): number {
    return this.ciclos - Math.floor(this.ciclos);
  }

  private juntarOsPes(): void {
    this.ciclos = (Math.round(this.ciclos * 2) % 2) / 2;
  }
}
