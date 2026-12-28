import { describe, expect, it } from 'vitest';
import { calcularIndicadores, esconderGruposPequenos } from './calcular-indicadores.ts';
import { criarEventoDeTeste, criarPartidasDeTeste } from './evento-de-teste.ts';

const ERRO = { correta: false, acaoEscolhida: 'calma' } as const;

describe('calcularIndicadores', () => {
  it('não mostra nenhum resultado com menos de cinco partidas', () => {
    const indicadores = calcularIndicadores(criarPartidasDeTeste(4), 'partidas');
    expect(indicadores).toMatchObject({ partidas: 4, partidasQueFaltam: 1, geral: null, porTema: [], porCaso: [], porIdade: [], errosFrequentes: [], ultimosCasos: [] });
  });

  it('sem nenhuma partida, avisa que faltam cinco', () => {
    expect(calcularIndicadores([], 'partidas')).toMatchObject({ partidas: 0, partidasQueFaltam: 5, geral: null });
  });

  it('conta partidas, e não respostas, para liberar um grupo', () => {
    const sessaoId = criarEventoDeTeste().sessaoId;
    expect(calcularIndicadores(criarPartidasDeTeste(20, { sessaoId }), 'partidas').porTema).toEqual([]);
  });

  it('mede só a primeira tentativa', () => {
    const erros = criarPartidasDeTeste(5, ERRO);
    const acertosDepois = erros.map(({ sessaoId }) => criarEventoDeTeste({ sessaoId, tentativa: 2 }));
    expect(calcularIndicadores([...erros, ...acertosDepois], 'partidas').porTema).toEqual([{ tema: 'sinais', partidas: 5, respostas: 5, acertosDePrimeira: 0 }]);
  });

  it('mostra o erro mais escolhido e quantas partidas responderam', () => {
    const { errosFrequentes } = calcularIndicadores([...criarPartidasDeTeste(6, ERRO), ...criarPartidasDeTeste(4)], 'partidas');
    expect(errosFrequentes).toEqual([{ casoId: 'C01', tema: 'sinais', item: 'encolhido', acaoEscolhida: 'calma', partidas: 6, partidasQueResponderam: 10 }]);
  });

  it('esconde o erro que poucas partidas escolheram', () => {
    expect(calcularIndicadores([...criarPartidasDeTeste(4, ERRO), ...criarPartidasDeTeste(20)], 'partidas').errosFrequentes).toEqual([]);
  });

  it('calcula o tempo do meio, sem deixar uma demora distorcer', () => {
    const eventos = [1000, 2000, 3000, 4000, 600_000].map(tempoDecisaoMs => criarEventoDeTeste({ tempoDecisaoMs }));
    expect(calcularIndicadores(eventos, 'partidas').porCaso[0]?.tempoMedianoMs).toBe(3000);
    expect(calcularIndicadores([...eventos, criarEventoDeTeste({ tempoDecisaoMs: 5000 })], 'partidas').porCaso[0]?.tempoMedianoMs).toBe(3500);
  });

  it('conta em que caso cada partida parou', () => {
    const inicio = criarPartidasDeTeste(12);
    const seguiram = inicio.slice(0, 6).map(({ sessaoId }) => criarEventoDeTeste({ sessaoId, casoId: 'C02' }));
    expect(calcularIndicadores([...inicio, ...seguiram], 'partidas').ultimosCasos).toEqual([{ casoId: 'C01', partidas: 6 }, { casoId: 'C02', partidas: 6 }]);
  });
});

describe('esconderGruposPequenos', () => {
  const grupos = (...tamanhos: number[]) => tamanhos.map(partidas => ({ partidas }));

  it('esconde também o menor dos visíveis quando sobraria só um grupo a descobrir pela conta', () => {
    expect(esconderGruposPequenos(grupos(20, 9, 3))).toEqual(grupos(20));
  });

  it('com dois grupos pequenos, a conta já não revela nenhum dos dois', () => {
    expect(esconderGruposPequenos(grupos(20, 9, 3, 2))).toEqual(grupos(20, 9));
  });

  it('mostra todos quando todos têm gente suficiente', () => {
    expect(esconderGruposPequenos(grupos(5, 6))).toEqual(grupos(5, 6));
  });
});
