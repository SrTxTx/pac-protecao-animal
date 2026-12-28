import { describe, expect, it } from 'vitest';
import type { EventoDeAprendizagem } from '../../../../packages/shared/src/evento-de-aprendizagem';
import { gerarCodigoAleatorio } from './codigo-aleatorio';
import { EstatisticasDaPartida } from './estatisticas-da-partida';

const PERGUNTA = { tema: 'decisao', casoId: 'C02', item: 'final', oa: 4, jaRespondida: false } as const;
const ERROU = { escolha: 'redes', acertou: false, tempoMs: 1234.6 };
const ACERTOU = { escolha: 'adulto', acertou: true, tempoMs: 900 };

function abrirPartida() {
  const eventos: EventoDeAprendizagem[] = [];
  return { eventos, estatisticas: new EstatisticasDaPartida('0.7.0', evento => eventos.push(evento)) };
}

describe('EstatisticasDaPartida', () => {
  it('anota só o que o documento permite', () => {
    const { eventos, estatisticas } = abrirPartida();
    estatisticas.registrar(PERGUNTA, ERROU);
    expect(Object.keys(eventos[0] ?? {}).sort()).toEqual(['acaoEscolhida', 'casoId', 'correta', 'faixa', 'id', 'item', 'oa', 'ocorridoEm', 'sessaoId', 'tema', 'tempoDecisaoMs', 'tentativa', 'versaoConteudo']);
    expect(eventos[0]).toMatchObject({ casoId: 'C02', oa: 4, acaoEscolhida: 'redes', correta: false, tentativa: 1, tempoDecisaoMs: 1235, faixa: null });
  });

  it('numera as tentativas de cada pergunta', () => {
    const { eventos, estatisticas } = abrirPartida();
    estatisticas.registrar(PERGUNTA, ERROU);
    estatisticas.registrar(PERGUNTA, ACERTOU);
    estatisticas.registrar({ ...PERGUNTA, item: 'reacao' }, ACERTOU);
    expect(eventos.map(({ tentativa }) => tentativa)).toEqual([1, 2, 1]);
  });

  it('não conta como primeira a resposta de quem já tinha respondido em outro dia', () => {
    const { eventos, estatisticas } = abrirPartida();
    estatisticas.registrar({ ...PERGUNTA, jaRespondida: true }, ACERTOU);
    expect(eventos[0]?.tentativa).toBe(2);
  });

  it('outra partida ganha outro código e volta a contar do começo', () => {
    const { eventos, estatisticas } = abrirPartida();
    estatisticas.registrar(PERGUNTA, ERROU);
    estatisticas.comecarOutraPartida();
    estatisticas.registrar(PERGUNTA, ERROU);
    expect(eventos.map(({ tentativa }) => tentativa)).toEqual([1, 1]);
    expect(eventos[0]?.sessaoId).not.toBe(eventos[1]?.sessaoId);
  });

  it('leva a idade só quando a pessoa conta', () => {
    const { eventos, estatisticas } = abrirPartida();
    estatisticas.faixa = 'de15a17';
    estatisticas.registrar(PERGUNTA, ERROU);
    expect(eventos[0]?.faixa).toBe('de15a17');
  });

  it('segura o tempo de quem deixou o jogo aberto', () => {
    const { eventos, estatisticas } = abrirPartida();
    estatisticas.registrar(PERGUNTA, { ...ACERTOU, tempoMs: 9_999_999 });
    expect(eventos[0]?.tempoDecisaoMs).toBe(600_000);
  });
});

it('gera códigos no formato combinado com o servidor, sem repetir', () => {
  const codigos = Array.from({ length: 200 }, gerarCodigoAleatorio);
  codigos.forEach(codigo => expect(codigo).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/));
  expect(new Set(codigos).size).toBe(200);
});
