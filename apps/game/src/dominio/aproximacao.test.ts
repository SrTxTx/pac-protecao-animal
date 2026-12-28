import { describe, expect, it } from 'vitest';
import { Aproximacao } from './aproximacao';

const QUADRO = 16;
const comSoltura = (soltura: number) => ({ soltura, susto: 0, alivio: 0 });

function conviver(aproximacao: Aproximacao, soltura: number, quadros = 30): Aproximacao {
  for (let quadro = 0; quadro < quadros; quadro++) aproximacao.avancar(QUADRO, comSoltura(soltura));
  return aproximacao;
}

describe('Aproximacao', () => {
  it('só dá um passo quando o animal começa a se soltar', () => {
    expect(conviver(new Aproximacao(), 0.1).distancia).toBe(0);
    expect(conviver(new Aproximacao(), 0.3).distancia).toBeGreaterThan(0);
  });

  it('chega mais perto quanto mais solto e não passa de dois passos por minigame', () => {
    const umPasso = conviver(new Aproximacao(), 0.3).distancia;
    expect(conviver(new Aproximacao(), 1, 400).distancia).toBe(umPasso * 2);
  });

  it('recua um passo no erro sem ir além do lugar de onde saiu', () => {
    const aproximacao = conviver(new Aproximacao(), 1);
    const antes = aproximacao.distancia;
    aproximacao.recuar();
    expect(aproximacao.distancia).toBe(antes / 2);
    aproximacao.recuar();
    aproximacao.recuar();
    expect(aproximacao.distancia).toBe(0);
  });

  it('guarda o que já andou entre minigames e para no terceiro passo', () => {
    const aproximacao = conviver(new Aproximacao(), 0.3);
    const passo = aproximacao.distancia;
    for (let vez = 0; vez < 5; vez++) {
      aproximacao.encerrarVez();
      conviver(aproximacao, 1);
    }
    expect(aproximacao.distancia).toBe(passo * 3);
  });

  it('fica curioso ao dar o passo e a curiosidade passa', () => {
    const aproximacao = conviver(new Aproximacao(), 0.3, 40);
    expect(aproximacao.curiosidade).toBeGreaterThan(0.5);
    expect(conviver(aproximacao, 0.3, 120).curiosidade).toBe(0);
  });

  it('volta ao começo quando o caso recomeça', () => {
    const aproximacao = conviver(new Aproximacao(), 1);
    aproximacao.recomecar();
    expect(aproximacao.distancia).toBe(0);
  });
});
