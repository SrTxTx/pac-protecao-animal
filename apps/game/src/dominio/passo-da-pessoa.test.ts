import { describe, expect, it } from 'vitest';
import { GestosDaPessoa } from './gestos-da-pessoa';
import { PassoDaPessoa, VELOCIDADE_DA_PESSOA } from './passo-da-pessoa';

const andar = (passo: PassoDaPessoa, vezes: number, percorrido: number): void => {
  for (let vez = 0; vez < vezes; vez++) passo.avancar(percorrido, 16);
};

describe('passo da pessoa', () => {
  it('passa pelo meio passo ao sair e ao parar', () => {
    const passo = new PassoDaPessoa();
    expect(passo.situacao).toBe('parada');
    andar(passo, 2, 2.7);
    expect(passo.situacao).toBe('meioPasso');
    andar(passo, 10, 1);
    expect(passo.situacao).toBe('andando');
    andar(passo, 6, 0);
    expect(passo.situacao).toBe('meioPasso');
    andar(passo, 10, 0);
    expect(passo.situacao).toBe('parada');
  });

  it('corre quando vai depressa e volta a caminhar quando desacelera', () => {
    const passo = new PassoDaPessoa();
    andar(passo, 20, 2.7);
    expect(passo.situacao).toBe('correndo');
    andar(passo, 20, 1.2);
    expect(passo.situacao).toBe('andando');
  });

  it.each(['andando', 'correndo'] as const)('mostra o desenho certo na velocidade do jogador: %s', marcha => {
    const passo = new PassoDaPessoa();
    andar(passo, 40, (VELOCIDADE_DA_PESSOA[marcha] * 16) / 1000);
    expect(passo.situacao).toBe(marcha);
  });

  it('fica parada quando a parede impede de andar', () => {
    const passo = new PassoDaPessoa();
    andar(passo, 30, 0);
    expect(passo.situacao).toBe('parada');
  });
});

describe('gestos da pessoa', () => {
  it('acena uma vez e só volta a acenar depois de um bom tempo', () => {
    const gestos = new GestosDaPessoa(() => 0.5);
    gestos.acenar(100);
    expect(gestos.buscarGesto(120)).toBe('maoErguidaDentro');
    expect(gestos.buscarGesto(2000)).toBeUndefined();
    gestos.acenar(3000);
    expect(gestos.buscarGesto(3010)).toBeUndefined();
  });

  it('distrai-se de vez em quando e descansa entre os gestos', () => {
    const gestos = new GestosDaPessoa(() => 0);
    expect(gestos.buscarGesto(0)).toBeUndefined();
    expect(gestos.buscarGesto(2801)).toBe('olhandoParaUmLado');
    expect(gestos.buscarGesto(4000)).toBeUndefined();
  });
});
