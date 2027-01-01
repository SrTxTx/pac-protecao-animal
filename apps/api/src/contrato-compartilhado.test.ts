import { describe, expect, it } from 'vitest';
import { EVENTOS_POR_LOTE, FAIXAS_ETARIAS, FORMATO_DO_CODIGO, TEMAS, TEMPO_MAXIMO_DE_DECISAO_MS } from '../../../packages/shared/src/evento-de-aprendizagem.ts';
import { lerLote } from './esquema-do-lote.ts';
import { criarPartidasDeTeste } from './evento-de-teste.ts';

const enviar = (mudanca: object): boolean => lerLote(JSON.stringify({ eventos: criarPartidasDeTeste(1).map(evento => ({ ...evento, ...mudanca })) })) !== undefined;

describe('contrato entre o jogo, o servidor e o painel', () => {
  it('aceita um lote no limite e recusa o seguinte', () => {
    expect(lerLote(JSON.stringify({ eventos: criarPartidasDeTeste(EVENTOS_POR_LOTE) }))?.eventos).toHaveLength(EVENTOS_POR_LOTE);
    expect(lerLote(JSON.stringify({ eventos: criarPartidasDeTeste(EVENTOS_POR_LOTE + 1) }))).toBeUndefined();
  });

  it('aceita a decisão mais demorada e recusa além dela', () => {
    expect(enviar({ tempoDecisaoMs: TEMPO_MAXIMO_DE_DECISAO_MS })).toBe(true);
    expect(enviar({ tempoDecisaoMs: TEMPO_MAXIMO_DE_DECISAO_MS + 1 })).toBe(false);
  });

  it.each(TEMAS)('aceita o tema %s', tema => expect(enviar({ tema })).toBe(true));
  it.each([...FAIXAS_ETARIAS, null])('aceita a faixa de idade %s', faixa => expect(enviar({ faixa })).toBe(true));

  it.each([['a', true], ['observar', true], ['a'.repeat(30), true], ['a'.repeat(31), false], ['1observar', false], ['com espaço', false], ['', false]])('o código "%s" vale: %s', (codigo, vale) => {
    expect(FORMATO_DO_CODIGO.test(codigo)).toBe(vale);
    expect(enviar({ acaoEscolhida: codigo })).toBe(vale);
  });
});
