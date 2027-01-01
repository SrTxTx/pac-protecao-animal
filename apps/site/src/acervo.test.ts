import { describe, expect, it } from 'vitest';
import { animais, descobrirFase, montarAcervo, moradoresDaFujama, ordenarParaODia, passaNoFiltro, SEM_FILTRO } from './acervo';
import { LUGARES_NA_CAPA } from './capa';
import { CADASTRO_VAZIO } from './cadastro/esquema';
import type { Edicao, NovoAnimal } from './cadastro/esquema';

const daFujama = montarAcervo(moradoresDaFujama, CADASTRO_VAZIO);
const contar = (filtro: Partial<typeof SEM_FILTRO>): number => animais.filter(animal => passaNoFiltro(animal, { ...SEM_FILTRO, ...filtro })).length;

describe('acervo', () => {
  it('traz os 63 animais da FUJAMA, todos com foto', () => {
    expect(daFujama).toHaveLength(63);
    expect(daFujama.filter(({ foto }) => !foto)).toEqual([]);
  });

  it('encontra os 24 animais que precisam de cuidado especial', () => {
    expect(daFujama.filter(animal => passaNoFiltro(animal, { ...SEM_FILTRO, soCuidados: true }))).toHaveLength(24);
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

  it('todos abrem a lista uma vez antes de alguém repetir', () => {
    const primeiros = Array.from({ length: animais.length }, (_, dia) => ordenarParaODia(new Date(Date.UTC(2027, 0, 1 + dia)))[0]);
    expect(new Set(primeiros).size).toBe(animais.length);
  });
});

it('os animais da capa existem', () => {
  const ids = moradoresDaFujama.map(({ id }) => id);
  expect(LUGARES_NA_CAPA.filter(({ id }) => !ids.includes(id))).toEqual([]);
});

describe('cadastro da equipe', () => {
  const luna: NovoAnimal = { id: 'luna', nome: 'Luna', especie: 'Gato', sexo: 'fêmea', idade: '3 anos', peso: 4.5, porte: 'pequeno', temperamento: 'Dócil', cuidados: [], descricao: 'Gosta de colo', foto: 'luna.jpg', outrasFotos: [], cadastradoEm: '30/12/2026' };

  it('tira do site quem foi adotado e põe quem a equipe cadastrou', () => {
    const acervo = montarAcervo(moradoresDaFujama, { retirados: [{ id: 'chawli', em: '30/12/2026', motivo: 'adotado' }], novos: [luna], edicoes: {} });
    expect(acervo).toHaveLength(moradoresDaFujama.length);
    expect(acervo.some(({ id }) => id === 'chawli')).toBe(false);
    expect(acervo.at(-1)).toMatchObject({ id: 'luna', fase: 'adulto', cadastradoEm: '30/12/2026' });
    expect(acervo.at(-1)?.corpo).toBeUndefined();
  });

  it('também retira um animal cadastrado pela equipe', () => {
    const acervo = montarAcervo(moradoresDaFujama, { retirados: [{ id: 'luna', em: '31/12/2026', motivo: 'outro' }], novos: [luna], edicoes: {} });
    expect(acervo.some(({ id }) => id === 'luna')).toBe(false);
  });

  it('aplica a edição da equipe por cima da ficha da FUJAMA', () => {
    const edicao: Edicao = { nome: 'Chawli Maria', especie: 'Cão', sexo: 'fêmea', idade: '9 anos', peso: 18, porte: 'médio', temperamento: 'Calma', cuidados: ['visao'], descricao: '', outrasFotos: ['chawli-2.jpg'] };
    const acervo = montarAcervo(moradoresDaFujama, { retirados: [], novos: [], edicoes: { chawli: edicao } });
    expect(acervo.find(({ id }) => id === 'chawli')).toMatchObject({ nome: 'Chawli Maria', idade: '9 anos', fase: 'idoso', cuidados: ['visao'], foto: 'chawli.jpg' });
    expect(acervo.find(({ id }) => id === 'chawli')?.corpo).toBeDefined();
  });

  it('os animais da FUJAMA continuam com o desenho do jogo', () => {
    expect(daFujama.filter(({ corpo }) => !corpo)).toEqual([]);
  });
});
