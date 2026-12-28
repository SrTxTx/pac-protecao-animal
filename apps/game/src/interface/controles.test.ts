import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Controles } from './controles';

class TeclaUsada extends Event {
  readonly repeat = false;
  constructor(tipo: 'keydown' | 'keyup', readonly key: string) {
    super(tipo, { cancelable: true });
  }
}

describe('caminhar e correr pelo teclado', () => {
  let janela: EventTarget;
  let controles: Controles;
  const usar = (tipo: 'keydown' | 'keyup', tecla: string): boolean => janela.dispatchEvent(new TeclaUsada(tipo, tecla));

  beforeEach(() => {
    janela = new EventTarget();
    vi.stubGlobal('window', janela);
    controles = new Controles({ painelOcupado: () => false, janelaAberta: () => false, pausar: vi.fn() });
  });
  afterEach(() => void vi.unstubAllGlobals());

  it('caminha quando só a direção está apertada', () => {
    usar('keydown', 'ArrowRight');
    expect(controles.direcao).toEqual({ x: 1, y: 0 });
    expect(controles.correndo).toBe(false);
  });

  it('corre só enquanto o Shift está apertado, também com WASD', () => {
    usar('keydown', 'Shift');
    usar('keydown', 'D');
    expect(controles).toMatchObject({ correndo: true, direcao: { x: 1, y: 0 } });
    usar('keyup', 'Shift');
    expect(controles).toMatchObject({ correndo: false, direcao: { x: 1, y: 0 } });
    usar('keyup', 'd');
    expect(controles.direcao).toEqual({ x: 0, y: 0 });
  });

  it('não continua correndo depois de pausar ou trocar de janela', () => {
    usar('keydown', 'Shift');
    usar('keydown', 'p');
    expect(controles.correndo).toBe(false);
    usar('keydown', 'Shift');
    janela.dispatchEvent(new Event('blur'));
    expect(controles.correndo).toBe(false);
  });
});
