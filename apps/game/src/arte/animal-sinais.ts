import type { Animal, ParteDoCorpo, Sinal } from '../conteudo/esquemas';
import type { Ponto } from '../dominio/deslocamento';
import { oscilarSemRepetir } from '../dominio/suavidade';
import type { Movimento } from './animal';
import { interpolarPose, POSES } from './animal-poses';
import type { Expressao, Pose } from './animal-poses';

export interface AparenciaDoSinal {
  readonly pose: Pose;
  readonly expressao: Expressao;
  readonly recuo: number;
  animar(quadro: number): Movimento;
}

const respirar = (quadro: number, ritmo: number): Movimento => {
  const folego = (Math.sin(quadro / ritmo) + 1) / 2;
  return { folego, respiro: folego * 0.7 };
};
const pulsar = (quadro: number, periodo: number, duracao: number): number => Math.max(0, Math.sin(Math.min(1, (quadro % periodo) / duracao) * Math.PI));
const tremer = (quadro: number, forca: number): number => Math.sin(quadro * 4.4) * forca * (0.55 + Math.sin(quadro / 7) * 0.45);
const abanar = (quadro: number, ritmo: number, amplitude: number): Movimento => ({ abano: Math.sin(quadro * ritmo) * amplitude, abanoDaPonta: Math.sin(quadro * ritmo - 1) * amplitude * 1.9 });
const respiroCurto = (quadro: number): Movimento => respirar(quadro, 1.6);
const respiroLento = (quadro: number): Movimento => respirar(quadro, 4);

const { calmo, medo, ameaca } = POSES;
const orelhasColadas = { orelhaPerto: medo.orelhaPerto, orelhaLonge: medo.orelhaLonge };
const meioEncolhido: Pose = { ...interpolarPose(calmo, medo, 0.5), ...orelhasColadas };

const acuado: Pose = { ...interpolarPose(ameaca, medo, 0.72), ...orelhasColadas, cabeca: { x: 85, y: 54 }, angulosDoRabo: medo.angulosDoRabo, comprimentoDaPonta: medo.comprimentoDaPonta, raboEncolhido: 1, pelosEricados: 1 };

export const recuado: Pose = {
  ...interpolarPose(calmo, medo, 0.75),
  ...orelhasColadas,
  quadril: { x: 32, y: 60 },
  dorso: { x: 48, y: 56 },
  peito: { x: 64, y: 57 },
  cabeca: { x: 78, y: 47 },
  inclinacao: 4,
  angulosDoRabo: { x: 134, y: 112 },
  comprimentoDaPonta: 18,
  raboEncolhido: 0.4,
  dianteira: [{ x: 66, y: 61 }, { x: 69, y: 74 }, { x: 76, y: 88 }],
  traseira: [{ x: 33, y: 63 }, { x: 42, y: 75 }, { x: 34, y: 88 }]
};

export const farejando: Pose = {
  ...calmo,
  peito: { x: 66, y: 55 },
  cabeca: { x: 92, y: 62 },
  inclinacao: 26,
  dianteira: [{ x: 68, y: 58 }, { x: 65, y: 72 }, { x: 69, y: 88 }],
  orelhaPerto: { x: -10, y: -12 },
  orelhaLonge: { x: -1, y: -14 },
  angulosDoRabo: { x: 206, y: 236 }
};

const POSES_BEBENDO: Readonly<Record<Animal['especie'], Pose>> = {
  Cão: {
    ...farejando, dorso: { x: 50, y: 52 }, peito: { x: 67, y: 57 }, cabeca: { x: 91, y: 73 }, inclinacao: 46,
    dianteira: [{ x: 69, y: 61 }, { x: 68, y: 74 }, { x: 71, y: 88 }]
  },
  Gato: {
    ...farejando, quadril: { x: 36, y: 60 }, dorso: { x: 50, y: 61 }, peito: { x: 66, y: 68 }, cabeca: { x: 87, y: 74 }, inclinacao: 32, raizDoRabo: { x: 27, y: 60 }, angulosDoRabo: { x: 158, y: 190 },
    dianteira: [{ x: 67, y: 72 }, { x: 62, y: 80 }, { x: 72, y: 88 }], traseira: [{ x: 36, y: 64 }, { x: 45, y: 76 }, { x: 37, y: 88 }]
  }
};
const GOLES = { ciclo: 34, bebendo: 26 };

function lamberAgua(quadro: number): Movimento {
  if (quadro % GOLES.ciclo > GOLES.bebendo) return { cabeca: { x: -1, y: -7 * pulsar(quadro - GOLES.bebendo, GOLES.ciclo, GOLES.ciclo - GOLES.bebendo) }, bocaFechada: quadro % 4 < 2 };
  return { cabeca: { x: 0, y: Math.sin(quadro * 1.9) * 1.1 }, bocaFechada: Math.sin(quadro * 1.9) < 0 };
}

const criarBebendo = (especie: Animal['especie']): AparenciaDoSinal => ({
  pose: POSES_BEBENDO[especie], expressao: 'calmo', recuo: 0,
  animar: quadro => ({ ...respiroLento(quadro), ...abanar(quadro, 0.4, 5), ...lamberAgua(quadro) })
});
export const BEBENDO: Readonly<Record<Animal['especie'], AparenciaDoSinal>> = { Cão: criarBebendo('Cão'), Gato: criarBebendo('Gato') };

export function localizarPartes({ cabeca, orelhaPerto, dorso, raizDoRabo, angulosDoRabo }: Pose): Readonly<Record<ParteDoCorpo, Ponto>> {
  const angulo = (angulosDoRabo.x * Math.PI) / 180;
  return {
    orelhas: { x: cabeca.x + orelhaPerto.x * 0.5, y: cabeca.y + orelhaPerto.y * 0.5 - 4 },
    boca: { x: cabeca.x + 14, y: cabeca.y + 19 },
    rabo: { x: raizDoRabo.x + Math.cos(angulo) * 15, y: raizDoRabo.y + Math.sin(angulo) * 15 },
    corpo: { x: dorso.x, y: dorso.y + 4 }
  };
}

export const APARENCIAS: Readonly<Record<Sinal['id'], AparenciaDoSinal>> = {
  encolhido: { pose: medo, expressao: 'medo', recuo: 0, animar: quadro => ({ ...respiroCurto(quadro), tremor: tremer(quadro, 0.9), cabeca: { x: oscilarSemRepetir(quadro, 9) * 1.2, y: Math.max(0, oscilarSemRepetir(quadro, 14)) * 2 } }) },
  orelhasBaixas: { pose: meioEncolhido, expressao: 'atento', recuo: 0, animar: quadro => ({ ...respiroCurto(quadro), cabeca: { x: 0, y: oscilarSemRepetir(quadro, 11) * 2 } }) },
  recuando: { pose: recuado, expressao: 'medo', recuo: 20, animar: respiroCurto },
  lambendoLabios: { pose: { ...calmo, ...orelhasColadas, angulosDoRabo: { x: 140, y: 112 } }, expressao: 'desconforto', recuo: 0, animar: quadro => ({ ...respiroLento(quadro), ...abanar(quadro, 0.25, 2), bocaFechada: quadro % 12 < 7, cabeca: { x: oscilarSemRepetir(quadro, 13) * -2, y: 0 } }) },
  farejando: { pose: farejando, expressao: 'atento', recuo: 0, animar: quadro => ({ ...respiroLento(quadro), cabeca: { x: oscilarSemRepetir(quadro, 7) * 5, y: pulsar(quadro, 5, 2.6) * 1.8 }, ...abanar(quadro, 0.4, 5) }) },
  relaxado: { pose: calmo, expressao: 'calmo', recuo: 0, animar: quadro => ({ ...respiroLento(quadro), ...abanar(quadro, 0.85, 11), bocaFechada: quadro % 50 > 38, cabeca: { x: oscilarSemRepetir(quadro, 12) * 1.5, y: Math.sin(quadro / 4 - 0.8) * 0.7 } }) },
  rosnando: { pose: ameaca, expressao: 'ameaca', recuo: 0, animar: quadro => ({ ...respirar(quadro, 2.4), tremor: tremer(quadro, 0.6), cabeca: { x: Math.max(0, Math.sin(quadro / 6)) * 3, y: 0 }, abano: Math.sin(quadro * 1.2) * 2 }) },
  acuado: { pose: acuado, expressao: 'ameaca', recuo: 0, animar: quadro => ({ ...respiroCurto(quadro), tremor: tremer(quadro, 1), cabeca: { x: Math.max(0, Math.sin(quadro / 5)) * 4 - 1, y: Math.sin(quadro / 8) } }) }
};
