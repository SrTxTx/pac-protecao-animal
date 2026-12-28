import { describe, expect, it } from 'vitest';
import { DesafioDeCarinho } from './carinho';
import type { EspecieAcariciada, ReacaoAoToque } from './carinho';
import { SEM_DIRECAO, VETORES } from './comando';
import type { Sentido } from './comando';

const QUADRO = 16;

function tocar(especie: EspecieAcariciada, sentido: Sentido): ReacaoAoToque | undefined {
  const desafio = new DesafioDeCarinho(especie);
  desafio.avancar(QUADRO, { segurando: false, direcao: VETORES[sentido] });
  return desafio.reacao;
}

describe('onde cada animal gosta de carinho', () => {
  it('gato gosta no rosto e nas costas, mas não na barriga', () => {
    expect([tocar('Gato', 'cima'), tocar('Gato', 'esquerda'), tocar('Gato', 'baixo')]).toEqual(['gosta', 'gosta', 'incomoda']);
  });

  it('cachorro gosta no peito e nas costas, mas não em cima da cabeça', () => {
    expect([tocar('Cão', 'baixo'), tocar('Cão', 'esquerda'), tocar('Cão', 'cima')]).toEqual(['gosta', 'gosta', 'incomoda']);
  });

  it('a mão perto do focinho serve para cheirar', () => {
    expect([tocar('Gato', 'direita'), tocar('Cão', 'direita')]).toEqual(['cheira', 'cheira']);
  });

  it('sem apertar nada, a mão não toca no animal', () => {
    const desafio = new DesafioDeCarinho();
    desafio.avancar(QUADRO, { segurando: false, direcao: SEM_DIRECAO });
    expect(desafio).toMatchObject({ lugar: undefined, reacao: undefined, fazendoCarinho: false });
  });

  it('antes de cheirar a mão, o carinho ainda não conta', () => {
    const desafio = new DesafioDeCarinho();
    for (let quadro = 0; quadro < 300; quadro++) desafio.avancar(QUADRO, { segurando: false, direcao: VETORES.baixo });
    expect(desafio).toMatchObject({ humor: 'cheirando', progresso: 0 });
  });
});
