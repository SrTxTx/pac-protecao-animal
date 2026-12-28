import { describe, expect, it } from 'vitest';
import { VETORES } from '../../dominio/comando';
import { criarDesafio } from '../../dominio/desafios';
import type { TipoDeDesafio } from '../../dominio/desafios';
import { lerCenaDoDesafio } from './acontecimentos-da-cena';
import type { CenaDoDesafio } from './acontecimentos-da-cena';

const CENA_DE_CADA_MINIGAME: readonly (readonly [TipoDeDesafio, CenaDoDesafio['tipo']])[] = [
  ['esquiva', 'barulhos'], ['escudo', 'escudo'], ['ritmo', 'coracao'], ['melodia', 'melodia'],
  ['voz', 'voz'], ['equilibrio', 'vento'], ['folhas', 'folhas'], ['respiracao', 'respiro']
];

function acompanhar(tipo: TipoDeDesafio, duracao: number): readonly (CenaDoDesafio | undefined)[] {
  const desafio = criarDesafio(tipo, 0);
  return Array.from({ length: Math.ceil(duracao / 16) }, () => {
    desafio.avancar(16, { segurando: true, direcao: VETORES.direita });
    return lerCenaDoDesafio(desafio);
  });
}

describe('lerCenaDoDesafio', () => {
  it.each(CENA_DE_CADA_MINIGAME)('%s leva "%s" para a cena', (tipo, cena) => {
    expect(acompanhar(tipo, 100).at(-1)?.tipo).toBe(cena);
  });

  it.each(['agua', 'descida', 'carinho'] as const)('%s já acontece no corpo da pessoa e não pede nada a mais', tipo => {
    expect(acompanhar(tipo, 100).at(-1)).toBeUndefined();
  });

  it('os barulhos do escudo andam em direção ao animal sem passar dele', () => {
    const avancos = acompanhar('escudo', 6000).flatMap(cena => (cena?.tipo === 'escudo' ? cena.noCaminho.map(({ avanco }) => avanco) : []));
    expect(avancos.length).toBeGreaterThan(10);
    expect(Math.min(...avancos)).toBeGreaterThan(0);
    expect(Math.max(...avancos)).toBeLessThan(1.2);
  });
});
