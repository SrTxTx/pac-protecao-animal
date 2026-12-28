import type { Ponto } from '../../dominio/deslocamento';
import type { GestoNoMapa } from '../../dominio/gestos-da-pessoa';
import { PASSOS_DO_CICLO } from '../../dominio/passo-da-pessoa';
import { buscarPose, PONTA_DO_ACENO } from '../pessoa-poses';
import type { PoseDaPessoa } from '../pessoa-poses';

export interface InstanteDaPessoa {
  readonly fase: number;
  readonly amplitude: number;
  readonly folego: number;
  readonly piscando: boolean;
  readonly gesto?: GestoNoMapa;
}

export interface BracoDeFrente {
  readonly cotovelo: Ponto;
  readonly mao: Ponto;
}

export const RESPIROS = 4;
const MEIOS_PASSOS = 2;
const GESTOS: readonly GestoNoMapa[] = ['maoErguidaDentro', 'maoErguidaFora', 'olhandoParaUmLado', 'olhandoParaOutro', 'maosNaCintura'];
const TEMPO_DO_ACENO = { maoErguidaDentro: PONTA_DO_ACENO.dentro, maoErguidaFora: PONTA_DO_ACENO.fora } as const;
const PASSADA = 9;
const JOELHO_ERGUIDO = 5;
const GIRO_DO_PE_NO_AR = -16;
const BALANCO_DO_BRACO = 6.6;

export const QUADRO_DA_PESSOA = { passo: 0, meioPasso: PASSOS_DO_CICLO, parado: PASSOS_DO_CICLO + MEIOS_PASSOS, piscando: PASSOS_DO_CICLO + MEIOS_PASSOS + RESPIROS, gesto: PASSOS_DO_CICLO + MEIOS_PASSOS + RESPIROS + 1 } as const;
export const QUADROS_POR_DIRECAO = QUADRO_DA_PESSOA.gesto + GESTOS.length;

export const quadroDoGesto = (gesto: GestoNoMapa): number => QUADRO_DA_PESSOA.gesto + GESTOS.indexOf(gesto);

const p = (x: number, y: number): Ponto => ({ x, y });

export function lerInstante(quadro: number): InstanteDaPessoa {
  if (quadro < QUADRO_DA_PESSOA.meioPasso) return { fase: (quadro / PASSOS_DO_CICLO) * Math.PI * 2, amplitude: 1, folego: 0, piscando: false };
  if (quadro < QUADRO_DA_PESSOA.parado) return { fase: (quadro - QUADRO_DA_PESSOA.meioPasso + 0.5) * Math.PI, amplitude: 0.42, folego: 0, piscando: false };
  const respiro = quadro < QUADRO_DA_PESSOA.piscando ? (quadro - QUADRO_DA_PESSOA.parado) / RESPIROS : 0;
  const parada = { fase: 0, amplitude: 0, folego: Math.sin(respiro * Math.PI * 2) * 0.9, piscando: quadro === QUADRO_DA_PESSOA.piscando };
  const gesto = GESTOS[quadro - QUADRO_DA_PESSOA.gesto];
  return gesto ? { ...parada, gesto } : parada;
}

export function posarDePerfil(instante: InstanteDaPessoa): PoseDaPessoa {
  const { fase, amplitude, folego, gesto } = instante;
  if (amplitude > 0) return darPasso(fase, amplitude);
  if (gesto === 'maoErguidaDentro' || gesto === 'maoErguidaFora') return buscarPose('acenando', TEMPO_DO_ACENO[gesto], 0);
  const parado = buscarPose('parado', folego * 970, 0);
  if (gesto === 'maosNaCintura') return { ...parado, cotovelo: p(39.5, 32.5), mao: p(32, 38.5) };
  const { x, y } = parado.cabeca;
  if (gesto === 'olhandoParaUmLado') return { ...parado, cabeca: p(x + 0.8, y - 1) };
  return gesto === 'olhandoParaOutro' ? { ...parado, cabeca: p(x - 1.4, y + 1.4) } : parado;
}

function darPasso(fase: number, amplitude: number): PoseDaPessoa {
  const altura = Math.abs(Math.cos(fase)) * 1.3 * amplitude;
  const [joelhoLonge, peLonge] = moverPerna(fase + Math.PI, amplitude);
  const [joelhoPerto, pePerto] = moverPerna(fase, amplitude);
  const balanco = Math.sin(fase) * BALANCO_DO_BRACO * amplitude;
  const maoErguida = Math.abs(balanco) * 0.4;
  return {
    cabeca: p(30 - amplitude * 0.4, 12.2 - altura), ombro: p(31.8, 24.6 - altura), quadril: p(32.8, 39.6 - altura),
    joelhos: [joelhoLonge, joelhoPerto], pes: [peLonge, pePerto], girosDosPes: [inclinarPe(fase + Math.PI, amplitude), inclinarPe(fase, amplitude)],
    cotovelo: p(33.4 + balanco * 0.6, 32.6 - altura), cotoveloLonge: p(31.4 - balanco * 0.6, 32.6 - altura), mao: p(30 + balanco, 39.8 - altura - maoErguida), maoLonge: p(30 - balanco, 39.8 - altura - maoErguida)
  };
}

const inclinarPe = (fase: number, amplitude: number): number => Math.max(0, Math.cos(fase)) * GIRO_DO_PE_NO_AR * amplitude;

function moverPerna(fase: number, amplitude: number): readonly [Ponto, Ponto] {
  const avanco = Math.sin(fase) * PASSADA * amplitude;
  const elevacao = Math.max(0, Math.cos(fase)) * JOELHO_ERGUIDO * amplitude;
  return [p(32.4 - avanco * 0.5 - elevacao * 0.9, 52.8 - elevacao * 0.7), p(33.4 - avanco + elevacao * 0.5, 67.5 - elevacao)];
}

export function moverBracoDeFrente(meio: number, lado: number, altura: number, balanco: number, gesto: GestoNoMapa | undefined): BracoDeFrente {
  if (gesto === 'maosNaCintura') return { cotovelo: p(meio + lado * 13, 32 - altura), mao: p(meio + lado * 8, 38.5 - altura) };
  if (lado > 0 && gesto === 'maoErguidaDentro') return { cotovelo: p(meio + 13, 25 - altura), mao: p(meio + 11.5, 14.5 - altura) };
  if (lado > 0 && gesto === 'maoErguidaFora') return { cotovelo: p(meio + 13.5, 25 - altura), mao: p(meio + 18, 15 - altura) };
  return { cotovelo: p(meio + lado * 9.6, 33 - altura - balanco * 1.6), mao: p(meio + lado * (9 - Math.abs(balanco) * 2), 41 - altura - balanco * 4.4) };
}

export function desviarOlhar(gesto: GestoNoMapa | undefined): number {
  if (gesto === 'olhandoParaUmLado') return -1.7;
  return gesto === 'olhandoParaOutro' ? 1.7 : 0;
}
