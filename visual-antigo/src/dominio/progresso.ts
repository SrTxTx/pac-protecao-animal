import type { Ponto } from './deslocamento';

export type EstadoDaFicha = 'desconhecida' | 'descoberta' | 'completa';

export class Progresso {
  posicaoNoMapa: Ponto | null = null;
  apresentacaoVista = false;
  private readonly patinhas = new Map<string, number>();
  private readonly fichas = new Map<string, EstadoDaFicha>();

  estadoDaFicha(casoId: string): EstadoDaFicha {
    return this.fichas.get(casoId) ?? 'desconhecida';
  }

  descobrir(casoId: string): void {
    if (this.estadoDaFicha(casoId) === 'desconhecida') this.fichas.set(casoId, 'descoberta');
  }

  completar(casoId: string): void {
    this.fichas.set(casoId, 'completa');
  }

  registrarPatinhas(casoId: string, quantidade: number): void {
    this.patinhas.set(casoId, Math.max(quantidade, this.patinhas.get(casoId) ?? 0));
  }

  contarPatinhas(): number {
    return [...this.patinhas.values()].reduce((total, quantidade) => total + quantidade, 0);
  }

  contarCompletas(): number {
    return [...this.fichas.values()].filter(estado => estado === 'completa').length;
  }

  contarDescobertas(): number {
    return this.fichas.size;
  }
}
