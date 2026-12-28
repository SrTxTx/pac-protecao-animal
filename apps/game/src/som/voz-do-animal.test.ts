import { describe, expect, it } from 'vitest';
import { Passadas } from './passadas';
import { VozDoAnimal } from './voz-do-animal';

function criarVoz(especie: 'Cão' | 'Gato') {
  const relogio = { agora: 0 };
  const ouvidos: string[] = [];
  const voz = new VozDoAnimal(efeito => void ouvidos.push(efeito), especie, 1, () => relogio.agora);
  return { ouvidos, relogio, voz };
}

describe('VozDoAnimal', () => {
  it('rosna uma vez quando o sinal aparece, e não a cada quadro', () => {
    const { ouvidos, voz } = criarVoz('Cão');
    for (let quadro = 0; quadro < 100; quadro++) voz.expressar('rosnando');
    expect(ouvidos).toEqual(['rosnado']);
  });

  it('espera um pouco antes de repetir a voz', () => {
    const { ouvidos, relogio, voz } = criarVoz('Cão');
    voz.expressar('encolhido');
    voz.expressar('recuando');
    relogio.agora = 3000;
    voz.expressar('encolhido');
    expect(ouvidos).toEqual(['choro', 'choro']);
  });

  it('fica em silêncio quando está calmo', () => {
    const { ouvidos, voz } = criarVoz('Gato');
    voz.expressar('relaxado');
    voz.expressar('farejando');
    expect(ouvidos).toEqual([]);
  });

  it('gato bufa e mia, não late', () => {
    const { ouvidos, voz } = criarVoz('Gato');
    voz.avisar();
    voz.festejar();
    expect(ouvidos).toEqual(['bufo', 'miado']);
  });
});

describe('Passadas', () => {
  const andar = (posicoes: readonly number[]): number => {
    const passadas = new Passadas(10);
    return posicoes.filter(x => passadas.pisou({ x, y: 0 })).length;
  };

  it('pisa a cada passada completa', () => {
    expect(andar([0, 4, 8, 12, 16, 20, 24])).toBe(2);
  });

  it('não pisa parado nem quando a pessoa muda de lugar de uma vez', () => {
    expect(andar([0, 0, 0, 500, 500])).toBe(0);
  });
});
