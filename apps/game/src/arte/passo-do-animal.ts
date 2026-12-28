import { dobrarArticulacao } from '../dominio/articulacao';
import { percorrerCiclo } from '../dominio/ciclo-do-passo';
import type { Ponto } from '../dominio/deslocamento';
import { suavizarTrecho } from '../dominio/suavidade';
import type { Movimento, NomeDaPata } from './animal';
import { somar } from './animal-poses';
import type { Trio } from './animal-poses';

const APOIO_NO_TROTE = 0.5;
const ELEVACAO_DO_PASSO = 0.56;
const MEIA_VOLTA_ATE_O_APOIO = Math.PI / 2;
const TROTE: Readonly<Record<NomeDaPata, number>> = { traseiraPerto: 0, dianteiraPerto: 2.8, traseiraLonge: Math.PI, dianteiraLonge: Math.PI + 2.8 };
const GALOPE: Readonly<Record<NomeDaPata, number>> = { traseiraPerto: 0, dianteiraPerto: 2.6, traseiraLonge: 0.7, dianteiraLonge: 3.3 };
const NO_GALOPE = { alcance: 0.8, elevacao: 0.8, afastamento: 8 };
const BALANCO_DO_PASSO = 0.12;
const FOLGA_DA_PERNA = 1.05;
const DOBRA_PARA_TRAS = { comeca: 1.5, extensao: 2.5 };
const PASSO_PARA_DOBRAR = 4;
const PARADA: Ponto = { x: 0, y: 0 };

export const medirSubidaDoCorpo = ({ corrida = 0, passada = 0 }: Movimento): number => Math.abs(Math.cos(corrida)) * passada * BALANCO_DO_PASSO;

export function moverPerna(perna: Trio, nome: NomeDaPata, movimento: Movimento): Trio {
  const plantada = plantarPata(perna, movimento.pisadas?.[nome] ?? PARADA);
  return movimento.passada ? darPasso(plantada, balancarPata(nome, movimento)) : plantada;
}

const plantarPata = ([ombro, joelho, pata]: Trio, { x, y }: Ponto): Trio => [ombro, somar(joelho, x / 2, y * 0.45), somar(pata, x, y)];

function darPasso([ombro, joelho, pata]: Trio, passo: Ponto): Trio {
  const superior = medir(ombro, joelho);
  const inferior = medir(joelho, pata);
  const alcance = Math.max(medir(ombro, pata), (superior + inferior) * FOLGA_DA_PERNA);
  const destino = limitarAlcance(ombro, somar(pata, passo.x, -passo.y), alcance);
  const paraFrente = dobrarArticulacao(ombro, destino, { superior, inferior, dobra: -1 });
  const paraTras = dobrarArticulacao(ombro, destino, { superior, inferior, dobra: 1 });
  const dobrado = entre(paraFrente, paraTras, suavizarTrecho((medirDobra(ombro, joelho, pata) - DOBRA_PARA_TRAS.comeca) / DOBRA_PARA_TRAS.extensao));
  return [ombro, entre(joelho, dobrado, Math.min(1, Math.hypot(passo.x, passo.y) / PASSO_PARA_DOBRAR)), destino];
}

const medirDobra = (ombro: Ponto, joelho: Ponto, pata: Ponto): number =>
  ((pata.x - ombro.x) * (joelho.y - ombro.y) - (pata.y - ombro.y) * (joelho.x - ombro.x)) / Math.max(0.001, medir(ombro, pata));

const entre = (de: Ponto, ate: Ponto, avanco: number): Ponto => somar(de, (ate.x - de.x) * avanco, (ate.y - de.y) * avanco);

function limitarAlcance(ombro: Ponto, pata: Ponto, alcance: number): Ponto {
  const encolhimento = Math.min(1, alcance / Math.max(0.001, medir(ombro, pata)));
  return somar(ombro, (pata.x - ombro.x) * encolhimento, (pata.y - ombro.y) * encolhimento);
}

function balancarPata(nome: NomeDaPata, { corrida, passada = 0, galope }: Movimento): Ponto {
  if (corrida === undefined) return PARADA;
  if (galope) return galopar(nome, corrida, passada);
  const { avanco, elevacao } = percorrerCiclo(corrida + TROTE[nome] - MEIA_VOLTA_ATE_O_APOIO, APOIO_NO_TROTE);
  return { x: avanco * passada, y: elevacao * passada * ELEVACAO_DO_PASSO };
}

function galopar(nome: NomeDaPata, corrida: number, passada: number): Ponto {
  const fase = corrida + GALOPE[nome];
  const afastamento = nome.startsWith('dianteira') ? NO_GALOPE.afastamento : -NO_GALOPE.afastamento;
  return { x: afastamento + Math.sin(fase) * passada * NO_GALOPE.alcance, y: Math.max(0, Math.cos(fase)) * passada * NO_GALOPE.elevacao };
}

const medir = (de: Ponto, ate: Ponto): number => Math.hypot(ate.x - de.x, ate.y - de.y);
