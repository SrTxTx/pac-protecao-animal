import { randomUUID } from 'node:crypto';
import type { EventoDeAprendizagem } from '../../../packages/shared/src/evento-de-aprendizagem.ts';

export const criarEventoDeTeste = (mudanca: Partial<EventoDeAprendizagem> = {}): EventoDeAprendizagem => ({
  id: randomUUID(), sessaoId: randomUUID(), casoId: 'C01', oa: 1, tema: 'sinais', item: 'encolhido', acaoEscolhida: 'medo', correta: true,
  tentativa: 1, tempoDecisaoMs: 4000, faixa: null, versaoConteudo: '0.7.0', ocorridoEm: '2026-12-28T12:00:00.000Z', ...mudanca
});

export const criarPartidasDeTeste = (quantas: number, mudanca: Partial<EventoDeAprendizagem> = {}): readonly EventoDeAprendizagem[] =>
  Array.from({ length: quantas }, () => criarEventoDeTeste(mudanca));
