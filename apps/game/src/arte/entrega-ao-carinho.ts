import type { LugarDoCarinho, MomentoDoCarinho } from '../dominio/carinho';
import type { Ponto } from '../dominio/deslocamento';
import type { CorpoDoAnimal } from './animal-fisico';
import { montarFisico } from './animal-fisico';
import { girar, POSES, somar } from './animal-poses';
import type { Pose } from './animal-poses';

interface Afago {
  readonly apoio: 'cabeca' | 'peito';
  readonly de: Ponto;
  readonly ate: Ponto;
  readonly ciclo: number;
}

export interface ContatoDaMao {
  readonly ponto: Ponto;
  readonly pressao: number;
}

const PARTE_COM_A_MAO_NO_PELO = 0.66;
const ALTURA_DA_VOLTA = 7;
const AFAGOS: Readonly<Record<CorpoDoAnimal['especie'], Readonly<Record<LugarDoCarinho, Afago>>>> = {
  Cão: {
    focinho: { apoio: 'cabeca', de: { x: 26, y: 9 }, ate: { x: 27, y: 10 }, ciclo: 2600 },
    cabeca: { apoio: 'cabeca', de: { x: 6, y: -12 }, ate: { x: -3, y: -10 }, ciclo: 1500 },
    peito: { apoio: 'peito', de: { x: 11, y: -5 }, ate: { x: 9, y: 9 }, ciclo: 1050 },
    costas: { apoio: 'peito', de: { x: 2, y: -9 }, ate: { x: -8, y: 1 }, ciclo: 1700 }
  },
  Gato: {
    focinho: { apoio: 'cabeca', de: { x: 20, y: 9 }, ate: { x: 21, y: 10 }, ciclo: 2600 },
    cabeca: { apoio: 'cabeca', de: { x: 6, y: 9 }, ate: { x: -3, y: 6 }, ciclo: 1400 },
    peito: { apoio: 'peito', de: { x: 6, y: 10 }, ate: { x: 3, y: 17 }, ciclo: 1300 },
    costas: { apoio: 'peito', de: { x: -1, y: -7 }, ate: { x: -16, y: 7 }, ciclo: 1800 }
  }
};

const { sentado } = POSES;
const ORELHAS_RENDIDAS = { orelhaPerto: { x: -13, y: -8 }, orelhaLonge: { x: -3, y: -13 } };
const ORELHAS_COLADAS = { orelhaPerto: { x: -17, y: -4 }, orelhaLonge: { x: -8, y: -9 } };
const mover = (cabeca: Ponto, inclinacao: number, peito: Ponto, orelhas = {}): Pose => ({
  ...sentado, ...orelhas, inclinacao, cabeca: somar(sentado.cabeca, cabeca.x, cabeca.y), peito: somar(sentado.peito, peito.x, peito.y)
});

const CHEIRANDO = mover({ x: 6, y: 4 }, 8, { x: 2, y: 0 });
const ENCOLHENDO = mover({ x: -5, y: 6 }, 8, { x: -3, y: 2 }, ORELHAS_COLADAS);
const PEDINDO_PAUSA = mover({ x: -3, y: 3 }, 10, { x: -2, y: 1 }, ORELHAS_RENDIDAS);
const ENTREGUE: Readonly<Record<LugarDoCarinho, Pose>> = {
  focinho: CHEIRANDO,
  cabeca: mover({ x: 3, y: 2 }, -10, { x: 2, y: 0 }, ORELHAS_RENDIDAS),
  peito: mover({ x: 1, y: -2 }, -20, { x: 3, y: 1 }, ORELHAS_RENDIDAS),
  costas: mover({ x: -3, y: -2 }, -12, { x: 0, y: 3 }, ORELHAS_RENDIDAS)
};

export function posarNoCarinho({ humor, lugar, reacao }: MomentoDoCarinho): Pose {
  if (humor === 'pausa') return PEDINDO_PAUSA;
  if (!lugar) return sentado;
  if (reacao === 'incomoda' || (humor === 'cheirando' && reacao !== 'cheira')) return ENCOLHENDO;
  return ENTREGUE[lugar];
}

export function pousarMao(lugar: LugarDoCarinho, tempo: number, pose: Pose, animal: CorpoDoAnimal): ContatoDaMao {
  const { apoio, de, ate, ciclo } = AFAGOS[animal.especie][lugar];
  const fase = (tempo % ciclo) / ciclo;
  const noPelo = fase < PARTE_COM_A_MAO_NO_PELO;
  const trecho = noPelo ? fase / PARTE_COM_A_MAO_NO_PELO : (fase - PARTE_COM_A_MAO_NO_PELO) / (1 - PARTE_COM_A_MAO_NO_PELO);
  const avanco = noPelo ? suavizar(trecho) : 1 - suavizar(trecho);
  const arco = Math.sin(trecho * Math.PI);
  const deslize = { x: de.x + (ate.x - de.x) * avanco, y: de.y + (ate.y - de.y) * avanco };
  const afastamento = noPelo ? { x: 0, y: 0 } : { x: arco * ALTURA_DA_VOLTA * 0.6, y: -arco * ALTURA_DA_VOLTA };
  const origem = localizarApoio(apoio, pose, animal);
  const noCorpo = apoio === 'cabeca' ? girar(deslize, pose.inclinacao) : deslize;
  return { ponto: somar(origem, noCorpo.x + afastamento.x, noCorpo.y + afastamento.y), pressao: noPelo ? arco : 0 };
}

const suavizar = (avanco: number): number => avanco * avanco * (3 - 2 * avanco);

function localizarApoio(apoio: Afago['apoio'], { cabeca, peito }: Pose, animal: CorpoDoAnimal): Ponto {
  if (apoio === 'peito') return peito;
  const { pescocoCurto } = montarFisico(animal);
  return somar(cabeca, (peito.x - cabeca.x) * pescocoCurto, (peito.y - cabeca.y) * pescocoCurto);
}
