import type { Ponto } from '../../dominio/deslocamento';
import { pintarTracos } from './pincel-da-cena';
import type { PincelDaCena, Tracos } from './pincel-da-cena';

export interface Cisco {
  readonly lugar: Ponto;
  readonly velocidade: Ponto;
  readonly vida: number;
  readonly cor: string;
  readonly peso?: number;
  readonly balanco?: number;
  readonly tamanho?: number;
  readonly tracos?: Tracos;
}

interface CiscoNoAr extends Cisco {
  readonly idade: number;
}

const PERIODO_DO_BALANCO = 210;
const INICIO_DO_SUMICO = 0.6;
const CONTORNO = '#2a1a2e';

export class Ciscos {
  private noAr: readonly CiscoNoAr[] = [];

  soltar(cisco: Cisco): void {
    this.noAr = [...this.noAr, { ...cisco, idade: 0 }];
  }

  avancar(intervalo: number): void {
    const segundos = intervalo / 1000;
    this.noAr = this.noAr
      .map(cisco => ({
        ...cisco, idade: cisco.idade + intervalo,
        lugar: { x: cisco.lugar.x + cisco.velocidade.x * segundos, y: cisco.lugar.y + cisco.velocidade.y * segundos },
        velocidade: { x: cisco.velocidade.x, y: cisco.velocidade.y + (cisco.peso ?? 0) * segundos }
      }))
      .filter(({ idade, vida }) => idade < vida);
  }

  desenhar(pincel: PincelDaCena): void {
    this.noAr.forEach(({ lugar, cor, tamanho = 2, tracos, balanco = 0, idade, vida }) => {
      const x = lugar.x + Math.sin(idade / PERIODO_DO_BALANCO) * balanco;
      const opacidade = Math.min(1, (1 - idade / vida) / (1 - INICIO_DO_SUMICO));
      if (tracos) {
        pintarTracos(pincel, tracos, { x: x + 1, y: lugar.y + 1 }, { '#': CONTORNO }, { opacidade, escala: tamanho });
        return pintarTracos(pincel, tracos, { x, y: lugar.y }, { '#': cor }, { opacidade, escala: tamanho });
      }
      pincel.pintar(Math.round(x), Math.round(lugar.y), tamanho, tamanho, cor, opacidade);
    });
  }
}
