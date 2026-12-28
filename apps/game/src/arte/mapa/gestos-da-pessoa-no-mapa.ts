import { percorrerCiclo } from '../../dominio/ciclo-do-passo';
import type { Ponto } from '../../dominio/deslocamento';
import type { GestoNoMapa } from '../../dominio/gestos-da-pessoa';
import { PASSOS_DO_CICLO } from '../../dominio/passo-da-pessoa';
import { dobrarJoelho } from '../membros-da-pessoa';
import { buscarPose, PONTA_DO_ACENO } from '../pessoa-poses';
import type { PoseDaPessoa } from '../pessoa-poses';
import { posarCorrendo } from './corrida-da-pessoa';

export interface InstanteDaPessoa {
  readonly fase: number;
  readonly amplitude: number;
  readonly folego: number;
  readonly piscando: boolean;
  readonly gesto?: GestoNoMapa;
  readonly correndo?: boolean;
}

export interface BracoDeFrente {
  readonly cotovelo: Ponto;
  readonly mao: Ponto;
}

export interface PernaDeFrente {
  readonly joelho: Ponto;
  readonly pe: Ponto;
}

export const MEIO_DE_FRENTE = 28;
export const RESPIROS = 4;
const MEIOS_PASSOS = 2;
const GESTOS: readonly GestoNoMapa[] = ['maoErguidaDentro', 'maoErguidaFora', 'olhandoParaUmLado', 'olhandoParaOutro', 'maosNaCintura'];
const TEMPO_DO_ACENO = { maoErguidaDentro: PONTA_DO_ACENO.dentro, maoErguidaFora: PONTA_DO_ACENO.fora } as const;
const CAMINHADA = { passada: 10, apoio: 0.5, elevacao: 5, calcanhar: 0.14 };
const BALANCO_DO_BRACO = 6.6;
const SOLA_DE_FRENTE = 66.3;
const FECHAMENTO_DAS_PERNAS = 0.7;
const ANDANDO_DE_FRENTE = { apoio: 0.5, passada: 2.2, elevacao: 6.4 };
const CORRENDO_DE_FRENTE = { apoio: 0.34, passada: 2.1, elevacao: 11 };

export const QUADRO_DA_PESSOA = { passo: 0, meioPasso: PASSOS_DO_CICLO, parado: PASSOS_DO_CICLO + MEIOS_PASSOS, piscando: PASSOS_DO_CICLO + MEIOS_PASSOS + RESPIROS, gesto: PASSOS_DO_CICLO + MEIOS_PASSOS + RESPIROS + 1 } as const;
const INICIO_DA_CORRIDA = QUADRO_DA_PESSOA.gesto + GESTOS.length;
export const QUADROS_POR_DIRECAO = INICIO_DA_CORRIDA + PASSOS_DO_CICLO;

export const quadroDaCorrida = (passo: number): number => INICIO_DA_CORRIDA + passo;
export const quadroDoGesto = (gesto: GestoNoMapa): number => QUADRO_DA_PESSOA.gesto + GESTOS.indexOf(gesto);

const p = (x: number, y: number): Ponto => ({ x, y });

export function lerInstante(quadro: number): InstanteDaPessoa {
  if (quadro < QUADRO_DA_PESSOA.meioPasso) return { fase: (quadro / PASSOS_DO_CICLO) * Math.PI * 2, amplitude: 1, folego: 0, piscando: false };
  if (quadro >= INICIO_DA_CORRIDA) return { fase: ((quadro - INICIO_DA_CORRIDA) / PASSOS_DO_CICLO) * Math.PI * 2, amplitude: 1, folego: 0, piscando: false, correndo: true };
  if (quadro < QUADRO_DA_PESSOA.parado) return { fase: (quadro - QUADRO_DA_PESSOA.meioPasso + 0.5) * Math.PI, amplitude: 0.42, folego: 0, piscando: false };
  const respiro = quadro < QUADRO_DA_PESSOA.piscando ? (quadro - QUADRO_DA_PESSOA.parado) / RESPIROS : 0;
  const parada = { fase: 0, amplitude: 0, folego: Math.sin(respiro * Math.PI * 2) * 0.9, piscando: quadro === QUADRO_DA_PESSOA.piscando };
  const gesto = GESTOS[quadro - QUADRO_DA_PESSOA.gesto];
  return gesto ? { ...parada, gesto } : parada;
}

export function posarDePerfil(instante: InstanteDaPessoa): PoseDaPessoa {
  const { fase, amplitude, folego, gesto, correndo } = instante;
  if (correndo) return posarCorrendo(fase);
  if (amplitude > 0) return darPasso(fase, amplitude);
  if (gesto === 'maoErguidaDentro' || gesto === 'maoErguidaFora') return buscarPose('acenando', TEMPO_DO_ACENO[gesto], 0);
  const parado = buscarPose('parado', folego * 970, 0);
  if (gesto === 'maosNaCintura') return { ...parado, cotovelo: p(39.5, 32.5), mao: p(32, 38.5) };
  const { x, y } = parado.cabeca;
  if (gesto === 'olhandoParaUmLado') return { ...parado, cabeca: p(x + 0.8, y - 1) };
  return gesto === 'olhandoParaOutro' ? { ...parado, cabeca: p(x - 1.4, y + 1.4) } : parado;
}

function darPasso(fase: number, amplitude: number): PoseDaPessoa {
  const altura = -Math.cos(fase * 2) * 0.8 * amplitude;
  const quadril = p(32.8, 40 - altura);
  const [joelhoLonge, peLonge, giroLonge] = moverPerna(fase + Math.PI, amplitude, quadril);
  const [joelhoPerto, pePerto, giroPerto] = moverPerna(fase, amplitude, quadril);
  const balanco = Math.cos(fase) * BALANCO_DO_BRACO * amplitude;
  const maoErguida = Math.abs(balanco) * 0.4;
  return {
    cabeca: p(30 - amplitude * 0.4, 11.8 - altura), ombro: p(31.8, 24.2 - altura), quadril,
    joelhos: [joelhoLonge, joelhoPerto], pes: [peLonge, pePerto], girosDosPes: [giroLonge, giroPerto],
    cotovelo: p(33.4 + balanco * 0.6, 32.4 - altura), cotoveloLonge: p(31.4 - balanco * 0.6, 32.4 - altura), mao: p(30 + balanco, 39.6 - altura - maoErguida), maoLonge: p(30 - balanco, 39.6 - altura - maoErguida)
  };
}

function moverPerna(fase: number, amplitude: number, quadril: Ponto): readonly [joelho: Ponto, pe: Ponto, giro: number] {
  const { passada, apoio, elevacao: erguer, calcanhar } = CAMINHADA;
  const { avanco, elevacao, giro } = percorrerCiclo(fase, apoio);
  const pe = p(33.4 - avanco * passada * amplitude, 67.5 - (elevacao * erguer + Math.max(0, -giro) * calcanhar) * amplitude);
  return [dobrarJoelho(quadril, pe), pe, giro * amplitude];
}

export function moverPernaDeFrente(lado: number, { fase, amplitude, correndo }: InstanteDaPessoa, deCostas: boolean): PernaDeFrente {
  const ritmo = correndo ? CORRENDO_DE_FRENTE : ANDANDO_DE_FRENTE;
  const { avanco, elevacao } = percorrerCiclo(lado > 0 ? fase + Math.PI : fase, ritmo.apoio);
  const [passo, subida] = [avanco * amplitude * (deCostas ? -1 : 1), elevacao * amplitude];
  const pe = p(MEIO_DE_FRENTE + lado * (3.9 - (1 - elevacao) * amplitude * FECHAMENTO_DAS_PERNAS), SOLA_DE_FRENTE + passo * ritmo.passada - subida * ritmo.elevacao);
  return { joelho: p(MEIO_DE_FRENTE + lado * (3.9 + subida * 0.8), 53 + passo * 0.8 - subida * 3.4), pe };
}

export function moverBracoDeFrente(meio: number, lado: number, altura: number, balanco: number, { gesto, correndo }: Pick<InstanteDaPessoa, 'gesto' | 'correndo'>): BracoDeFrente {
  if (correndo) return { cotovelo: p(meio + lado * 11.4, 32.4 - altura - balanco * 1.6), mao: p(meio + lado * (8.4 - Math.max(0, balanco) * 3.4), 34 - altura - balanco * 4.6) };
  if (gesto === 'maosNaCintura') return { cotovelo: p(meio + lado * 13, 32 - altura), mao: p(meio + lado * 8, 38.5 - altura) };
  if (lado > 0 && gesto === 'maoErguidaDentro') return { cotovelo: p(meio + 13, 25 - altura), mao: p(meio + 11.5, 14.5 - altura) };
  if (lado > 0 && gesto === 'maoErguidaFora') return { cotovelo: p(meio + 13.5, 25 - altura), mao: p(meio + 18, 15 - altura) };
  const paraDentro = Math.max(0, balanco) * 3.4;
  return { cotovelo: p(meio + lado * (9.8 + Math.abs(balanco) * 0.6), 33 - altura - balanco * 2), mao: p(meio + lado * (9 - paraDentro), 41 - altura - balanco * 6) };
}

export function desviarOlhar(gesto: GestoNoMapa | undefined): number {
  if (gesto === 'olhandoParaUmLado') return -1.7;
  return gesto === 'olhandoParaOutro' ? 1.7 : 0;
}
