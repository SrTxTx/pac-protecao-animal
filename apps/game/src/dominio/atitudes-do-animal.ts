import { TOTAL_DAS_VISTAS } from './vistas-do-animal';

export type MarchaDoAnimal = 'andando' | 'trotando' | 'correndo' | 'recuando';
export type PosturaDoAnimal =
  | 'emPe' | 'alegre' | 'olhando' | 'farejando' | 'cuidandoDeSi' | 'espreguicando' | 'convidando' | 'preparando' | 'encolhido' | 'sentado' | 'deitado' | 'espiando';
export type AtitudeDoAnimal = PosturaDoAnimal | MarchaDoAnimal;

interface RoteiroDaAtitude {
  readonly quadros: number;
  readonly variacoes?: number;
  readonly msPorQuadro?: number;
  readonly unidadesPorCiclo?: number;
  readonly sequencia?: readonly number[];
  readonly mae?: AtitudeDoAnimal;
  readonly passagem?: number;
}

export interface AtitudeNaFolha {
  readonly inicio: number;
  readonly quadros: number;
  readonly variacoes: number;
  readonly msPorQuadro: number;
  readonly unidadesPorCiclo: number;
  readonly sequencia: readonly number[];
  readonly mae: AtitudeDoAnimal | undefined;
  readonly passagem: number;
  readonly inicioDaPassagem: number;
}

export const LARGURA_DO_DESENHO = 120;
export const QUADROS_DA_VIRADA = 2;

const ROTEIROS: Readonly<Record<AtitudeDoAnimal, RoteiroDaAtitude>> = {
  emPe: { quadros: 8, variacoes: 2, msPorQuadro: 190 },
  alegre: { quadros: 10, msPorQuadro: 52, mae: 'emPe', passagem: 2 },
  olhando: { quadros: 10, msPorQuadro: 230, mae: 'emPe' },
  farejando: { quadros: 12, msPorQuadro: 95, mae: 'emPe', passagem: 2 },
  cuidandoDeSi: { quadros: 8, msPorQuadro: 62, mae: 'sentado', passagem: 2 },
  espreguicando: { quadros: 5, msPorQuadro: 120, sequencia: [0, 1, 2, 3, 3, 4, 4, 4, 4, 3, 3, 2, 1, 0], mae: 'emPe' },
  convidando: { quadros: 10, msPorQuadro: 58, mae: 'emPe', passagem: 2 },
  preparando: { quadros: 6, msPorQuadro: 60, mae: 'emPe', passagem: 2 },
  encolhido: { quadros: 8, msPorQuadro: 130, mae: 'emPe', passagem: 2 },
  sentado: { quadros: 8, variacoes: 2, msPorQuadro: 200, mae: 'emPe', passagem: 3 },
  deitado: { quadros: 8, variacoes: 2, msPorQuadro: 300, mae: 'sentado', passagem: 3 },
  espiando: { quadros: 6, msPorQuadro: 280, mae: 'deitado', passagem: 1 },
  andando: { quadros: 12, unidadesPorCiclo: 44, mae: 'emPe' },
  trotando: { quadros: 10, unidadesPorCiclo: 72, mae: 'emPe' },
  correndo: { quadros: 10, unidadesPorCiclo: 165, mae: 'emPe' },
  recuando: { quadros: 8, unidadesPorCiclo: 34, mae: 'encolhido' }
};

export const ORDEM_DAS_ATITUDES = Object.keys(ROTEIROS) as readonly AtitudeDoAnimal[];
export const ATITUDES_DO_ANIMAL = distribuirNaFolha();
export const INICIO_DA_VIRADA = ORDEM_DAS_ATITUDES.reduce((total, atitude) => total + contarQuadros(ROTEIROS[atitude]), 0);
export const INICIO_DAS_VISTAS = INICIO_DA_VIRADA + QUADROS_DA_VIRADA;
export const TOTAL_DE_QUADROS_DO_ANIMAL = INICIO_DAS_VISTAS + TOTAL_DAS_VISTAS;

function contarQuadros({ quadros, variacoes = 1, passagem = 0 }: RoteiroDaAtitude): number {
  return quadros * variacoes + passagem;
}

function distribuirNaFolha(): Readonly<Record<AtitudeDoAnimal, AtitudeNaFolha>> {
  let inicio = 0;
  const distribuidas = ORDEM_DAS_ATITUDES.map((atitude): [AtitudeDoAnimal, AtitudeNaFolha] => {
    const naFolha = situar(ROTEIROS[atitude], inicio);
    inicio += contarQuadros(ROTEIROS[atitude]);
    return [atitude, naFolha];
  });
  return Object.fromEntries(distribuidas) as Record<AtitudeDoAnimal, AtitudeNaFolha>;
}

function situar(roteiro: RoteiroDaAtitude, inicio: number): AtitudeNaFolha {
  const { quadros, variacoes = 1, msPorQuadro = 0, unidadesPorCiclo = 0, mae, passagem = 0 } = roteiro;
  const sequencia = roteiro.sequencia ?? Array.from({ length: quadros }, (_, quadro) => quadro);
  return { inicio, quadros, variacoes, msPorQuadro, unidadesPorCiclo, sequencia, mae, passagem, inicioDaPassagem: inicio + quadros * variacoes };
}

export const ehMarcha = (atitude: AtitudeDoAnimal): boolean => ATITUDES_DO_ANIMAL[atitude].unidadesPorCiclo > 0;

export function medirDuracao(atitude: AtitudeDoAnimal, ciclos = 1): number {
  const { msPorQuadro, sequencia } = ATITUDES_DO_ANIMAL[atitude];
  return msPorQuadro * sequencia.length * ciclos;
}

function listarLinhagem(atitude: AtitudeDoAnimal): readonly AtitudeDoAnimal[] {
  const { mae } = ATITUDES_DO_ANIMAL[atitude];
  return mae ? [atitude, ...listarLinhagem(mae)] : [atitude];
}

function listarPassagem(atitude: AtitudeDoAnimal): readonly number[] {
  const { passagem, inicioDaPassagem } = ATITUDES_DO_ANIMAL[atitude];
  return Array.from({ length: passagem }, (_, quadro) => inicioDaPassagem + quadro);
}

export function planejarPassagem(de: AtitudeDoAnimal, para: AtitudeDoAnimal): readonly number[] {
  const [origem, destino] = [listarLinhagem(de), listarLinhagem(para)];
  const saindo = origem.filter(atitude => !destino.includes(atitude)).flatMap(atitude => [...listarPassagem(atitude)].reverse());
  const entrando = destino.filter(atitude => !origem.includes(atitude)).reverse().flatMap(listarPassagem);
  return [...saindo, ...entrando];
}
