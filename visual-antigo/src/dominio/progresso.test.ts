import { describe, expect, it } from 'vitest';
import { Progresso } from './progresso';

describe('Progresso', () => {
  it('descobre a ficha e depois a completa', () => {
    const progresso = new Progresso();
    expect(progresso.estadoDaFicha('C01')).toBe('desconhecida');
    progresso.descobrir('C01');
    expect(progresso.estadoDaFicha('C01')).toBe('descoberta');
    progresso.completar('C01');
    expect([progresso.contarDescobertas(), progresso.contarCompletas()]).toEqual([1, 1]);
  });

  it('guarda o melhor total de patinhas de cada caso', () => {
    const progresso = new Progresso();
    progresso.registrarPatinhas('C01', 8);
    progresso.registrarPatinhas('C01', 5);
    expect(progresso.contarPatinhas()).toBe(8);
  });

  it('não rebaixa uma ficha completa ao rever o caso', () => {
    const progresso = new Progresso();
    progresso.completar('C01');
    progresso.descobrir('C01');
    expect(progresso.estadoDaFicha('C01')).toBe('completa');
  });
});
