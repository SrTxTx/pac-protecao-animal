import { ajustarVelocidade, escolherMarcha, frearAteParar } from './andadura';
import type { MarchaDoAnimal } from './atitudes-do-animal';
import { distanciaEntre, mover } from './deslocamento';
import type { Ponto, Terreno } from './deslocamento';

export interface JeitoDeIr {
  readonly cruzeiro: number;
  readonly folga?: number;
  readonly marcha?: MarchaDoAnimal;
  readonly atravessando?: boolean;
}

const PARTE_MINIMA_DO_PASSO = 0.4;

export class CorpoEmMovimento {
  velocidade = 0;
  percorrido = 0;
  marcha: MarchaDoAnimal = 'andando';

  constructor(public lugar: Ponto, private readonly terreno: Terreno) {}

  descansar(): void {
    this.velocidade = 0;
    this.percorrido = 0;
  }

  avancar(destino: Ponto, { cruzeiro, folga = 0, marcha, atravessando = false }: JeitoDeIr, intervalo: number): boolean {
    const distancia = Math.max(0, distanciaEntre(this.lugar, destino) - folga);
    this.velocidade = ajustarVelocidade(this.velocidade, frearAteParar(cruzeiro, distancia), intervalo);
    const passo = Math.min((this.velocidade * intervalo) / 1000, distancia);
    const chegada = this.calcularChegada(destino, passo, atravessando);
    this.percorrido = distanciaEntre(this.lugar, chegada);
    this.lugar = chegada;
    this.marcha = marcha ?? escolherMarcha(this.velocidade, this.marcha);
    if (this.percorrido >= passo * PARTE_MINIMA_DO_PASSO) return true;
    this.descansar();
    return false;
  }

  private calcularChegada(destino: Ponto, passo: number, atravessando: boolean): Ponto {
    const direcao = { x: destino.x - this.lugar.x, y: destino.y - this.lugar.y };
    const chegada = mover(this.lugar, direcao, passo, this.terreno);
    if (!atravessando || distanciaEntre(this.lugar, chegada) >= passo * PARTE_MINIMA_DO_PASSO) return chegada;
    const norma = Math.hypot(direcao.x, direcao.y) || 1;
    return { x: this.lugar.x + (direcao.x / norma) * passo, y: this.lugar.y + (direcao.y / norma) * passo };
  }
}
