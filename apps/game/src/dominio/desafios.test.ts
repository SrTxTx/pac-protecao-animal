import { describe, expect, it } from 'vitest';
import { SEM_DIRECAO } from './comando';
import type { ComandoDoJogador } from './comando';
import { converterEmPatinhas, DesafioDeAgua, DesafioDeDescida, DesafioDeRespiracao, DesafioDeVoz } from './desafios';
import type { Desafio } from './desafios';

const QUADRO = 16;
const LIMITE_DE_QUADROS = 5000;

type DesafioDeSegurar = Extract<Desafio, { tipo: 'respiracao' | 'voz' | 'agua' | 'descida' }>;

const segurar = (segurando: boolean): ComandoDoJogador => ({ segurando, direcao: SEM_DIRECAO });

function jogar<Tipo extends DesafioDeSegurar>(desafio: Tipo, decidir: (desafio: Tipo) => boolean): Tipo {
  for (let quadro = 0; quadro < LIMITE_DE_QUADROS && !desafio.concluido; quadro++) desafio.avancar(QUADRO, segurar(decidir(desafio)));
  return desafio;
}

describe('desafios de confiança', () => {
  it('dá três patinhas a quem respira no ritmo e uma a quem só segura', () => {
    expect(converterEmPatinhas(jogar(new DesafioDeRespiracao(), ({ inspirando }) => inspirando).nota)).toBe(3);
    expect(converterEmPatinhas(jogar(new DesafioDeRespiracao(), () => true).nota)).toBe(1);
  });

  it('dá três patinhas a quem mantém a voz calma', () => {
    const calma = jogar(new DesafioDeVoz(), ({ volume, faixa }) => volume < (faixa.inicio + faixa.fim) / 2);
    expect(calma.concluido).toBe(true);
    expect(converterEmPatinhas(calma.nota)).toBe(3);
  });

  it('não conclui a voz enquanto ela está alta demais', () => {
    expect(jogar(new DesafioDeVoz(), () => true)).toMatchObject({ concluido: false, nota: 0 });
  });

  it('dá três patinhas à água entre as linhas e uma à tigela transbordando', () => {
    expect(converterEmPatinhas(jogar(new DesafioDeAgua(), ({ nivel }) => nivel < 0.72).nota)).toBe(3);
    expect(converterEmPatinhas(jogar(new DesafioDeAgua(), () => true).nota)).toBe(1);
  });

  it('dá três patinhas a quem só se abaixa quando o cão não olha', () => {
    expect(converterEmPatinhas(jogar(new DesafioDeDescida(), ({ atencao }) => atencao !== 'olhando').nota)).toBe(3);
    expect(jogar(new DesafioDeDescida(), () => true).erros).toBeGreaterThan(0);
  });

  it.each([new DesafioDeRespiracao(), new DesafioDeVoz(), new DesafioDeAgua(), new DesafioDeDescida()])('$tipo espera o jogador, sem perder por demora', desafio => {
    for (let quadro = 0; quadro < LIMITE_DE_QUADROS; quadro++) desafio.avancar(QUADRO, segurar(false));
    expect(desafio.concluido).toBe(false);
  });
});
