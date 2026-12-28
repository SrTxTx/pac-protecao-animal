export interface NotaMusical {
  readonly altura: string | undefined;
  readonly tempos: number;
}

const SEMITONS: Readonly<Record<string, number>> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ACIDENTES: Readonly<Record<string, number>> = { '#': 1, b: -1, '': 0 };
const TERCA = { maior: 4, menor: 3 };
const QUINTA = 7;
const OITAVA = 12;
const LA_CENTRAL = { frequencia: 440, semitom: 57 };
const OITAVA_DO_ACORDE = 3;

export function contarSemitons(altura: string): number {
  const [, letra = '', acidente = '', oitava = ''] = /^([A-G])([#b]?)(\d)$/.exec(altura) ?? [];
  const base = SEMITONS[letra];
  if (base === undefined) throw new Error(`Nota "${altura}" não existe: use letra, acidente e oitava, como "F#4"`);
  return base + (ACIDENTES[acidente] ?? 0) + Number(oitava) * OITAVA;
}

export const converterEmFrequencia = (semitons: number): number => LA_CENTRAL.frequencia * 2 ** ((semitons - LA_CENTRAL.semitom) / OITAVA);

export function lerCompasso(compasso: string): readonly NotaMusical[] {
  return compasso.split(' ').map(trecho => {
    const [altura = '', tempos = ''] = trecho.split(':');
    return { altura: altura === 'r' ? undefined : altura, tempos: Number(tempos) };
  });
}

export function abrirAcorde(acorde: string): readonly number[] {
  const menor = acorde.endsWith('m');
  const fundamental = contarSemitons(`${menor ? acorde.slice(0, -1) : acorde}${OITAVA_DO_ACORDE}`);
  return [fundamental, fundamental + QUINTA, fundamental + OITAVA, fundamental + OITAVA + (menor ? TERCA.menor : TERCA.maior)];
}
