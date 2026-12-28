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
  quadril: 10.6, dorso: 9.6, peito: 12.6, pescoco: 9, pescocoCurto: 0, nuca: 7.2, cabeca: 9.6, focinho: { x: 14, y: 4.2 }, raioDoFocinho: 5.4, pontaDoFocinho: 4,
  traseira: [9.4, 4.4, 2.6], dianteira: [5.6, 3.4, 2.7], rabo: [3.6, 3, 1.6], orelha: 4
};
const GATO: Fisico = {
  quadril: 10, dorso: 8.6, peito: 9.6, pescoco: 7.2, pescocoCurto: 0.32, nuca: 7, cabeca: 11, focinho: { x: 8, y: 4 }, raioDoFocinho: 5, pontaDoFocinho: 3.6,
  traseira: [8.6, 3.6, 2.3], dianteira: [4.4, 2.9, 2.3], rabo: [2.6, 2.4, 2.2], orelha: 5
};
const MAGREZA = { quadril: 8.4, dorso: 6.6, peito: 11.5, pescoco: 8 };
const VOLUME_DO_PELO = { corpo: 2, pescoco: 3.4, rabo: 2 };
const JEITO = { corpo: 0.07, focinho: 0.1, orelha: 0.16, pernas: 0.1 };
const jeitosProprios = new WeakMap<CorpoDoAnimal['visual'], readonly number[]>();
const FILHOTE = { cabeca: 1.16, pescocoCurto: 0.24 };

const ESCALA_DO_CAO: Readonly<Record<Animal['porte'], number>> = { pequeno: 0.74, médio: 1, grande: 1.12 };
const ESCALA_DO_GATO = 0.68;
const ESCALA_DE_FILHOTE: Readonly<Record<Animal['especie'], number>> = { Cão: 0.6, Gato: 0.5 };

export function medirEscala({ especie, porte, visual }: AnimalVisivel): number {
  if (visual.filhote) return ESCALA_DE_FILHOTE[especie];
  return especie === 'Gato' ? ESCALA_DO_GATO : ESCALA_DO_CAO[porte];
}

export function montarFisico({ especie, condicao, visual }: CorpoDoAnimal): Fisico {
  const base = individualizar(especie === 'Gato' ? GATO : CAO, medirJeitoProprio(visual));
  const comPeso = condicao === 'magro' ? { ...base, ...MAGREZA } : base;
  const comPelo = visual.pelagem === 'longa' ? avolumar(comPeso) : comPeso;
  return visual.filhote ? { ...comPelo, cabeca: comPelo.cabeca * FILHOTE.cabeca, nuca: comPelo.nuca * FILHOTE.cabeca, pescocoCurto: FILHOTE.pescocoCurto } : comPelo;
}

function medirJeitoProprio(visual: CorpoDoAnimal['visual']): readonly number[] {
  const medido = jeitosProprios.get(visual) ?? sortearPeloVisual(visual);
  jeitosProprios.set(visual, medido);
  return medido;
}

function sortearPeloVisual({ pelo, marca, mancha, marcas, olhos, orelhas, roupa }: CorpoDoAnimal['visual']): readonly number[] {
  const semente = [pelo, marca, mancha, marcas.join(), olhos, orelhas, roupa].join('|');
  return [7, 31, 131, 1313].map(base => ([...semente].reduce((soma, letra) => (soma * base + letra.charCodeAt(0)) % 9973, 1) % 101) / 50 - 1);
}

function individualizar(fisico: Fisico, [corpo = 0, focinho = 0, orelha = 0, pernas = 0]: readonly number[]): Fisico {
  const engrossar = ([raiz, meio, pata]: Raios): Raios => [raiz, meio * (1 + pernas * JEITO.pernas), pata];
  return {
    ...fisico,
    quadril: fisico.quadril * (1 + corpo * JEITO.corpo), dorso: fisico.dorso * (1 + corpo * JEITO.corpo), pescoco: fisico.pescoco * (1 + corpo * JEITO.corpo),
    raioDoFocinho: fisico.raioDoFocinho * (1 + focinho * JEITO.focinho), orelha: fisico.orelha * (1 + orelha * JEITO.orelha),
    traseira: engrossar(fisico.traseira), dianteira: engrossar(fisico.dianteira)
  };
}

function avolumar(fisico: Fisico): Fisico {
  const { corpo, pescoco, rabo } = VOLUME_DO_PELO;
  return {
    ...fisico,
    quadril: fisico.quadril + corpo, dorso: fisico.dorso + corpo, peito: fisico.peito + corpo, pescoco: fisico.pescoco + pescoco, nuca: fisico.nuca + corpo,
    rabo: [fisico.rabo[0] + rabo, fisico.rabo[1] + rabo * 1.1, fisico.rabo[2] + rabo * 0.5]
  };
}
