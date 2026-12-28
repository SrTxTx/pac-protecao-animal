import { distanciaEntre } from './deslocamento';
import type { Ponto } from './deslocamento';

const NOVA_TENTATIVA = { espera: 900, visitanteAndou: 24 };

export class CaminhoBarrado {
  private barrado: { readonly visitante: Ponto; readonly tempo: number } | undefined;

  registrar(visitante: Ponto, tempo: number): void {
    this.barrado = { visitante, tempo };
  }

  permiteTentar(visitante: Ponto, tempo: number): boolean {
    if (!this.barrado) return true;
    const esperou = tempo - this.barrado.tempo > NOVA_TENTATIVA.espera;
    return esperou && distanciaEntre(visitante, this.barrado.visitante) > NOVA_TENTATIVA.visitanteAndou;
  }
}
