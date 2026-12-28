import { dobrarArticulacao } from '../dominio/articulacao';
import type { Ponto } from '../dominio/deslocamento';
import type { PoseDaPessoa } from './pessoa-poses';

const PERNA = { superior: 13.3, inferior: 14.8, dobra: 1 } as const;
const BRACO = { superior: 9.6, inferior: 9.8, dobra: -1 } as const;

export const dobrarJoelho = (quadril: Ponto, pe: Ponto): Ponto => dobrarArticulacao(quadril, pe, PERNA);

export function firmarPernas(pose: PoseDaPessoa): PoseDaPessoa {
  const { quadril, pes: [longe, perto] } = pose;
  return { ...pose, joelhos: [dobrarJoelho(quadril, longe), dobrarJoelho(quadril, perto)] };
}

export function firmarBracos(pose: PoseDaPessoa): PoseDaPessoa {
  const { ombro, mao, maoLonge } = pose;
  return { ...pose, cotovelo: dobrarArticulacao(ombro, mao, BRACO), cotoveloLonge: dobrarArticulacao(ombro, maoLonge, BRACO) };
}
