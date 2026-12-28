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

  it('só libera o selo quando todos os casos da zona estão completos', () => {
    const progresso = new Progresso();
    progresso.completar('C01');
    progresso.descobrir('C02');
    expect(progresso.completouTodos(['C01', 'C02'])).toBe(false);
    progresso.completar('C02');
    expect(progresso.completouTodos(['C01', 'C02'])).toBe(true);
  });

  it('avisa cada caso uma única vez pelo rádio', () => {
    const progresso = new Progresso();
    expect(progresso.receberConvite('C02')).toBe(true);
    expect(progresso.receberConvite('C02')).toBe(false);
  });

  it('conta cada animal conhecido uma única vez', () => {
    const progresso = new Progresso();
    progresso.conhecer('ze');
    progresso.conhecer('ze');
    expect(progresso.contarConhecidos()).toBe(1);
    expect([progresso.conhece('ze'), progresso.conhece('presley')]).toEqual([true, false]);
  });
});

describe('partida guardada', () => {
  function jogarUmPouco(): Progresso {
    const progresso = new Progresso();
    Object.assign(progresso, { zonaAtual: 'beira', posicaoNoMapa: { x: 320, y: 480 }, apresentacaoVista: true });
    progresso.completar('C01');
    progresso.descobrir('C02');
    progresso.receberConvite('C02');
    progresso.registrarPatinhas('C01', 7);
    ['kibe', 'ze'].forEach(id => {
      progresso.conhecer(id);
      progresso.fazerAmizade(id);
      progresso.resgatar(id);
    });
    progresso.encontrarFamilia('ze');
    return progresso;
  }

  it('retoma tudo o que foi registrado', () => {
    const registro = jogarUmPouco().registrar();
    const retomado = new Progresso();
    retomado.retomar(registro);
    expect(retomado.registrar()).toEqual(registro);
    expect([retomado.zonaAtual, retomado.posicaoNoMapa, retomado.apresentacaoVista]).toEqual(['beira', { x: 320, y: 480 }, true]);
    expect([retomado.estadoDaFicha('C01'), retomado.estadoDaFicha('C02'), retomado.contarPatinhas()]).toEqual(['completa', 'descoberta', 7]);
    expect([retomado.listarNaFeira(), retomado.temFamilia('ze'), retomado.ehAmigo('kibe'), retomado.conhece('kibe')]).toEqual([['kibe'], true, true, true]);
    expect(retomado.receberConvite('C02')).toBe(false);
  });

  it('recomeça como uma partida nova', () => {
    const progresso = jogarUmPouco();
    progresso.recomecar();
    expect(progresso.registrar()).toEqual(new Progresso().registrar());
  });
});

describe('resgate e adoção', () => {
  it('a equipe só é chamada para quem já confia no jogador', () => {
    const progresso = new Progresso();
    progresso.chamarEquipe('kibe');
    expect(progresso.atenderChamado()).toBeUndefined();
    progresso.fazerAmizade('kibe');
    progresso.chamarEquipe('kibe');
    expect([progresso.atenderChamado(), progresso.atenderChamado()]).toEqual(['kibe', undefined]);
  });

  it('não chama a equipe de novo para quem já foi resgatado', () => {
    const progresso = new Progresso();
    progresso.fazerAmizade('kibe');
    progresso.resgatar('kibe');
    progresso.chamarEquipe('kibe');
    expect(progresso.atenderChamado()).toBeUndefined();
  });

  it('quem não confia no jogador não é levado à força', () => {
    const progresso = new Progresso();
    progresso.resgatar('kibe');
    expect(progresso.foiResgatado('kibe')).toBe(false);
  });

  it('só ganha família quem passou pelo resgate', () => {
    const progresso = new Progresso();
    progresso.encontrarFamilia('kibe');
    expect(progresso.temFamilia('kibe')).toBe(false);
    progresso.fazerAmizade('kibe');
    progresso.resgatar('kibe');
    expect(progresso.listarNaFeira()).toEqual(['kibe']);
    progresso.encontrarFamilia('kibe');
    expect([progresso.listarNaFeira(), progresso.contarResgatados(), progresso.contarAdotados()]).toEqual([[], 1, 1]);
  });
});
