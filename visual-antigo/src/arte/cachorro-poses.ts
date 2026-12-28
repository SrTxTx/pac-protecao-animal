import type { Ponto } from '../dominio/deslocamento';

type Trio = readonly [Ponto, Ponto, Ponto];

export interface Pose {
  readonly quadril: Ponto;
  readonly dorso: Ponto;
  readonly peito: Ponto;
  readonly cabeca: Ponto;
  readonly raizDoRabo: Ponto;
  readonly angulosDoRabo: Ponto;
  readonly comprimentoDaPonta: number;
  readonly orelhaPerto: Ponto;
  readonly orelhaLonge: Ponto;
  readonly dianteira: Trio;
  readonly traseira: Trio;
  readonly raboEncolhido: number;
  readonly pelosEricados: number;
}

export type Expressao = 'calmo' | 'atento' | 'desconforto' | 'medo' | 'ameaca';

const p = (x: number, y: number): Ponto => ({ x, y });

export const POSES: Readonly<Record<'calmo' | 'medo' | 'ameaca', Pose>> = {
  calmo: {
    quadril: p(36, 52), dorso: p(50, 50), peito: p(66, 50), cabeca: p(84, 28),
    raizDoRabo: p(28, 47), angulosDoRabo: p(218, 256), comprimentoDaPonta: 15,
    orelhaPerto: p(-8, -14), orelhaLonge: p(3, -15),
    dianteira: [p(68, 54), p(67, 70), p(67, 88)], traseira: [p(37, 56), p(41, 69), p(35, 88)],
    raboEncolhido: 0, pelosEricados: 0
  },
  medo: {
    quadril: p(36, 62), dorso: p(50, 55), peito: p(66, 63), cabeca: p(87, 60),
    raizDoRabo: p(27, 60), angulosDoRabo: p(82, 8), comprimentoDaPonta: 26,
    orelhaPerto: p(-18, -3), orelhaLonge: p(-9, -9),
    dianteira: [p(68, 67), p(66, 79), p(74, 88)], traseira: [p(36, 65), p(42, 76), p(34, 88)],
    raboEncolhido: 1, pelosEricados: 0
  },
  ameaca: {
    quadril: p(34, 51), dorso: p(50, 48), peito: p(68, 49), cabeca: p(90, 40),
    raizDoRabo: p(26, 45), angulosDoRabo: p(238, 268), comprimentoDaPonta: 15,
    orelhaPerto: p(-3, -16), orelhaLonge: p(7, -15),
    dianteira: [p(71, 54), p(73, 70), p(76, 88)], traseira: [p(34, 55), p(36, 69), p(27, 88)],
    raboEncolhido: 0, pelosEricados: 1
  }
};

const misturar = (de: number, ate: number, avanco: number): number => de + (ate - de) * avanco;

export function interpolarPose(de: Pose, ate: Pose, avanco: number): Pose {
  const numero = (a: number, b: number): number => misturar(a, b, avanco);
  const ponto = (a: Ponto, b: Ponto): Ponto => p(numero(a.x, b.x), numero(a.y, b.y));
  const trio = (a: Trio, b: Trio): Trio => [ponto(a[0], b[0]), ponto(a[1], b[1]), ponto(a[2], b[2])];
  return {
    quadril: ponto(de.quadril, ate.quadril), dorso: ponto(de.dorso, ate.dorso),
    peito: ponto(de.peito, ate.peito), cabeca: ponto(de.cabeca, ate.cabeca),
    raizDoRabo: ponto(de.raizDoRabo, ate.raizDoRabo), angulosDoRabo: ponto(de.angulosDoRabo, ate.angulosDoRabo),
    comprimentoDaPonta: numero(de.comprimentoDaPonta, ate.comprimentoDaPonta),
    orelhaPerto: ponto(de.orelhaPerto, ate.orelhaPerto), orelhaLonge: ponto(de.orelhaLonge, ate.orelhaLonge),
    dianteira: trio(de.dianteira, ate.dianteira), traseira: trio(de.traseira, ate.traseira),
    raboEncolhido: numero(de.raboEncolhido, ate.raboEncolhido), pelosEricados: numero(de.pelosEricados, ate.pelosEricados)
  };
}
