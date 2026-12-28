import type { Animal } from '../conteudo/esquemas';
import type { Ponto } from '../dominio/deslocamento';

export type CorpoDoAnimal = Pick<Animal, 'especie' | 'condicao' | 'visual'>;
export type AnimalVisivel = CorpoDoAnimal & Pick<Animal, 'porte'>;
export type Raios = readonly [number, number, number];

export interface Fisico {
  readonly quadril: number;
  readonly dorso: number;
  readonly peito: number;
  readonly pescoco: number;
  readonly pescocoCurto: number;
  readonly nuca: number;
  readonly cabeca: number;
  readonly focinho: Ponto;
  readonly raioDoFocinho: number;
  readonly pontaDoFocinho: number;
  readonly traseira: Raios;
  readonly dianteira: Raios;
  readonly rabo: Raios;
  readonly orelha: number;
}

const CAO: Fisico = {
  quadril: 11, dorso: 11.5, peito: 13, pescoco: 10.5, pescocoCurto: 0, nuca: 8, cabeca: 10, focinho: { x: 14, y: 4 }, raioDoFocinho: 6.5, pontaDoFocinho: 4.6,
  traseira: [9, 4.6, 2.8], dianteira: [6, 3.6, 2.8], rabo: [4, 3.6, 2.2], orelha: 4
};
const GATO: Fisico = {
  quadril: 10.4, dorso: 9, peito: 9.8, pescoco: 7.4, pescocoCurto: 0.2, nuca: 7, cabeca: 10.6, focinho: { x: 8.5, y: 4 }, raioDoFocinho: 5.4, pontaDoFocinho: 3.8,
  traseira: [8, 3.8, 2.5], dianteira: [4.8, 3.2, 2.5], rabo: [3, 2.8, 2.4], orelha: 4.6
};
const MAGREZA = { quadril: 8.4, dorso: 6.6, peito: 11.5, pescoco: 8 };
const VOLUME_DO_PELO = { corpo: 2, pescoco: 3.4, rabo: 2 };
const FILHOTE = { cabeca: 1.16, pescocoCurto: 0.24 };

const ESCALA_DO_CAO: Readonly<Record<Animal['porte'], number>> = { pequeno: 0.74, médio: 1, grande: 1.12 };
const ESCALA_DO_GATO = 0.68;
const ESCALA_DE_FILHOTE: Readonly<Record<Animal['especie'], number>> = { Cão: 0.6, Gato: 0.5 };

export function medirEscala({ especie, porte, visual }: AnimalVisivel): number {
  if (visual.filhote) return ESCALA_DE_FILHOTE[especie];
  return especie === 'Gato' ? ESCALA_DO_GATO : ESCALA_DO_CAO[porte];
}

export function montarFisico({ especie, condicao, visual }: CorpoDoAnimal): Fisico {
  const base = especie === 'Gato' ? GATO : CAO;
  const comPeso = condicao === 'magro' ? { ...base, ...MAGREZA } : base;
  const comPelo = visual.pelagem === 'longa' ? avolumar(comPeso) : comPeso;
  return visual.filhote ? { ...comPelo, cabeca: comPelo.cabeca * FILHOTE.cabeca, nuca: comPelo.nuca * FILHOTE.cabeca, pescocoCurto: FILHOTE.pescocoCurto } : comPelo;
}

function avolumar(fisico: Fisico): Fisico {
  const { corpo, pescoco, rabo } = VOLUME_DO_PELO;
  return {
    ...fisico,
    quadril: fisico.quadril + corpo, dorso: fisico.dorso + corpo, peito: fisico.peito + corpo, pescoco: fisico.pescoco + pescoco, nuca: fisico.nuca + corpo,
    rabo: [fisico.rabo[0] + rabo, fisico.rabo[1] + rabo * 1.6, fisico.rabo[2] + rabo]
  };
}
