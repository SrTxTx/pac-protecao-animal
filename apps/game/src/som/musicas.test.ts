import { describe, expect, it } from 'vitest';
import { MUSICAS } from './musicas';
import type { Musica } from './musicas';
import { abrirAcorde, contarSemitons, converterEmFrequencia, lerCompasso } from './partitura';

const OITAVA = 12;
const musicas = Object.entries(MUSICAS);
const comMelodia = musicas.filter(([, { melodias }]) => melodias.length);
const classe = (semitons: number): number => semitons % OITAVA;

function primeirasNotas({ acordes, melodias }: Musica) {
  return melodias.flatMap(melodia => melodia.map((compasso, indice) => ({ compasso, nota: lerCompasso(compasso)[0]?.altura, acorde: acordes[indice] ?? '' })));
}

describe('partitura', () => {
  it('afina o lá central em 440 Hz e dobra a cada oitava', () => {
    expect([converterEmFrequencia(contarSemitons('A4')), converterEmFrequencia(contarSemitons('A5'))]).toEqual([440, 880]);
  });

  it('entende sustenido e bemol', () => {
    expect(contarSemitons('F#4')).toBe(contarSemitons('F4') + 1);
    expect(contarSemitons('Bb4')).toBe(contarSemitons('B4') - 1);
  });

  it('avisa qual nota está errada', () => {
    expect(() => contarSemitons('H4')).toThrow('Nota "H4" não existe');
  });

  it('diferencia acorde maior de menor pela terça', () => {
    expect((abrirAcorde('A').at(-1) ?? 0) - (abrirAcorde('Am').at(-1) ?? 0)).toBe(1);
  });
});

describe('músicas', () => {
  it.each(comMelodia)('em "%s", cada compasso dura exatamente os seus tempos', (_, { tempos, melodias }) => {
    const duracoes = melodias.flat().map(compasso => lerCompasso(compasso).reduce((total, nota) => total + nota.tempos, 0));
    expect(new Set(duracoes)).toEqual(new Set([tempos]));
  });

  it.each(comMelodia)('em "%s", há um acorde para cada compasso', (_, { acordes, melodias }) => {
    expect(melodias.map(melodia => melodia.length)).toEqual(melodias.map(() => acordes.length));
  });

  it.each(comMelodia)('em "%s", a primeira nota de cada compasso pertence ao acorde ou é vizinha dele', (_, musica) => {
    const estranhas = primeirasNotas(musica).filter(({ nota, acorde }) => nota && !abrirAcorde(acorde).some(corda => [0, 2, 9, 10].includes(classe(contarSemitons(nota) - corda + OITAVA * 4))));
    expect(estranhas).toEqual([]);
  });

  it('a cena de risco não tem melodia', () => {
    expect(MUSICAS.risco.melodias).toEqual([]);
  });
});
