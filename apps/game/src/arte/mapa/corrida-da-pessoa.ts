import { percorrerCiclo } from '../../dominio/ciclo-do-passo';
import type { Ponto } from '../../dominio/deslocamento';
import { dobrarJoelho } from '../membros-da-pessoa';
import type { PoseDaPessoa } from '../pessoa-poses';

const PASSADA = 11;
const APOIO = 0.32;
const ERGUER_O_PE = 11;
const CALCANHAR = 0.13;
const VOO = { altura: 1.7, instante: (APOIO + 0.5) * Math.PI };
const BALANCO_DO_COTOVELO = 5.4;

const p = (x: number, y: number): Ponto => ({ x, y });

export const medirVoo = (fase: number): number => Math.cos(2 * fase - VOO.instante * 2) * VOO.altura;

export function posarCorrendo(fase: number): PoseDaPessoa {
  const altura = medirVoo(fase);
  const quadril = p(33.6, 41 - altura);
  const [joelhoLonge, peLonge, giroLonge] = moverPerna(fase + Math.PI, quadril);
  const [joelhoPerto, pePerto, giroPerto] = moverPerna(fase, quadril);
  const [cotovelo, mao] = dobrarBraco(p(30, 25.6 - altura), Math.cos(fase));
  const [cotoveloLonge, maoLonge] = dobrarBraco(p(29, 25.6 - altura), -Math.cos(fase));
  return { cabeca: p(26.8, 13.4 - altura), ombro: p(30, 25.4 - altura), quadril, joelhos: [joelhoLonge, joelhoPerto], pes: [peLonge, pePerto], girosDosPes: [giroLonge, giroPerto], cotovelo, cotoveloLonge, mao, maoLonge };
}

function dobrarBraco({ x, y }: Ponto, balanco: number): readonly [cotovelo: Ponto, mao: Ponto] {
  const cotovelo = p(x + 2 + balanco * BALANCO_DO_COTOVELO, y + 7.6 - Math.abs(balanco) * 1.2);
  return [cotovelo, p(cotovelo.x - 6.4 + balanco * 1.6, cotovelo.y - 1.4 + balanco * 3.4)];
}

function moverPerna(fase: number, quadril: Ponto): readonly [joelho: Ponto, pe: Ponto, giro: number] {
  const { avanco, elevacao, giro } = percorrerCiclo(fase, APOIO);
  const pe = p(34 - avanco * PASSADA, 67.5 - elevacao * ERGUER_O_PE - Math.max(0, -giro) * CALCANHAR);
  return [dobrarJoelho(quadril, pe), pe, giro];
}
