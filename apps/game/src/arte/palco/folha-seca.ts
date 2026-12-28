import type { Tracos } from './pincel-da-cena';

export const FOLHA: Tracos = ['....ee...', '..eeffe..', '.effffhe.', 'effhhffe.', '.effffe..', '..eee.e..', '.......e.'];
export const CORES_DA_FOLHA: readonly Readonly<Record<string, string>>[] = [
  { e: '#6b2f1c', f: '#d9762e', h: '#f0a24e' }, { e: '#74501a', f: '#e8a42f', h: '#f8cf6a' }, { e: '#5a2418', f: '#b9502c', h: '#dd7a4a' }
];
