import type { Ponto } from '../../dominio/deslocamento';
import { subirEDescer } from '../../dominio/suavidade';
import { pintarArco } from './pincel-da-cena';
import type { PincelDaCena } from './pincel-da-cena';

export interface TrajetoDaOnda {
  readonly de: Ponto;
  readonly ate: Ponto;
  readonly cor: string;
  readonly tamanho: number;
  readonly duracao: number;
  aoChegar?(): void;
}

interface OndaNoAr extends TrajetoDaOnda {
  readonly tempo: number;
}

const ARCOS = [{ raio: 1, forca: 1 }, { raio: 0.68, forca: 0.7 }, { raio: 0.36, forca: 0.45 }];
const ABERTURA = 0.72;

export class OndasDeSom {
  private noAr: readonly OndaNoAr[] = [];

  lancar(trajeto: TrajetoDaOnda): void {
    this.noAr = [...this.noAr, { ...trajeto, tempo: 0 }];
  }

  avancar(intervalo: number): void {
    const seguindo = this.noAr.map(onda => ({ ...onda, tempo: onda.tempo + intervalo }));
    this.noAr = seguindo.filter(({ tempo, duracao }) => tempo < duracao);
    seguindo.filter(({ tempo, duracao }) => tempo >= duracao).forEach(onda => onda.aoChegar?.());
  }

  desenhar(pincel: PincelDaCena): void {
    this.noAr.forEach(({ de, ate, cor, tamanho, tempo, duracao }) => pintarOnda(pincel, { de, ate, cor, tamanho, avanco: tempo / duracao }));
  }
}

export function pintarOnda(pincel: PincelDaCena, { de, ate, cor, tamanho, avanco }: Pick<TrajetoDaOnda, 'de' | 'ate' | 'cor' | 'tamanho'> & { readonly avanco: number }): void {
  const direcao = Math.atan2(ate.y - de.y, ate.x - de.x);
  const frente = { x: de.x + (ate.x - de.x) * avanco, y: de.y + (ate.y - de.y) * avanco };
  const centro = { x: frente.x - Math.cos(direcao) * tamanho, y: frente.y - Math.sin(direcao) * tamanho };
  ARCOS.forEach(({ raio, forca }) => pintarArco(pincel, { centro, raio: { x: tamanho * raio, y: tamanho * raio }, direcao, abertura: ABERTURA }, { cor, opacidade: forca * subirEDescer(avanco, 0.2) }));
}
