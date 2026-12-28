import { describe, expect, it } from 'vitest';
import { iniciarJulgamento, jaAcertou, julgar, listarPendentes } from './julgamento';

const BAIRRO = { id: 'bairro', respostaCerta: 'anotar' };
const TELEFONE = { id: 'telefone', respostaCerta: 'proteger' };
const ITENS = [BAIRRO, TELEFONE];

describe('julgar', () => {
  it('guarda o acerto e tira o item dos pendentes', () => {
    const julgamento = julgar(iniciarJulgamento(), BAIRRO, 'anotar');
    expect(jaAcertou(julgamento, 'bairro')).toBe(true);
    expect(listarPendentes(julgamento, ITENS)).toEqual([TELEFONE]);
    expect(julgamento.tentativa).toBe(1);
  });

  it('conta mais uma tentativa no erro e deixa repetir', () => {
    const errou = julgar(iniciarJulgamento(), TELEFONE, 'anotar');
    expect(errou).toEqual({ acertados: [], tentativa: 2 });
    expect(listarPendentes(julgar(errou, TELEFONE, 'proteger'), ITENS)).toEqual([BAIRRO]);
  });

  it('ignora novas respostas de um item já acertado', () => {
    const certo = julgar(iniciarJulgamento(), BAIRRO, 'anotar');
    expect(julgar(certo, BAIRRO, 'proteger')).toBe(certo);
  });
});
