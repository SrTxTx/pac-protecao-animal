import { describe, expect, it } from 'vitest';
import { converterEmPatinhas, DesafioDeAgua, DesafioDeDescida, DesafioDeRespiracao, DesafioDeVoz } from './desafios';
import type { Desafio } from './desafios';
import type { DesafioDeEsquiva } from './esquiva';

const QUADRO = 16;
const LIMITE_DE_QUADROS = 5000;

type DesafioDeSegurar = Exclude<Desafio, DesafioDeEsquiva>;

function jogar<Tipo extends DesafioDeSegurar>(desafio: Tipo, decidir: (desafio: Tipo) => boolean): Tipo {
  for (let quadro = 0; quadro < LIMITE_DE_QUADROS && !desafio.concluido; quadro++) desafio.avancar(QUADRO, decidir(desafio));
  return desafio;
}

describe('desafios de confiança', () => {
  it('dá três patinhas a quem respira no ritmo e uma a quem só segura', () => {
    expect(converterEmPatinhas(jogar(new DesafioDeRespiracao(), ({ inspirando }) => inspirando).nota)).toBe(3);
    expect(converterEmPatinhas(jogar(new DesafioDeRespiracao(), () => true).nota)).toBe(1);
  });

  it('dá três patinhas a quem mantém a voz calma', () => {
    const calma = jogar(new DesafioDeVoz(), ({ volume }) => volume < 0.45);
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
    expect(jogar(new DesafioDeDescida(), () => true).sustos).toBeGreaterThan(0);
  });

  it.each([new DesafioDeRespiracao(), new DesafioDeVoz(), new DesafioDeAgua(), new DesafioDeDescida()])('$tipo espera o jogador, sem perder por demora', desafio => {
    for (let quadro = 0; quadro < LIMITE_DE_QUADROS; quadro++) desafio.avancar(QUADRO, false);
    expect(desafio.concluido).toBe(false);
  });
});
