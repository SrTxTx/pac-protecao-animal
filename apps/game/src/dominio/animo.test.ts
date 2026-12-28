import { describe, expect, it } from 'vitest';
import { Animo } from './animo';
import type { AndamentoDoDesafio } from './animo';

const QUADRO = 16;
const NEUTRO: AndamentoDoDesafio = { progresso: 0.5, nota: 1, acertou: false, errou: false, bem: false };

function viver(animo: Animo, duracao: number, andamento = NEUTRO): Animo {
  for (let tempo = 0; tempo < duracao; tempo += QUADRO) {
    animo.acompanhar(andamento, QUADRO);
    animo.avancar(QUADRO);
  }
  return animo;
}

describe('Animo', () => {
  it('solta o corpo aos poucos conforme o desafio avança', () => {
    const inicio = viver(new Animo(), 2000, { ...NEUTRO, progresso: 0.1 }).soltura;
    const fim = viver(new Animo(), 2000, { ...NEUTRO, progresso: 1 }).soltura;
    expect(fim).toBeGreaterThan(inicio + 0.3);
  });

  it('solta mais quando os acertos vêm em sequência', () => {
    const animo = new Animo();
    [1, 2, 3, 4].forEach(() => animo.acompanhar({ ...NEUTRO, acertou: true }, QUADRO));
    expect(viver(animo, 1500).soltura).toBeGreaterThan(viver(new Animo(), 1500).soltura + 0.15);
  });

  it('encolhe depressa no erro e se recupera devagar', () => {
    const animo = viver(new Animo(), 1000);
    animo.acompanhar({ ...NEUTRO, errou: true }, QUADRO);
    expect(viver(animo, 150).susto).toBeGreaterThan(0.9);
    expect(viver(animo, 700).susto).toBeGreaterThan(0.3);
    expect(viver(animo, 5000).susto).toBeLessThan(0.05);
  });

  it('estremece menos do que se assusta, e menos ainda quando já está solto', () => {
    const medirEstremecimento = (progresso: number): number => {
      const animo = viver(new Animo(), 3000, { ...NEUTRO, progresso });
      animo.estremecer();
      return viver(animo, 150).susto;
    };
    expect(medirEstremecimento(0)).toBeGreaterThan(medirEstremecimento(1));
    expect(medirEstremecimento(0)).toBeLessThan(0.5);
    expect(medirEstremecimento(1)).toBeGreaterThan(0);
  });

  it('dá sinais de alívio quando o jogador se mantém bem', () => {
    expect(viver(new Animo(), 1700, { ...NEUTRO, bem: true }).alivio).toBeGreaterThan(0.5);
    expect(viver(new Animo(), 1700).alivio).toBe(0);
  });
});
