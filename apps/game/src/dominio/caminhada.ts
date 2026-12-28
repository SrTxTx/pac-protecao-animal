export interface RitmoDaCaminhada {
  readonly velocidade: number;
  readonly passada: number;
}

export const ANDANDO: RitmoDaCaminhada = { velocidade: 62, passada: 11 };
export const INVESTINDO: RitmoDaCaminhada = { velocidade: 130, passada: 14 };
export const CORRENDO: RitmoDaCaminhada = { velocidade: 210, passada: 18 };

const RESPOSTA_POR_SEGUNDO = 12;
const FREIO_POR_SEGUNDO = 2.8;
const PASSADA_MINIMA = 4;
const FASE_POR_PASSADA = Math.PI / 2;
const CHEGADA = { distancia: 0.6, velocidade: 6 };

export class Caminhada {
  velocidade = 0;
  fase = 0;
  private ritmo = ANDANDO;

  constructor(public posicao: number, private readonly escala = 1) {}

  get passada(): number {
    return this.ritmo.passada * Math.min(1, Math.abs(this.velocidade) / (this.ritmo.velocidade * 0.5));
  }

  avancar(intervalo: number, destino: number, ritmo = ANDANDO, olhandoParaEsquerda = false): void {
    this.ritmo = ritmo;
    const segundos = intervalo / 1000;
    const distancia = destino - this.posicao;
    if (Math.abs(distancia) < CHEGADA.distancia && Math.abs(this.velocidade) < CHEGADA.velocidade) return this.parar(destino);
    const desejada = Math.sign(distancia) * Math.min(ritmo.velocidade, Math.abs(distancia) * FREIO_POR_SEGUNDO);
    this.velocidade += (desejada - this.velocidade) * Math.min(1, segundos * RESPOSTA_POR_SEGUNDO);
    const passo = this.velocidade * segundos;
    this.posicao += passo;
    const passada = Math.max(PASSADA_MINIMA, this.passada) * this.escala;
    this.fase += ((olhandoParaEsquerda ? -passo : passo) / passada) * FASE_POR_PASSADA;
  }

  parar(posicao: number): void {
    this.posicao = posicao;
    this.velocidade = 0;
  }
}
