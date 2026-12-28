import type { Ponto } from '../dominio/deslocamento';
import type { Progresso } from '../dominio/progresso';
import { acharProximaArea } from '../dominio/rota-entre-areas';
import { buscarZona, casosDisponiveis } from './biblioteca';
import type { IdDaZona } from './esquema-da-zona';

export interface Objetivo {
  readonly casoId: string;
  readonly zonaId: IdDaZona;
  readonly lembrete: string;
}

export function definirObjetivo(progresso: Progresso): Objetivo | undefined {
  const proximo = casosDisponiveis.find(({ id }) => progresso.estadoDaFicha(id) !== 'completa');
  return proximo && { casoId: proximo.id, zonaId: proximo.zonaId, lembrete: proximo.lembrete };
}

export const ehObjetivo = (progresso: Progresso, casoId: string): boolean => definirObjetivo(progresso)?.casoId === casoId;

export const receberConviteDoObjetivo = (progresso: Progresso, casoId: string): boolean => ehObjetivo(progresso, casoId) && progresso.receberConvite(casoId);

export function localizarObjetivo({ casoId, zonaId }: Objetivo, zonaAtual: IdDaZona): Ponto {
  return zonaId === zonaAtual ? localizarCaso(casoId, zonaId) : localizarPassagem(zonaAtual, zonaId);
}

function localizarCaso(casoId: string, zonaId: IdDaZona): Ponto {
  const ponto = buscarZona(zonaId).pontosDeCaso.find(pontoDeCaso => pontoDeCaso.casoId === casoId);
  if (!ponto) throw new Error(`Caso "${casoId}" não tem ponto na zona "${zonaId}"`);
  return { x: ponto.x, y: ponto.y };
}

function localizarPassagem(origem: IdDaZona, destino: IdDaZona): Ponto {
  const proximaArea = acharProximaArea(origem, destino, listarZonasVizinhas);
  const passagem = buscarZona(origem).passagens.find(saida => saida.destino === proximaArea);
  if (!passagem) throw new Error(`Não há caminho da zona "${origem}" até "${destino}"`);
  return { x: passagem.x + passagem.colunas / 2, y: passagem.y + passagem.linhas / 2 };
}

function listarZonasVizinhas(zonaId: IdDaZona): readonly IdDaZona[] {
  return buscarZona(zonaId).passagens.map(({ destino }) => destino);
}
