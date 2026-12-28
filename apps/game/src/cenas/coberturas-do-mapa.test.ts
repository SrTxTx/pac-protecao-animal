import type Phaser from 'phaser';
import { describe, expect, it } from 'vitest';
import { MODELOS, pintarModelo } from '../arte/mapa/modelos';
import type { TelaColorida } from '../arte/tela-colorida';
import type { TipoDeObjeto } from '../conteudo/esquema-da-zona';
import { escondeOCorpo, medirCorpoEmPe, OPACIDADE_AO_REVELAR } from '../dominio/cobertura';
import type { Ponto, Retangulo } from '../dominio/deslocamento';
import { CoberturasDoMapa, medirObjetoAlto } from './coberturas-do-mapa';

const TIPOS = Object.keys(MODELOS) as TipoDeObjeto[];
const PASSO = 6;
const QUASE_TUDO = 0.85;

function medirParteEscondida(tela: TelaColorida, { x, y, largura, altura }: Retangulo): number {
  let escondidos = 0;
  for (let dy = 0; dy < altura; dy++) for (let dx = 0; dx < largura; dx++) if (tela.lerCor(x + dx, y + dy)) escondidos++;
  return escondidos / (largura * altura);
}

function listarLugaresAtras(tipo: TipoDeObjeto): readonly Ponto[] {
  const { largura, altura, base } = MODELOS[tipo];
  const linhas = Array.from({ length: Math.ceil((altura - base.altura) / PASSO) }, (_, indice) => indice * PASSO);
  const colunas = Array.from({ length: Math.ceil(largura / PASSO) }, (_, indice) => indice * PASSO);
  return linhas.flatMap(y => colunas.map(x => ({ x, y })));
}

describe.each(TIPOS)('%s', tipo => {
  it('revela o jogador em todo lugar onde o desenho o esconderia', () => {
    const tela = pintarModelo(tipo);
    const objeto = medirObjetoAlto({ tipo, x: 0, y: MODELOS[tipo].altura });
    const some = listarLugaresAtras(tipo).map(medirCorpoEmPe).filter(corpo => medirParteEscondida(tela, corpo) >= QUASE_TUDO);
    expect(some.filter(corpo => !objeto || !escondeOCorpo(objeto, corpo, false))).toEqual([]);
  });
});

describe('CoberturasDoMapa', () => {
  const criarImagem = (): Phaser.GameObjects.Image => {
    const imagem = { alpha: 1, setAlpha: (alpha: number) => Object.assign(imagem, { alpha }) };
    return imagem as unknown as Phaser.GameObjects.Image;
  };

  it('deixa a casa translúcida só enquanto o jogador está atrás dela', () => {
    const imagem = criarImagem();
    const coberturas = new CoberturasDoMapa([{ tipo: 'casaAzul', x: 100, y: 400, imagem }]);
    coberturas.revelar({ x: 200, y: 320 }, 1000);
    expect(imagem.alpha).toBe(OPACIDADE_AO_REVELAR);
    coberturas.revelar({ x: 200, y: 440 }, 1000);
    expect(imagem.alpha).toBe(1);
  });

  it('deixa o poste como está', () => {
    const imagem = criarImagem();
    new CoberturasDoMapa([{ tipo: 'poste', x: 100, y: 400, imagem }]).revelar({ x: 110, y: 380 }, 1000);
    expect(imagem.alpha).toBe(1);
  });
});
