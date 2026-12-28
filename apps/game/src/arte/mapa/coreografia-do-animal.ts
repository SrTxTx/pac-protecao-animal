import type { AtitudeDoAnimal } from '../../dominio/atitudes-do-animal';
import type { EspecieNoMapa } from '../../dominio/comportamento-do-animal';
import type { Movimento } from '../animal';
import { interpolarPose } from '../animal-poses';
import type { Expressao, Pose } from '../animal-poses';
import { deslocarGarupa, deslocarPeito, POSES_NO_MAPA } from './poses-do-animal-no-mapa';

export interface QuadroDaCoreografia {
  readonly pose: Pose;
  readonly movimento: Movimento;
  readonly expressao?: Expressao;
  readonly pataNoRosto?: 'traseira' | 'dianteira';
}

interface InstanteDaAtitude {
  readonly pose: Pose;
  readonly fase: number;
  readonly quadro: number;
  readonly variacao: number;
  readonly especie: EspecieNoMapa;
}

type Coreografia = (instante: InstanteDaAtitude) => QuadroDaCoreografia;

const ALONGAMENTO = [0.18, 0.5, 0.82, 1, 1] as const;
const QUADROS_DE_OLHO_FECHADO = [4, 5];
const ENCONTRO_DAS_PATAS = 1.9;

const respirar = (fase: number, folego = 1.5): number => (Math.sin(fase) + 1) * folego * 0.5;
const abanar = (fase: number, amplitude: number): Movimento => ({ abano: Math.sin(fase) * amplitude, abanoDaPonta: Math.sin(fase - 1) * amplitude * 1.7 });
const piscarNaVariacao = ({ quadro, variacao }: InstanteDaAtitude): boolean => variacao > 0 && QUADROS_DE_OLHO_FECHADO.includes(quadro);
const mexerOrelha = ({ quadro, variacao }: InstanteDaAtitude): number => (variacao > 0 && quadro === 2 ? 3.5 : 0);

const descansar: Coreografia = instante => {
  const { pose, fase, especie } = instante;
  const rabo = especie === 'Gato' ? { abano: 0, abanoDaPonta: Math.sin(fase) * 16 } : abanar(fase, 6);
  return { pose, movimento: { ...rabo, respiro: respirar(fase), piscando: piscarNaVariacao(instante), orelha: mexerOrelha(instante), bocaFechada: true } };
};

const sentar: Coreografia = instante => {
  const { pose, fase, variacao, especie } = instante;
  const rabo = especie === 'Gato' ? { abano: 0, abanoDaPonta: Math.max(0, Math.sin(fase)) * -12 } : abanar(fase, 5);
  const cabeca = { x: variacao ? Math.sin(fase) * -2.4 : 0, y: variacao ? Math.sin(fase) * -1.2 : 0 };
  return { pose, movimento: { ...rabo, cabeca, respiro: respirar(fase), piscando: piscarNaVariacao(instante), orelha: mexerOrelha(instante), bocaFechada: true } };
};

const alegrar: Coreografia = ({ pose, fase, quadro, especie }) => {
  if (especie === 'Gato') return { pose, movimento: { abano: Math.sin(fase) * 3, abanoDaPonta: Math.sin(fase - 1) * 14, respiro: respirar(fase), cabeca: { x: Math.sin(fase), y: 0 }, piscando: quadro > 5 } };
  const rebolado = deslocarGarupa(pose, Math.sin(fase * 2) * 1.6, 0);
  return { pose: rebolado, movimento: { ...abanar(fase * 2, 22), respiro: respirar(fase), cabeca: { x: 0, y: Math.sin(fase) * 1.4 } } };
};

const olharEmVolta: Coreografia = ({ pose, fase, quadro, especie }) => {
  const giro = Math.sin(fase);
  const cabeca = { x: giro > 0 ? giro * -6 : giro * -3, y: giro * -3 };
  const rabo = especie === 'Gato' ? { abano: 0, abanoDaPonta: giro * 18 } : abanar(fase, 4);
  return { pose: { ...pose, inclinacao: giro * -13 }, expressao: 'atento', movimento: { ...rabo, cabeca, respiro: respirar(fase * 2), piscando: quadro === 5 } };
};

const farejar: Coreografia = ({ pose, fase, especie }) => {
  const cabeca = { x: Math.sin(fase) * 5, y: Math.abs(Math.sin(fase * 3)) * -2.4 };
  const rabo = especie === 'Gato' ? { abano: 0, abanoDaPonta: Math.sin(fase) * 10 } : abanar(fase * 2, 8);
  return { pose, expressao: 'atento', movimento: { ...rabo, cabeca, respiro: respirar(fase * 2, 0.8) } };
};

const cuidarDeSi: Coreografia = ({ pose, fase, especie }) => {
  if (especie === 'Gato') return { pose, pataNoRosto: 'dianteira', movimento: { respiro: 0, cabeca: { x: Math.sin(fase) * 1.4, y: Math.cos(fase) * 3.4 }, piscando: true, bocaFechada: Math.sin(fase) > 0 } };
  const sacudida = Math.sin(fase * 2);
  return { pose, pataNoRosto: 'traseira', movimento: { ...abanar(fase, 4), cabeca: { x: sacudida * 0.9, y: sacudida * -1.4 }, piscando: true, bocaFechada: true } };
};

const espreguicar: Coreografia = ({ pose, quadro, especie }) => {
  const avanco = ALONGAMENTO[quadro] ?? 1;
  const bocejando = quadro === ALONGAMENTO.length - 1;
  return { pose: interpolarPose(POSES_NO_MAPA[especie].emPe, pose, avanco), movimento: { abano: bocejando ? 5 : 0, respiro: bocejando ? 0.8 : 0, piscando: avanco > 0.6, bocaFechada: !bocejando } };
};

const convidar: Coreografia = ({ pose, fase, quadro, especie }) => {
  if (especie === 'Gato') return { pose, movimento: { abano: Math.sin(fase) * 4, abanoDaPonta: Math.sin(fase - 1) * 12, cabeca: { x: Math.sin(fase) * 3.6, y: Math.cos(fase) * 2 }, respiro: 0, piscando: quadro > 1 && quadro < 8 } };
  return { pose: deslocarGarupa(pose, Math.sin(fase * 2) * 1.8, 0), movimento: { ...abanar(fase * 2, 20), cabeca: { x: 0, y: Math.sin(fase) * -2.4 }, respiro: respirar(fase, 1) } };
};

const preparar: Coreografia = ({ pose, fase, especie }) => ({
  pose: deslocarGarupa(pose, Math.sin(fase) * 1.8, Math.cos(fase * 2) * 0.8),
  expressao: 'atento',
  movimento: especie === 'Gato' ? { abano: 0, abanoDaPonta: Math.sin(fase) * 26 } : abanar(fase, 14)
});

const encolher: Coreografia = ({ pose, fase, quadro }) => ({
  pose, expressao: 'medo',
  movimento: { respiro: respirar(fase * 2, 1.2), tremor: quadro % 2 ? 0.5 : -0.5, cabeca: { x: Math.sin(fase) * -1.4, y: Math.max(0, Math.sin(fase)) * 1.6 }, piscando: quadro === 6 }
});

const dormir: Coreografia = ({ pose, fase, quadro, variacao }) => ({
  pose, movimento: { respiro: respirar(fase, 2.6), cabeca: { x: 0, y: respirar(fase, 1.8) }, piscando: true, bocaFechada: true, orelha: variacao && (quadro === 2 || quadro === 4) ? 4 : 0, abanoDaPonta: variacao && quadro > 4 ? -7 : 0 }
});

const espiar: Coreografia = ({ pose, fase, quadro, especie }) => ({
  pose, movimento: { respiro: respirar(fase, 1.6), abano: 0, abanoDaPonta: Math.sin(fase) * (especie === 'Gato' ? -8 : 6), piscando: quadro === 4, bocaFechada: true, cabeca: { x: Math.sin(fase) * 0.8, y: 0 } }
});

const andar: Coreografia = ({ pose, fase, especie }) => {
  const passada = especie === 'Gato' ? 10 : 11;
  const ondulante = deslocarPeito(deslocarGarupa(pose, 0, Math.sin(fase * 2) * 0.9), 0, Math.sin(fase * 2 + 1.6) * 0.9);
  return { pose: ondulante, movimento: { corrida: fase, passada, ...abanar(fase, especie === 'Gato' ? 3 : 6), cabeca: { x: Math.sin(fase * 2) * 0.8, y: Math.cos(fase * 2) * 1.1 }, bocaFechada: true } };
};

const trotar: Coreografia = ({ pose, fase, especie }) => {
  const impulso = Math.abs(Math.sin(fase)) * -2.2;
  const suspenso = deslocarPeito(deslocarGarupa({ ...pose, dorso: { x: pose.dorso.x, y: pose.dorso.y + impulso } }, 0, impulso), 0, impulso);
  return { pose: suspenso, movimento: { corrida: fase, passada: 14, ...abanar(fase * 2, especie === 'Gato' ? 3 : 7), cabeca: { x: 0, y: Math.sin(fase * 2) * 1.2 } } };
};

const correr: Coreografia = ({ pose, fase }) => {
  const juncao = Math.cos(fase - ENCONTRO_DAS_PATAS);
  const garupa = deslocarGarupa(pose, juncao * 3.4, Math.sin(fase - ENCONTRO_DAS_PATAS) * 3.4);
  const corpo = deslocarPeito(garupa, juncao * -2.6, Math.sin(fase - ENCONTRO_DAS_PATAS) * -3);
  const dorso = { x: pose.dorso.x, y: pose.dorso.y - juncao * 3 };
  return { pose: { ...corpo, dorso }, movimento: { corrida: fase, passada: 18, galope: true, abano: juncao * 9, abanoDaPonta: Math.sin(fase) * 16, orelha: juncao * 3, cabeca: { x: 0, y: Math.sin(fase - ENCONTRO_DAS_PATAS) * 1.6 } } };
};

const recuar: Coreografia = ({ pose, fase }) => ({ pose, expressao: 'medo', movimento: { corrida: fase, passada: 8, cabeca: { x: 0, y: Math.sin(fase * 2) * 0.8 } } });

const COREOGRAFIAS: Readonly<Record<AtitudeDoAnimal, Coreografia>> = {
  emPe: descansar, alegre: alegrar, olhando: olharEmVolta, farejando: farejar, cuidandoDeSi: cuidarDeSi, espreguicando: espreguicar, convidando: convidar, preparando: preparar, encolhido: encolher,
  sentado: sentar, deitado: dormir, espiando: espiar, andando: andar, trotando: trotar, correndo: correr, recuando: recuar
};

export function coreografar(atitude: AtitudeDoAnimal, especie: EspecieNoMapa, quadro: number, quadros: number, variacao: number): QuadroDaCoreografia {
  return COREOGRAFIAS[atitude]({ pose: POSES_NO_MAPA[especie][atitude], fase: (quadro / quadros) * Math.PI * 2, quadro, variacao, especie });
}
