import { describe, expect, it } from 'vitest';
import { animais, descobrirFase, ordenarParaODia, passaNoFiltro, SEM_FILTRO } from './acervo';
import { LUGARES_NA_CAPA } from './capa';
import saude from './saude.json';

const contar = (filtro: Partial<typeof SEM_FILTRO>): number => animais.filter(animal => passaNoFiltro(animal, { ...SEM_FILTRO, ...filtro })).length;

describe('acervo', () => {
  it('traz os 63 animais da FUJAMA, todos com foto', () => {
    expect(animais).toHaveLength(63);
    expect(animais.filter(({ foto }) => !foto)).toEqual([]);
  });

  it('todo cuidado de saúde pertence a um animal que existe e tem explicação', () => {
    const ids = animais.map(({ id }) => id);
    expect(Object.keys(saude.animais).filter(id => !ids.includes(id))).toEqual([]);
    expect(Object.values(saude.animais).flat().filter(codigo => !(codigo in saude.explicacoes))).toEqual([]);
    expect(contar({ soCuidados: true })).toBe(Object.keys(saude.animais).length);
  });

  it('só gato tem FeLV ou FIV', () => {
    const comVirus = animais.filter(({ cuidados }) => cuidados.some(({ rotulo }) => rotulo.endsWith('+')));
    expect(comVirus.length).toBeGreaterThan(0);
    expect(comVirus.every(({ especie }) => especie === 'Gato')).toBe(true);
  });

  it.each([['2 meses', 'filhote'], ['9 meses', 'filhote'], ['1 ano', 'adulto'], ['7 anos', 'adulto'], ['10 anos', 'idoso']] as const)('%s é %s', (idade, fase) => {
    expect(descobrirFase(idade)).toBe(fase);
  });
});

describe('filtros', () => {
  it('as espécies e as idades somam todos os animais', () => {
    expect(contar({ especie: 'Cão' }) + contar({ especie: 'Gato' })).toBe(animais.length);
    expect(contar({ fase: 'filhote' }) + contar({ fase: 'adulto' }) + contar({ fase: 'idoso' })).toBe(animais.length);
  });

  it('junta as escolhas', () => {
    const grandes = animais.filter(animal => passaNoFiltro(animal, { ...SEM_FILTRO, especie: 'Cão', porte: 'grande' }));
    expect(grandes.length).toBeGreaterThan(0);
    expect(grandes.every(({ especie, porte }) => especie === 'Cão' && porte === 'grande')).toBe(true);
  });
});

describe('ordem do dia', () => {
  it('mostra cada animal uma vez e muda quem vem primeiro', () => {
    const hoje = ordenarParaODia(new Date('2026-12-28'));
    const amanha = ordenarParaODia(new Date('2026-12-29'));
    expect(new Set(hoje).size).toBe(animais.length);
    expect(amanha[0]).not.toBe(hoje[0]);
  });

  it('em 63 dias, todos já abriram a lista', () => {
    const primeiros = Array.from({ length: animais.length }, (_, dia) => ordenarParaODia(new Date(Date.UTC(2027, 0, 1 + dia)))[0]);
    expect(new Set(primeiros).size).toBe(animais.length);
  });
});

it('os animais da capa existem', () => {
  const ids = animais.map(({ id }) => id);
  expect(LUGARES_NA_CAPA.filter(({ id }) => !ids.includes(id))).toEqual([]);
});
