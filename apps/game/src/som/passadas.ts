import { distanciaEntre } from '../dominio/deslocamento';
import type { Ponto } from '../dominio/deslocamento';

export class Passadas {
  private ultima: Ponto | undefined;
  private percorrido = 0;

  constructor(private readonly tamanho: number) {}

  pisou(posicao: Ponto): boolean {
    const distancia = this.ultima ? distanciaEntre(this.ultima, posicao) : 0;
    this.ultima = posicao;
    if (distancia > this.tamanho) return false;
    this.percorrido += distancia;
    if (this.percorrido < this.tamanho) return false;
    this.percorrido -= this.tamanho;
    return true;
  }
}
