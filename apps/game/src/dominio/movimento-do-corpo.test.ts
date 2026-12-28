import { describe, expect, it } from 'vitest';
import { dobrarArticulacao } from './articulacao';
import { ANDANDO, Caminhada } from './caminhada';
import { percorrerCiclo } from './ciclo-do-passo';
import { Mola } from './mola';
import { PeNoChao, revezarPisadas } from './pe-no-chao';
import { acelerarEFrear } from './suavidade';
import { VidaEmRepouso } from './vida-em-repouso';

const QUADRO = 16;
const repetir = <Valor>(vezes: number, fazer: (indice: number) => Valor): readonly Valor[] => Array.from({ length: vezes }, (_, indice) => fazer(indice));

describe('mola', () => {
  it('arranca devagar, chega ao alvo e não passa dele quando é bem amortecida', () => {
    const mola = new Mola(0);
    const valores = repetir(90, () => mola.puxar(10, QUADRO, { rapidez: 9, amortecimento: 1 }));
    expect(valores[0]).toBeLessThan(0.5);
    expect(Math.max(...valores)).toBeLessThanOrEqual(10.01);
    expect(valores.at(-1)).toBeCloseTo(10, 1);
  });

  it('continua estável quando um quadro demora', () => {
    const mola = new Mola(0);
    const valores = repetir(60, () => mola.puxar(1, 60, { rapidez: 85, amortecimento: 1 }));
    expect(Math.max(...valores.map(Math.abs))).toBeLessThan(1.3);
  });
});

describe('percorrerCiclo', () => {
  it('leva o pé para trás em velocidade constante enquanto ele toca o chão', () => {
    const avancos = repetir(5, indice => percorrerCiclo((indice / 10) * Math.PI, 0.5).avanco);
    const passos = avancos.slice(1).map((avanco, indice) => avanco - (avancos[indice] ?? 0));
    passos.forEach(passo => expect(passo).toBeCloseTo(passos[0] ?? 0));
  });

  it('não deixa a pata escorregar quando o animal anda no ritmo cheio', () => {
    const escala = 0.68;
    const caminhada = new Caminhada(0, escala);
    repetir(60, () => caminhada.avancar(QUADRO, 1000));
    const noChao = (): number => caminhada.posicao + percorrerCiclo(caminhada.fase, 0.5).avanco * ANDANDO.passada * escala;
    while (((caminhada.fase / (Math.PI * 2)) % 1) > 0.05) caminhada.avancar(QUADRO, 1000);
    const inicio = noChao();
    repetir(8, () => caminhada.avancar(QUADRO, 1000));
    expect(noChao()).toBeCloseTo(inicio, 0);
  });
});

describe('PeNoChao', () => {
  it('só muda de lugar com o pé erguido', () => {
    const pe = new PeNoChao(0);
    pe.pisarEm(12);
    const quadros = repetir(20, () => {
      const antes = pe.x;
      pe.avancar(QUADRO);
      return { andou: pe.x - antes, elevacao: pe.elevacao };
    });
    expect(pe.x).toBe(12);
    quadros.filter(({ andou }) => andou > 1).forEach(({ elevacao }) => expect(elevacao).toBeGreaterThan(0));
  });

  it('nunca ergue ao mesmo tempo as duas patas do mesmo par', () => {
    const patas = repetir(4, () => new PeNoChao(0));
    const noAr = repetir(60, () => {
      revezarPisadas(patas, [8, 8, 8, 8], QUADRO, 2);
      return patas.map(({ pisando }) => pisando);
    });
    expect(noAr.some(([a, b, c, d]) => (a && c) || (b && d))).toBe(false);
    expect(patas.map(({ x }) => x)).toEqual([8, 8, 8, 8]);
  });
});

describe('dobrarArticulacao', () => {
  it('mantém o tamanho dos dois ossos', () => {
    const joelho = dobrarArticulacao({ x: 0, y: 0 }, { x: 4, y: 20 }, { superior: 13, inferior: 14, dobra: 1 });
    expect(Math.hypot(joelho.x, joelho.y)).toBeCloseTo(13);
    expect(Math.hypot(joelho.x - 4, joelho.y - 20)).toBeCloseTo(14);
  });
});

describe('acelerarEFrear', () => {
  it('começa em zero, termina em um e nunca volta', () => {
    const avancos = repetir(21, indice => acelerarEFrear(indice / 20, 0.3));
    expect([avancos[0], avancos.at(-1)]).toEqual([0, 1]);
    avancos.slice(1).forEach((avanco, indice) => expect(avanco).toBeGreaterThan(avancos[indice] ?? 0));
  });
});

describe('VidaEmRepouso', () => {
  it('pisca em intervalos diferentes', () => {
    const vida = new VidaEmRepouso(3);
    const inicios: number[] = [];
    repetir(4000, quadro => {
      const { comecos } = vida.piscada;
      vida.avancar(QUADRO);
      if (vida.piscada.comecos > comecos) inicios.push(quadro);
    });
    const pausas = inicios.slice(1).map((inicio, indice) => inicio - (inicios[indice] ?? 0));
    expect(new Set(pausas).size).toBeGreaterThan(pausas.length * 0.7);
  });
});
