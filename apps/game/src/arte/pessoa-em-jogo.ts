import type { LeituraDoAnimo } from '../dominio/animo';
import { dobrarArticulacao } from '../dominio/articulacao';
import { VETORES } from '../dominio/comando';
import type { Sentido } from '../dominio/comando';
import type { Patinhas } from '../dominio/desafios';
import type { Ponto } from '../dominio/deslocamento';
import { subirEDescer, suavizarTrecho } from '../dominio/suavidade';
import { firmarBracos, firmarPernas } from './membros-da-pessoa';
import { buscarPose, interpolarPoseDaPessoa } from './pessoa-poses';
import type { PoseDaPessoa } from './pessoa-poses';
import type { CorpoEmJogo, ObjetoNasMaos } from './reacao-ao-desafio';

export interface CorpoEmCena extends CorpoEmJogo {
  readonly maosNoPeito?: number;
}

type Mao = 'perto' | 'longe';

const BRACO = { superior: 10, inferior: 10.5, dobra: 1 } as const;
const ALCANCE_DO_BRACO = BRACO.superior + BRACO.inferior;
const MAO_DO_ESCUDO: Readonly<Record<Sentido, Ponto>> = { esquerda: { x: -15, y: 2 }, cima: { x: -13, y: -14 }, baixo: { x: -11, y: 13 }, direita: { x: 15, y: 3 } };
const EM_RECUO = { perto: { x: -5.5, y: 5 }, longe: { x: -7, y: 6 } };
const NO_PEITO = { perto: { x: -5.5, y: 3.5 }, longe: { x: -6.5, y: 4.5 } };
export const DURACAO_DA_COMEMORACAO: Readonly<Record<Patinhas, number>> = { 1: 2400, 2: 1900, 3: 2600 };

const somar = ({ x, y }: Ponto, dx: number, dy: number): Ponto => ({ x: x + dx, y: y + dy });
const entre = (de: Ponto, ate: Ponto, avanco: number): Ponto => ({ x: de.x + (ate.x - de.x) * avanco, y: de.y + (ate.y - de.y) * avanco });

export function posarEmJogo(pose: PoseDaPessoa, corpo: CorpoEmCena, animo: LeituraDoAnimo): PoseDaPessoa {
  const passos: readonly ((anterior: PoseDaPessoa) => PoseDaPessoa)[] = [
    anterior => abaixarAte(anterior, corpo.descida ?? 0),
    anterior => segurarObjeto(anterior, corpo.objeto),
    anterior => desviarTronco(anterior, corpo.desvio),
    anterior => encherOPeito(anterior, corpo.folego ?? 0),
    anterior => equilibrar(anterior, corpo.balanco),
    anterior => erguerEscudo(anterior, corpo.braco, animo.alivio),
    anterior => acenarComACabeca(anterior, (corpo.cabeca ?? 0) * 1.4 + (corpo.batida ?? 0) * 1.1 + animo.alivio * 0.9),
    anterior => levarMaos(anterior, NO_PEITO, corpo.maosNoPeito ?? 0),
    anterior => recuarDoErro(anterior, animo.susto, corpo.objeto !== undefined),
    anterior => (corpo.objeto ? firmarBracos(firmarPernas(anterior)) : anterior)
  ];
  return passos.reduce((anterior, aplicar) => aplicar(anterior), pose);
}

export function comemorarComDiscricao(patinhas: Patinhas, tempo: number): CorpoEmCena {
  const avanco = tempo / DURACAO_DA_COMEMORACAO[patinhas];
  if (patinhas === 1) return { folego: subirEDescer(avanco, 0.45) };
  const acenos = Math.max(0, Math.sin(avanco * Math.PI * 2 * patinhas - Math.PI / 2)) * subirEDescer(avanco, 0.2);
  return { cabeca: acenos * 1.3, maosNoPeito: patinhas === 3 ? subirEDescer(avanco, 0.22) : 0 };
}

function moverTronco(pose: PoseDaPessoa, desvio: Ponto, quadril = 0.4): PoseDaPessoa {
  const { x, y } = desvio;
  return {
    ...pose, cabeca: somar(pose.cabeca, x * 1.25, y), ombro: somar(pose.ombro, x, y), quadril: somar(pose.quadril, x * quadril, y * quadril),
    cotovelo: somar(pose.cotovelo, x, y), cotoveloLonge: somar(pose.cotoveloLonge, x, y), mao: somar(pose.mao, x, y), maoLonge: somar(pose.maoLonge, x, y)
  };
}

function abaixarAte(pose: PoseDaPessoa, descida: number): PoseDaPessoa {
  if (descida <= 0) return pose;
  const meio = buscarPose('abaixando', 0, 0);
  if (descida < 0.5) return interpolarPoseDaPessoa(pose, meio, descida * 2);
  return interpolarPoseDaPessoa(meio, buscarPose('agachado', 0, 0), descida * 2 - 1);
}

function segurarObjeto(pose: PoseDaPessoa, objeto: ObjetoNasMaos | undefined): PoseDaPessoa {
  if (objeto?.tipo !== 'tigela') return pose;
  return interpolarPoseDaPessoa(pose, buscarPose('oferecendo', 0, 0), suavizarTrecho(objeto.entrega));
}

function desviarTronco(pose: PoseDaPessoa, desvio: Ponto | undefined): PoseDaPessoa {
  if (!desvio) return pose;
  const dobra = Math.max(0, desvio.y);
  const inclinada = moverTronco(pose, { x: desvio.x * 4.6, y: desvio.y > 0 ? dobra * 5 : desvio.y * 1.2 }, 0.7);
  const [longe, perto] = pose.joelhos;
  return { ...inclinada, joelhos: [somar(longe, -dobra * 3, dobra * 0.8), somar(perto, -dobra * 3, dobra * 0.8)] };
}

function encherOPeito(pose: PoseDaPessoa, folego: number): PoseDaPessoa {
  if (folego <= 0) return pose;
  const erguida = moverTronco(pose, { x: folego * 0.7, y: -folego * 1.2 }, 0);
  return { ...erguida, mao: somar(erguida.mao, -folego * 6, -folego * 8.5), cotovelo: somar(erguida.cotovelo, -folego * 3, -folego), maoLonge: somar(erguida.maoLonge, -folego * 5, -folego * 7.5), cotoveloLonge: somar(erguida.cotoveloLonge, -folego * 3, -folego) };
}

function equilibrar(pose: PoseDaPessoa, balanco: number | undefined): PoseDaPessoa {
  if (balanco === undefined) return pose;
  const inclinada = moverTronco(pose, { x: balanco * 6.5, y: Math.abs(balanco) * 0.8 }, 0.45);
  const abertura = 5 + Math.abs(balanco) * 5;
  const { ombro } = inclinada;
  return alcancar(alcancar(inclinada, 'perto', somar(ombro, -13, abertura + balanco * 5)), 'longe', somar(ombro, -15, abertura - 2 - balanco * 6));
}

function erguerEscudo(pose: PoseDaPessoa, sentido: Sentido | undefined, impacto: number): PoseDaPessoa {
  if (!sentido) return pose;
  const { x, y } = MAO_DO_ESCUDO[sentido];
  const vetor = VETORES[sentido];
  const firme = moverTronco(pose, { x: vetor.x * 1.4, y: vetor.y * 0.8 }, 0.3);
  return alcancar(firme, 'perto', somar(firme.ombro, x + vetor.x * impacto * 2, y + vetor.y * impacto * 2));
}

function acenarComACabeca(pose: PoseDaPessoa, quanto: number): PoseDaPessoa {
  return quanto ? { ...pose, cabeca: somar(pose.cabeca, -Math.max(0, quanto) * 0.7, quanto) } : pose;
}

function recuarDoErro(pose: PoseDaPessoa, susto: number, segurandoAlgo: boolean): PoseDaPessoa {
  if (susto < 0.01) return pose;
  const paraTras = moverTronco(pose, { x: susto * 2.4, y: segurandoAlgo ? -susto * 1.5 : susto * 0.6 });
  return segurandoAlgo ? paraTras : levarMaos(paraTras, EM_RECUO, susto * 0.85);
}

function levarMaos(pose: PoseDaPessoa, lugares: Readonly<Record<Mao, Ponto>>, quanto: number): PoseDaPessoa {
  if (quanto <= 0) return pose;
  const { ombro } = pose;
  const alvo = alcancar(alcancar(pose, 'perto', somar(ombro, lugares.perto.x, lugares.perto.y)), 'longe', somar(ombro, lugares.longe.x, lugares.longe.y));
  return { ...pose, mao: entre(pose.mao, alvo.mao, quanto), cotovelo: entre(pose.cotovelo, alvo.cotovelo, quanto), maoLonge: entre(pose.maoLonge, alvo.maoLonge, quanto), cotoveloLonge: entre(pose.cotoveloLonge, alvo.cotoveloLonge, quanto) };
}

function alcancar(pose: PoseDaPessoa, lado: Mao, destino: Ponto): PoseDaPessoa {
  const { ombro } = pose;
  const distancia = Math.hypot(destino.x - ombro.x, destino.y - ombro.y) || 1;
  const mao = entre(ombro, destino, Math.min(1, ALCANCE_DO_BRACO / distancia));
  const cotovelo = dobrarArticulacao(ombro, mao, { ...BRACO, dobra: destino.x < ombro.x ? -1 : 1 });
  return lado === 'perto' ? { ...pose, mao, cotovelo } : { ...pose, maoLonge: mao, cotoveloLonge: cotovelo };
}
