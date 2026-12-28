import type { AtitudeDoAnimal } from './atitudes-do-animal';
import type { Ponto } from './deslocamento';

export type VistaDesenhada = 'frente' | 'costas';
export type VistaDoAnimal = 'lado' | VistaDesenhada;
export type PassoDaVista = 'parado' | 'andando' | 'correndo';

const PASSOS: readonly PassoDaVista[] = ['parado', 'andando', 'correndo'];
const FOLGA_PARA_VIRAR = { saindoDoLado: 1.3, voltandoAoLado: 0.85 };

export const VISTAS_DESENHADAS: readonly VistaDesenhada[] = ['frente', 'costas'];
export const QUADROS_DA_VISTA: Readonly<Record<PassoDaVista, number>> = { parado: 4, andando: 8, correndo: 8 };
export const QUADROS_POR_VISTA = PASSOS.reduce((total, passo) => total + QUADROS_DA_VISTA[passo], 0);
export const TOTAL_DAS_VISTAS = QUADROS_POR_VISTA * VISTAS_DESENHADAS.length;

const ATITUDES_COM_VISTA: Readonly<Partial<Record<AtitudeDoAnimal, PassoDaVista>>> = {
  emPe: 'parado', alegre: 'parado', olhando: 'parado', andando: 'andando', trotando: 'andando', recuando: 'andando', correndo: 'correndo'
};

export const temVista = (atitude: AtitudeDoAnimal): boolean => atitude in ATITUDES_COM_VISTA;

export function localizarQuadroDaVista(vista: VistaDesenhada, passo: PassoDaVista, quadro: number): number {
  const anteriores = PASSOS.slice(0, PASSOS.indexOf(passo)).reduce((total, anterior) => total + QUADROS_DA_VISTA[anterior], 0);
  return VISTAS_DESENHADAS.indexOf(vista) * QUADROS_POR_VISTA + anteriores + quadro;
}

export function escolherQuadroDaVista(vista: VistaDesenhada, atitude: AtitudeDoAnimal, fracaoDoCiclo: number): number {
  const passo = ATITUDES_COM_VISTA[atitude] ?? 'parado';
  const quadros = QUADROS_DA_VISTA[passo];
  return localizarQuadroDaVista(vista, passo, Math.floor(fracaoDoCiclo * quadros) % quadros);
}

export function escolherVista({ x, y }: Ponto, atual: VistaDoAnimal): VistaDoAnimal {
  const folga = atual === 'lado' ? FOLGA_PARA_VIRAR.saindoDoLado : FOLGA_PARA_VIRAR.voltandoAoLado;
  if (Math.abs(y) < Math.abs(x) * folga) return 'lado';
  return y > 0 ? 'frente' : 'costas';
}
