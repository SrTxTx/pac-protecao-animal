import { prenderEntreZeroEUm, subirEDescer } from './suavidade';

interface Faixa {
  readonly de: number;
  readonly ate: number;
}

interface CostumeDoCorpo {
  readonly pausa: Faixa;
  readonly duracao: Faixa;
  readonly rampa?: number;
}

export function criarSorteio(semente: number): () => number {
  let estado = (Math.imul(semente, 2654435761) ^ 0x9e3779b9) >>> 0;
  return () => {
    estado = (Math.imul(estado, 1664525) + 1013904223) >>> 0;
    return estado / 4294967296;
  };
}

export class GestoEspontaneo {
  sentido: 1 | -1 = 1;
  comecos = 0;
  private espera: number;
  private tempo = Infinity;
  private duracao = 1;

  constructor(private readonly costume: CostumeDoCorpo, private readonly sortear: () => number) {
    this.espera = this.sortearEntre(costume.pausa) * sortear();
  }

  get valor(): number {
    return this.tempo < this.duracao ? subirEDescer(prenderEntreZeroEUm(this.tempo / this.duracao), this.costume.rampa) : 0;
  }

  avancar(intervalo: number, pressa = 1): void {
    this.tempo += intervalo;
    this.espera -= intervalo * pressa;
    if (this.espera > 0 || this.tempo < this.duracao) return;
    this.comecar();
  }

  private comecar(): void {
    this.tempo = 0;
    this.comecos++;
    this.duracao = this.sortearEntre(this.costume.duracao);
    this.espera = this.duracao + this.sortearEntre(this.costume.pausa);
    this.sentido = this.sortear() < 0.5 ? -1 : 1;
  }

  private sortearEntre({ de, ate }: Faixa): number {
    return de + (ate - de) * this.sortear();
  }
}

const COSTUMES = {
  piscada: { pausa: { de: 1700, ate: 5200 }, duracao: { de: 120, ate: 170 }, rampa: 0.1 },
  piscadaLenta: { pausa: { de: 5200, ate: 9800 }, duracao: { de: 1300, ate: 1900 }, rampa: 0.34 },
  orelha: { pausa: { de: 1500, ate: 6400 }, duracao: { de: 170, ate: 420 }, rampa: 0.4 },
  olhar: { pausa: { de: 3200, ate: 8200 }, duracao: { de: 1100, ate: 2600 }, rampa: 0.2 },
  peso: { pausa: { de: 4200, ate: 9600 }, duracao: { de: 2600, ate: 5200 }, rampa: 0.22 }
} as const satisfies Record<string, CostumeDoCorpo>;

type NomeDoCostume = keyof typeof COSTUMES;

export class VidaEmRepouso {
  readonly piscada: GestoEspontaneo;
  readonly piscadaLenta: GestoEspontaneo;
  readonly orelha: GestoEspontaneo;
  readonly olhar: GestoEspontaneo;
  readonly peso: GestoEspontaneo;

  constructor(semente: number) {
    const sortear = criarSorteio(semente);
    const criar = (nome: NomeDoCostume): GestoEspontaneo => new GestoEspontaneo(COSTUMES[nome], sortear);
    this.piscada = criar('piscada');
    this.piscadaLenta = criar('piscadaLenta');
    this.orelha = criar('orelha');
    this.olhar = criar('olhar');
    this.peso = criar('peso');
  }

  avancar(intervalo: number, agitacao = 1): void {
    [this.piscada, this.piscadaLenta, this.peso].forEach(gesto => gesto.avancar(intervalo));
    [this.orelha, this.olhar].forEach(gesto => gesto.avancar(intervalo, agitacao));
  }
}
