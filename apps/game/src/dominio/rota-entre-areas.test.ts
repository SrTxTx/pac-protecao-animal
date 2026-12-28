import { describe, expect, it } from 'vitest';
import { acharProximaArea } from './rota-entre-areas';

const LIGACOES: Readonly<Record<string, readonly string[]>> = {
  praia: ['vila', 'morro'],
  vila: ['praia', 'mercado'],
  mercado: ['vila', 'estacao'],
  morro: ['praia', 'estacao'],
  estacao: ['morro', 'mercado'],
  ilha: []
};
const acharNoMapa = (origem: string, destino: string) => acharProximaArea(origem, destino, area => LIGACOES[area] ?? []);

describe('rota entre áreas', () => {
  it('vai direto quando a área é vizinha', () => {
    expect(acharNoMapa('praia', 'vila')).toBe('vila');
  });

  it('começa pelo caminho mais curto, mesmo que ele não seja o primeiro da lista', () => {
    expect(acharNoMapa('praia', 'estacao')).toBe('morro');
  });

  it('não indica passo nenhum para quem já chegou', () => {
    expect(acharNoMapa('praia', 'praia')).toBeUndefined();
  });

  it('não indica passo nenhum quando não há caminho', () => {
    expect(acharNoMapa('praia', 'ilha')).toBeUndefined();
  });
});
