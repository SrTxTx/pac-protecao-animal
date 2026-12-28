import { expect, it } from 'vitest';
import { FORMATO_DO_CODIGO } from '../../../../packages/shared/src/evento-de-aprendizagem';
import { acoesDeCuidado, casosDisponiveis, versaoConteudo } from './biblioteca';

it.each(casosDisponiveis.map(caso => [caso.id, caso] as const))('o servidor aceita todos os códigos do caso %s', (casoId, caso) => {
  const decisoes = 'decisoes' in caso ? caso.decisoes : [];
  const reacoes = caso.tipo === 3 ? caso.reacao.decisoes : [];
  const itens = caso.tipo === 2 ? caso.pontos : caso.tipo === 4 ? caso.cartoes : [];
  const codigos = [...acoesDeCuidado, ...decisoes, ...reacoes, ...itens].map(({ id }) => id);
  expect(casoId).toMatch(/^C\d{2}$/);
  expect(codigos.filter(codigo => !FORMATO_DO_CODIGO.test(codigo))).toEqual([]);
});

it('a versão do conteúdo segue o formato combinado', () => {
  expect(versaoConteudo).toMatch(/^\d{1,3}\.\d{1,3}\.\d{1,3}$/);
});
