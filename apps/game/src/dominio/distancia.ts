export type ZonaDeDistancia = 'contato' | 'perto' | 'boa' | 'longe';

export interface LimitesDeDistancia {
  readonly contato: number;
  readonly perto: number;
  readonly longe: number;
}

export function classificarDistancia({ contato, perto, longe }: LimitesDeDistancia, distancia: number): ZonaDeDistancia {
  if (distancia <= contato) return 'contato';
  if (distancia <= perto) return 'perto';
  return distancia <= longe ? 'boa' : 'longe';
}

export const acaoAoFalar = (zona: ZonaDeDistancia): string => (zona === 'longe' ? 'gritar' : 'falarBaixo');

export function acaoAoSeAproximar(zonaOndeComecouAAndar: ZonaDeDistancia, zona: ZonaDeDistancia): string | undefined {
  if (zona === 'contato') return 'tentarPegar';
  if (zona !== 'perto') return undefined;
  return zonaOndeComecouAAndar === 'longe' ? 'aproximarRapido' : 'aproximarDevagar';
}
