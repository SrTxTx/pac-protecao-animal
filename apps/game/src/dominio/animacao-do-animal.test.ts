import { describe, expect, it } from 'vitest';
import { AnimacaoDoAnimal, escolherQuadroPelaDistancia, medirCicloDaMarcha } from './animacao-do-animal';
import { ATITUDES_DO_ANIMAL, INICIO_DA_VIRADA, ORDEM_DAS_ATITUDES, planejarPassagem } from './atitudes-do-animal';

const LARGURA = 48;
const semSorte = (): number => 0;

function listarQuadros(animacao: AnimacaoDoAnimal, atitude: 'emPe' | 'sentado' | 'andando', vezes: number, percorrido = 0): readonly number[] {
  return Array.from({ length: vezes }, () => {
    animacao.avancar(16, atitude, percorrido);
    return animacao.quadro;
  });
}

describe('folha de quadros do animal', () => {
  it('distribui as atitudes em sequência, sem sobrepor nem deixar buraco', () => {
    const fim = ORDEM_DAS_ATITUDES.reduce((esperado, atitude) => {
      const { inicio, inicioDaPassagem, passagem } = ATITUDES_DO_ANIMAL[atitude];
      expect(inicio).toBe(esperado);
      return inicioDaPassagem + passagem;
    }, 0);
    expect(fim).toBe(INICIO_DA_VIRADA);
  });
});

describe('quadro pela distância', () => {
  it('avança com o chão percorrido e fecha o ciclo sem pular quadro', () => {
    const quadros = Array.from({ length: 24 }, (_, passo) => escolherQuadroPelaDistancia(passo, 24, 12));
    expect(quadros).toEqual([0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11]);
    expect(escolherQuadroPelaDistancia(24, 24, 12)).toBe(0);
  });

  it('não mexe as patas de quem não sai do lugar', () => {
    const animacao = new AnimacaoDoAnimal('andando', LARGURA, semSorte);
    expect(new Set(listarQuadros(animacao, 'andando', 60)).size).toBe(1);
  });

  it('dá passadas menores para animal menor', () => {
    expect(medirCicloDaMarcha('andando', 39)).toBeLessThan(medirCicloDaMarcha('andando', 55));
  });
});

describe('passagem entre posturas', () => {
  it('levanta desfazendo os mesmos quadros com que sentou', () => {
    expect(planejarPassagem('sentado', 'emPe')).toEqual([...planejarPassagem('emPe', 'sentado')].reverse());
  });

  it('passa por sentar antes de deitar', () => {
    expect(planejarPassagem('emPe', 'deitado')).toEqual([...planejarPassagem('emPe', 'sentado'), ...planejarPassagem('sentado', 'deitado')]);
  });

  it('mostra a passagem inteira antes da nova postura', () => {
    const animacao = new AnimacaoDoAnimal('emPe', LARGURA, semSorte);
    const vistos = [...new Set(listarQuadros(animacao, 'sentado', 12))];
    expect(vistos).toEqual([...planejarPassagem('emPe', 'sentado'), ATITUDES_DO_ANIMAL.sentado.inicio]);
  });
});
