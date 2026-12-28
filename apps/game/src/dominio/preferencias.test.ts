import { describe, expect, it } from 'vitest';
import { contarLetrasEscritas, ESCALA_DO_TEXTO, LETRAS_POR_SEGUNDO, TAMANHOS_DO_TEXTO } from './preferencias';

describe('contarLetrasEscritas', () => {
  it('escreve conforme o tempo passa', () => {
    expect([0, 500, 1000].map(decorrido => contarLetrasEscritas(decorrido, 24, 100))).toEqual([0, 12, 24]);
  });

  it('nunca passa do fim do texto', () => {
    expect(contarLetrasEscritas(60_000, 60, 40)).toBe(40);
  });

  it('mostra tudo desde o primeiro instante quando a pessoa pede na hora', () => {
    expect(contarLetrasEscritas(0, LETRAS_POR_SEGUNDO.naHora, 40)).toBe(40);
  });
});

it('cada tamanho de texto é maior que o anterior', () => {
  const escalas = TAMANHOS_DO_TEXTO.map(tamanho => ESCALA_DO_TEXTO[tamanho]);
  expect(escalas).toEqual([...new Set(escalas)].sort((a, b) => a - b));
});
