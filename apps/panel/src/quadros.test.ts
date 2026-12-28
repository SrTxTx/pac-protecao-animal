import { describe, expect, it } from 'vitest';
import { calcularIndicadores } from '../../api/src/calcular-indicadores.ts';
import { criarPartidasDeExemplo } from '../../api/src/partidas-de-exemplo.ts';
import type { EventoDeAprendizagem } from '../../../packages/shared/src/evento-de-aprendizagem.ts';
import { casosDisponiveis } from '../../game/src/conteudo/biblioteca';
import { descreverPergunta, nomearCaso, nomearTema } from './nomes-do-jogo';
import { escreverTempo, montarQuadros } from './quadros';

const exemplo = criarPartidasDeExemplo();
const quadros = montarQuadros(calcularIndicadores(exemplo, 'exemplo'));
const temNomeCru = ({ tema, acaoEscolhida }: EventoDeAprendizagem, texto: string): boolean => texto.startsWith(`${nomearTema(tema)} (`) || texto === acaoEscolhida;

describe('nomes do jogo', () => {
  it('todas as respostas de exemplo existem no jogo e aparecem por extenso', () => {
    const cruas = exemplo.filter(evento => Object.values(descreverPergunta(evento)).some(texto => temNomeCru(evento, texto)));
    expect(cruas).toEqual([]);
  });

  it('toda resposta errada das decisões tem nome', () => {
    const erradas = casosDisponiveis.flatMap(caso => (caso.tipo === 1 ? [] : caso.decisoes.map(({ id, rotulo }) => [descreverPergunta({ casoId: caso.id, tema: 'decisao', item: 'final', acaoEscolhida: id }).escolha, rotulo])));
    erradas.forEach(([escolha, rotulo]) => expect(escolha).toBe(rotulo));
  });

  it('um caso que o jogo não tem mais aparece pelo código, sem quebrar o painel', () => {
    expect(nomearCaso('C99')).toBe('C99');
    expect(descreverPergunta({ casoId: 'C99', tema: 'decisao', item: 'final', acaoEscolhida: 'sumiu' })).toEqual({ pergunta: 'Escolher o que fazer (final)', escolha: 'sumiu' });
  });
});

describe('montarQuadros', () => {
  it('põe o assunto mais difícil primeiro', () => {
    const partes = quadros[0]?.linhas.map(({ parte }) => parte) ?? [];
    expect(partes.length).toBeGreaterThan(3);
    expect(partes).toEqual(partes.toSorted((um, outro) => um - outro));
  });

  it('cada linha preenche todas as colunas e nenhuma barra passa do fim', () => {
    quadros.forEach(({ colunas, linhas }) => linhas.forEach(({ outros, parte }) => {
      expect(outros.length + 2).toBe(colunas.length);
      expect(parte).toBeGreaterThanOrEqual(0);
      expect(parte).toBeLessThanOrEqual(1);
    }));
  });
});

it.each([[4400, '4 s'], [59_600, '1 min 0 s'], [125_000, '2 min 5 s']])('escreve %s ms como %s', (tempo, texto) => {
  expect(escreverTempo(tempo)).toBe(texto);
});
