import type { CenaDoDesafio } from './acontecimentos-da-cena';
import type { MarcosDaCena, PincelDaCena } from './pincel-da-cena';

export interface ElementoDaCena {
  avancar(intervalo: number, cena: CenaDoDesafio | undefined, marcos: MarcosDaCena): void;
  desenhar(pincel: PincelDaCena, marcos: MarcosDaCena): void;
}
