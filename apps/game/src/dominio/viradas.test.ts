import { describe, expect, it } from 'vitest';
import { ATITUDES_DO_ANIMAL, INICIO_DAS_VISTAS, ORDEM_DAS_ATITUDES, TOTAL_DE_QUADROS_DO_ANIMAL } from './atitudes-do-animal';
import { GiroDoAnimal } from './giro-do-animal';
import { ViradaDePerfil } from './virada-de-perfil';
import { escolherQuadroDaVista, escolherVista, VISTAS_DESENHADAS } from './vistas-do-animal';

const QUADRO = 16;
const passar = (vezes: number, fazer: () => void): void => { for (let vez = 0; vez < vezes; vez++) fazer(); };

describe('escolherVista', () => {
  it('mostra o animal de frente quando desce, de costas quando sobe e de lado quando atravessa', () => {
    expect(escolherVista({ x: 0, y: 40 }, 'lado')).toBe('frente');
    expect(escolherVista({ x: 0, y: -40 }, 'lado')).toBe('costas');
    expect(escolherVista({ x: 40, y: 5 }, 'frente')).toBe('lado');
  });

  it('não fica trocando de vista quando o caminho é bem na diagonal', () => {
    expect(escolherVista({ x: 40, y: 40 }, 'lado')).toBe('lado');
    expect(escolherVista({ x: 40, y: 40 }, 'frente')).toBe('frente');
  });
});

it('cada quadro das vistas fica no espaço reservado para elas na folha', () => {
  const andares = ORDEM_DAS_ATITUDES.filter(atitude => ATITUDES_DO_ANIMAL[atitude].unidadesPorCiclo > 0);
  const quadros = VISTAS_DESENHADAS.flatMap(vista => andares.flatMap(atitude => [0, 0.5, 0.999].map(fracao => INICIO_DAS_VISTAS + escolherQuadroDaVista(vista, atitude, fracao))));
  quadros.forEach(quadro => {
    expect(quadro).toBeGreaterThanOrEqual(INICIO_DAS_VISTAS);
    expect(quadro).toBeLessThan(TOTAL_DE_QUADROS_DO_ANIMAL);
  });
});

describe('GiroDoAnimal', () => {
  it('passa pelo perfil estreito ao virar de lado para costas', () => {
    const giro = new GiroDoAnimal(false, false);
    giro.virarPara({ x: 0, y: -50 });
    giro.avancar(QUADRO, true);
    expect(giro.trocandoDeVista).toBe(true);
    passar(12, () => giro.avancar(QUADRO, true));
    expect(giro).toMatchObject({ vista: 'costas', girando: false, espelhado: false });
  });

  it('volta para o lado quando a pose só existe de perfil', () => {
    const giro = new GiroDoAnimal(true, false);
    giro.virarPara({ x: 0, y: 50 });
    passar(12, () => giro.avancar(QUADRO, true));
    passar(12, () => giro.avancar(QUADRO, false));
    expect(giro).toMatchObject({ vista: 'lado', espelhado: true });
  });

  it('vira de uma vez quando a pessoa pede menos movimento', () => {
    const giro = new GiroDoAnimal(false, true);
    giro.virarPara({ x: 0, y: 50 });
    giro.avancar(QUADRO, true);
    expect(giro).toMatchObject({ vista: 'frente', girando: false });
  });
});

describe('ViradaDePerfil', () => {
  it('estreita no meio e só então espelha o desenho', () => {
    const virada = new ViradaDePerfil(false);
    const larguras: number[] = [];
    passar(14, () => { virada.avancar(QUADRO, true); larguras.push(virada.largura); });
    expect(Math.min(...larguras)).toBeLessThan(0.5);
    expect(virada).toMatchObject({ espelhado: true, largura: 1 });
  });

  it('vira de uma vez com menos movimento', () => {
    const virada = new ViradaDePerfil(true);
    virada.avancar(QUADRO, true);
    expect(virada).toMatchObject({ espelhado: true, largura: 1 });
  });
});

it('quem vira devagar gasta o tempo pedido para passar de um lado ao outro', () => {
  const virada = new ViradaDePerfil(false, 320);
  passar(9, () => virada.avancar(QUADRO, true));
  expect(virada.espelhado).toBe(false);
  passar(3, () => virada.avancar(QUADRO, true));
  expect(virada).toMatchObject({ espelhado: true });
  expect(virada.largura).toBeLessThan(0.6);
  passar(10, () => virada.avancar(QUADRO, true));
  expect(virada.largura).toBe(1);
});
