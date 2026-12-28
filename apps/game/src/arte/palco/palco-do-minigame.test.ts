import { describe, expect, it, vi } from 'vitest';
import type { CenaDoDesafio } from './acontecimentos-da-cena';
import { BarulhosDaRua } from './barulhos-da-rua';
import type { ElementoDaCena } from './elemento-da-cena';
import { FolhasNoChao } from './folhas-no-chao';
import type { MarcosDaCena } from './pincel-da-cena';
import { Sabia } from './sabia';
import { VentoNaCena } from './vento-na-cena';
import { VozDaPessoa } from './voz-da-pessoa';

const QUADRO = 16;
const MARCOS: MarcosDaCena = { animal: { x: 150, y: 360 }, boca: { x: 300, y: 250 }, peito: { x: 305, y: 290 }, chao: 400, esquerda: 0, direita: 480 };

interface Traco { readonly x: number; readonly y: number; readonly largura: number; readonly cor: string; readonly opacidade: number }

function passarTempo(elemento: ElementoDaCena, duracao: number, cena: CenaDoDesafio | undefined): void {
  for (let tempo = 0; tempo < duracao; tempo += QUADRO) elemento.avancar(QUADRO, cena, MARCOS);
}

function fotografar(elemento: ElementoDaCena): readonly Traco[] {
  const tracos: Traco[] = [];
  elemento.desenhar({ pintar: (x, y, largura, _altura, cor, opacidade = 1) => tracos.push({ x, y, largura, cor, opacidade }) }, MARCOS);
  return tracos;
}

const TODAS_AS_CENAS: readonly { readonly nome: string; readonly criar: () => ElementoDaCena; readonly cena: CenaDoDesafio }[] = [
  { nome: 'barulhos', criar: () => new BarulhosDaRua(() => undefined, true), cena: { tipo: 'barulhos', feitos: 1, ultimo: { origem: 'esquerda', som: 'trovao' } } },
  { nome: 'escudo', criar: () => new BarulhosDaRua(() => undefined, true), cena: { tipo: 'escudo', escudo: 'direita', noCaminho: [], barrados: 0 } },
  { nome: 'voz', criar: () => new VozDaPessoa(), cena: { tipo: 'voz', volume: 0.6, situacao: 'calma' } },
  { nome: 'sabiá', criar: () => new Sabia(), cena: { tipo: 'melodia', canto: 'cima', assobio: undefined } },
  { nome: 'vento', criar: () => new VentoNaCena(), cena: { tipo: 'vento', forca: 0.7 } },
  { nome: 'folhas', criar: () => new FolhasNoChao(), cena: { tipo: 'folhas', progresso: 0.2, pisadas: 0 } }
];

describe('palco do minigame', () => {
  it.each(TODAS_AS_CENAS)('$nome: aparece durante o minigame e some depois', ({ criar, cena }) => {
    const elemento = criar();
    expect(fotografar(elemento)).toHaveLength(0);
    passarTempo(elemento, 900, cena);
    expect(fotografar(elemento).length).toBeGreaterThan(0);
    passarTempo(elemento, 6000, undefined);
    expect(fotografar(elemento)).toHaveLength(0);
  });

  it.each(TODAS_AS_CENAS)('$nome: não se desenha em outro minigame', ({ criar }) => {
    const elemento = criar();
    passarTempo(elemento, 900, { tipo: 'coracao', acertos: 0 });
    expect(fotografar(elemento)).toHaveLength(0);
  });

  it('o barulho só chega ao animal depois de atravessar a cena', () => {
    const aoOuvir = vi.fn();
    const rua = new BarulhosDaRua(aoOuvir, true);
    const cena: CenaDoDesafio = { tipo: 'barulhos', feitos: 1, ultimo: { origem: 'esquerda', som: 'trovao' } };
    passarTempo(rua, 300, cena);
    expect(aoOuvir).not.toHaveBeenCalled();
    passarTempo(rua, 1500, cena);
    expect(aoOuvir).toHaveBeenCalledExactlyOnceWith('esquerda');
  });

  it('o clarão do trovão é suave e some para quem pede menos movimento', () => {
    const clarear = (comClarao: boolean): number[] => {
      const rua = new BarulhosDaRua(() => undefined, comClarao);
      passarTempo(rua, 280, { tipo: 'barulhos', feitos: 1, ultimo: { origem: 'cima', som: 'trovao' } });
      return fotografar(rua).filter(({ largura }) => largura === MARCOS.direita).map(({ opacidade }) => opacidade);
    };
    expect(clarear(true)).toHaveLength(1);
    expect(Math.max(...clarear(true))).toBeLessThan(0.2);
    expect(clarear(false)).toHaveLength(0);
  });

  it('a proteção fica do lado para onde o escudo está virado', () => {
    const mediaHorizontal = (escudo: 'esquerda' | 'direita'): number => {
      const rua = new BarulhosDaRua(() => undefined, true);
      passarTempo(rua, 900, { tipo: 'escudo', escudo, noCaminho: [], barrados: 0 });
      const tracos = fotografar(rua);
      return tracos.reduce((soma, { x }) => soma + x, 0) / tracos.length;
    };
    expect(mediaHorizontal('esquerda')).toBeLessThan(MARCOS.animal.x);
    expect(mediaHorizontal('direita')).toBeGreaterThan(MARCOS.animal.x);
  });

  it('o sabiá pousa entre o animal e a pessoa', () => {
    const sabia = new Sabia();
    passarTempo(sabia, 2000, { tipo: 'melodia', canto: undefined, assobio: undefined });
    fotografar(sabia).forEach(({ x }) => {
      expect(x).toBeGreaterThan(MARCOS.animal.x);
      expect(x).toBeLessThan(MARCOS.boca.x);
    });
  });

  it('cada pisada desmancha uma folha e solta pedaços', () => {
    const folhas = new FolhasNoChao();
    passarTempo(folhas, 1500, { tipo: 'folhas', progresso: 0.1, pisadas: 0 });
    const inteiras = fotografar(folhas).length;
    passarTempo(folhas, QUADRO, { tipo: 'folhas', progresso: 0.1, pisadas: 1 });
    const pedacos = fotografar(folhas).filter(({ largura }) => largura === 2);
    expect(pedacos.length).toBeGreaterThan(3);
    passarTempo(folhas, 1500, { tipo: 'folhas', progresso: 0.1, pisadas: 1 });
    expect(fotografar(folhas).length).toBeLessThan(inteiras);
  });
});
