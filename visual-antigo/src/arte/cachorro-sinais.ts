import type { ParteDoCorpo, Sinal } from '../conteudo/esquemas';
import type { Ponto } from '../dominio/deslocamento';
import type { Movimento } from './cachorro';
import { interpolarPose, POSES } from './cachorro-poses';
import type { Expressao, Pose } from './cachorro-poses';

export interface AparenciaDoSinal {
  readonly pose: Pose;
  readonly expressao: Expressao;
  readonly recuo: number;
  animar(quadro: number): Movimento;
}

const respirar = (quadro: number, ritmo: number): number => Math.round((Math.sin(quadro / ritmo) + 1) / 2);
const piscar = (quadro: number): boolean => quadro % 38 < 2;
const respiroCurto = (quadro: number): Movimento => ({ respiro: respirar(quadro, 1.6), piscando: piscar(quadro) });
const respiroLento = (quadro: number): Movimento => ({ respiro: respirar(quadro, 4), piscando: piscar(quadro) });

const { calmo, medo, ameaca } = POSES;
const orelhasColadas = { orelhaPerto: medo.orelhaPerto, orelhaLonge: medo.orelhaLonge };
const meioEncolhido: Pose = { ...interpolarPose(calmo, medo, 0.5), ...orelhasColadas };

const recuado: Pose = {
  ...interpolarPose(calmo, medo, 0.75),
  ...orelhasColadas,
  quadril: { x: 31, y: 64 },
  cabeca: { x: 80, y: 50 },
  dianteira: [{ x: 67, y: 62 }, { x: 74, y: 75 }, { x: 84, y: 88 }]
};

const farejando: Pose = {
  ...calmo,
  peito: { x: 67, y: 53 },
  cabeca: { x: 90, y: 66 },
  orelhaPerto: { x: -10, y: -11 },
  orelhaLonge: { x: -1, y: -14 },
  angulosDoRabo: { x: 206, y: 236 }
};

export function localizarPartes({ cabeca, orelhaPerto, dorso, raizDoRabo, angulosDoRabo }: Pose): Readonly<Record<ParteDoCorpo, Ponto>> {
  const angulo = (angulosDoRabo.x * Math.PI) / 180;
  return {
    orelhas: { x: cabeca.x + orelhaPerto.x * 0.5, y: cabeca.y + orelhaPerto.y * 0.5 - 4 },
    boca: { x: cabeca.x + 14, y: cabeca.y + 6 },
    rabo: { x: raizDoRabo.x + Math.cos(angulo) * 15, y: raizDoRabo.y + Math.sin(angulo) * 15 },
    corpo: { x: dorso.x, y: dorso.y + 4 }
  };
}

export const APARENCIAS: Readonly<Record<Sinal['id'], AparenciaDoSinal>> = {
  encolhido: { pose: medo, expressao: 'medo', recuo: 0, animar: quadro => ({ ...respiroCurto(quadro), tremor: quadro % 2 }) },
  orelhasBaixas: { pose: meioEncolhido, expressao: 'atento', recuo: 0, animar: respiroCurto },
  recuando: { pose: recuado, expressao: 'medo', recuo: 16, animar: respiroCurto },
  lambendoLabios: { pose: { ...calmo, ...orelhasColadas, angulosDoRabo: { x: 140, y: 112 } }, expressao: 'desconforto', recuo: 0, animar: respiroLento },
  farejando: { pose: farejando, expressao: 'atento', recuo: 0, animar: quadro => ({ ...respiroLento(quadro), respiro: quadro % 4 < 2 ? 1 : 0 }) },
  relaxado: { pose: calmo, expressao: 'calmo', recuo: 0, animar: quadro => ({ ...respiroLento(quadro), abano: Math.sin(quadro * 0.9) * 9 }) },
  rosnando: { pose: ameaca, expressao: 'ameaca', recuo: 0, animar: quadro => ({ tremor: quadro % 4 === 0 ? 1 : 0 }) }
};
