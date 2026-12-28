import { describe, expect, it } from 'vitest';
import type { ComandoDoJogador } from './comando';
import { converterEmPatinhas } from './desafios';
import type { Ponto } from './deslocamento';
import { ARENA, DesafioDeEsquiva, moverSusto, PADROES } from './esquiva';

const QUADRO = 16;
const PARADO: Ponto = { x: 0, y: 0 };
const DIRECOES: readonly Ponto[] = [-1, 0, 1].flatMap(x => [-1, 0, 1].map(y => ({ x, y })));
const mover = (direcao: Ponto): ComandoDoJogador => ({ segurando: false, direcao });
const INSTANTES = [0.1, 0.25, 0.4, 0.6, 0.8];

function jogar(rodada: number, decidir: (desafio: DesafioDeEsquiva) => Ponto): DesafioDeEsquiva {
  const desafio = new DesafioDeEsquiva(rodada);
  desafio.avancar(QUADRO, mover({ x: 1, y: 0 }));
  while (!desafio.concluido) desafio.avancar(QUADRO, mover(decidir(desafio)));
  return desafio;
}

function medirFolga({ coracao, sustos }: DesafioDeEsquiva, direcao: Ponto): number {
  const folgas = INSTANTES.flatMap(instante => {
    const x = Math.max(4, Math.min(ARENA.largura - 4, coracao.x + direcao.x * 50 * instante));
    const y = Math.max(4, Math.min(ARENA.altura - 4, coracao.y + direcao.y * 50 * instante));
    return sustos.map(susto => moverSusto(susto, instante)).map(susto => Math.hypot(x - susto.x, y - susto.y));
  });
  return Math.min(16, ...folgas) - Math.hypot(coracao.x + direcao.x * 9 - ARENA.largura * 0.7, coracao.y + direcao.y * 9 - ARENA.altura / 2) * 0.02;
}

const desviar = (desafio: DesafioDeEsquiva): Ponto =>
  DIRECOES.reduce((melhor, direcao) => (medirFolga(desafio, direcao) > medirFolga(desafio, melhor) ? direcao : melhor), PARADO);

describe('desafio de esquiva', () => {
  it.each(PADROES.map((_, rodada) => rodada))('o padrão %i pode ser vencido com três patinhas', rodada => {
    expect(converterEmPatinhas(jogar(rodada, desviar).nota)).toBe(3);
  });

  it.each(PADROES.map((_, rodada) => rodada))('o padrão %i alcança quem fica parado', rodada => {
    expect(jogar(rodada, () => PARADO).erros).toBeGreaterThan(0);
  });

  it('espera o primeiro movimento para começar', () => {
    const desafio = new DesafioDeEsquiva();
    for (let quadro = 0; quadro < 1000; quadro++) desafio.avancar(QUADRO, mover(PARADO));
    expect(desafio).toMatchObject({ esperandoComecar: true, progresso: 0, erros: 0 });
  });

  it('mantém o coração dentro da caixa', () => {
    const { coracao } = jogar(0, () => ({ x: 1, y: 1 }));
    expect(coracao.x).toBeLessThan(ARENA.largura);
    expect(coracao.y).toBeLessThan(ARENA.altura);
  });
});
