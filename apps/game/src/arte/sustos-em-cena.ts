import type { TipoDeSusto } from '../dominio/esquiva';

export const SUSTOS: Readonly<Record<TipoDeSusto, { cor: string; desenho: readonly string[] }>> = {
  trovao: { cor: '#ffe27a', desenho: ['...###..', '..###...', '.###....', '.#####..', '...###..', '..##....', '.##.....', '.#......'] },
  latido: { cor: '#f0a878', desenho: ['###.....', '..###...', '....##..', '....###.', '....###.', '....##..', '..###...', '###.....'] },
  buzina: { cor: '#f08a7a', desenho: ['......##', '....####', '########', '########', '########', '########', '....####', '......##'] }
};
