import { suavizarTrecho } from './suavidade';

export interface PosicaoDoPe {
  readonly avanco: number;
  readonly elevacao: number;
  readonly giro: number;
}

const VOLTA = Math.PI * 2;
const CALCANHAR = { ate: 0.09, giro: 20 };
const IMPULSO = { duracao: 0.14, giro: -26 };

export function percorrerCiclo(fase: number, apoio: number): PosicaoDoPe {
  const ciclo = (((fase / VOLTA) % 1) + 1) % 1;
  if (ciclo < apoio) return { avanco: 1 - (2 * ciclo) / apoio, elevacao: 0, giro: girarNoApoio(ciclo, apoio) };
  const balanco = (ciclo - apoio) / (1 - apoio);
  return { avanco: suavizarTrecho(balanco) * 2 - 1, elevacao: Math.sin(balanco * Math.PI), giro: IMPULSO.giro * (1 - suavizarTrecho(balanco * 2)) + CALCANHAR.giro * suavizarTrecho(balanco * 2 - 1) };
}

function girarNoApoio(ciclo: number, apoio: number): number {
  if (ciclo < CALCANHAR.ate) return CALCANHAR.giro * (1 - ciclo / CALCANHAR.ate);
  return IMPULSO.giro * suavizarTrecho((ciclo - apoio + IMPULSO.duracao) / IMPULSO.duracao);
}
