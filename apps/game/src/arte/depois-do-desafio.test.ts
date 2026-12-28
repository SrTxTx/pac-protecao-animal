import { describe, expect, it } from 'vitest';
import { buscarAnimal } from '../conteudo/biblioteca';
import type { Patinhas } from '../dominio/desafios';
import { CorpoDaPessoaEmCena } from './corpo-da-pessoa-em-cena';
import { CorpoDoAnimalEmCena } from './corpo-do-animal-em-cena';

const PATINHAS: readonly Patinhas[] = [1, 2, 3];
const SERVINDO = { gesto: 'agachado', corpo: { objeto: { tipo: 'jarra', nivel: 1, despejando: false, entrega: 0 } }, andamento: { progresso: 1, nota: 1, acertou: false, errou: false, bem: true }, susto: false } as const;

function servirAgua(tempoDeResultado: number): CorpoDaPessoaEmCena {
  const pessoa = new CorpoDaPessoaEmCena(1, false);
  pessoa.acompanharDesafio(SERVINDO, 16);
  pessoa.comemorar(3);
  for (let tempo = 0; tempo < tempoDeResultado; tempo += 16) pessoa.avancar(16, { fase: 0 });
  return pessoa;
}

describe('depois do desafio', () => {
  it.each(PATINHAS)('com %i patinhas, o rosto volta ao sinal que o jogador vai observar', patinhas => {
    const animal = new CorpoDoAnimalEmCena(buscarAnimal('a_001'), 'orelhasBaixas', false, 1);
    const rostoDoSinal = animal.expressao;
    animal.comemorar(patinhas);
    for (let tempo = 0; tempo < 900; tempo += 16) animal.avancar(16, { andando: false });
    animal.voltarAoSinal();
    animal.avancar(16, { andando: false });
    expect(animal.expressao).toBe(rostoDoSinal);
  });

  it.each([300, 700, 1200])('a pessoa se levanta mesmo se o resultado fechar em %i ms', tempoDeResultado => {
    const pessoa = servirAgua(tempoDeResultado);
    pessoa.encerrarDesafio({ deixarTigela: true });
    expect(pessoa.gesto).toBe('parado');
  });
});
