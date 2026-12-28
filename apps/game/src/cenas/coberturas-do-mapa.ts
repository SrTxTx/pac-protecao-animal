import type Phaser from 'phaser';
import { MODELOS } from '../arte/mapa/modelos';
import type { ObjetoNoMapa } from '../arte/mapa/objetos-da-zona';
import type { TipoDeObjeto } from '../conteudo/esquema-da-zona';
import { aproximarOpacidade, escondeOCorpo, medirCorpoEmPe, OPACIDADE_AO_REVELAR } from '../dominio/cobertura';
import type { ObjetoAlto } from '../dominio/cobertura';
import type { Ponto, Retangulo } from '../dominio/deslocamento';

export interface ObjetoDesenhado extends ObjetoNoMapa {
  readonly imagem: Phaser.GameObjects.Image;
}

interface Cobertura {
  readonly objeto: ObjetoAlto;
  readonly imagem: Phaser.GameObjects.Image;
  escondendo: boolean;
}

const CASA: readonly Retangulo[] = [{ x: 8, y: 12, largura: 184, altura: 156 }];
const LOJA: readonly Retangulo[] = [{ x: 4, y: 10, largura: 152, altura: 138 }];
const CONTEINER: readonly Retangulo[] = [{ x: 0, y: 0, largura: 104, altura: 56 }];
const COPA: readonly Retangulo[] = [{ x: 14, y: 14, largura: 76, altura: 62 }];

const SILHUETAS: Readonly<Partial<Record<TipoDeObjeto, readonly Retangulo[]>>> = {
  igreja: [{ x: 14, y: 24, largura: 50, altura: 132 }, { x: 224, y: 24, largura: 50, altura: 132 }, { x: 8, y: 156, largura: 272, altura: 174 }],
  museu: [{ x: 8, y: 24, largura: 336, altura: 146 }],
  sede: [{ x: 8, y: 12, largura: 240, altura: 164 }],
  casaAzul: CASA, casaRosa: CASA, casaVerde: CASA, casaAmarela: CASA,
  lojaAmarela: LOJA, lojaAzul: LOJA, lojaRosa: LOJA,
  galpao: [{ x: 4, y: 20, largura: 280, altura: 150 }],
  fabrica: [{ x: 38, y: 0, largura: 20, altura: 92 }, { x: 72, y: 0, largura: 32, altura: 92 }, { x: 4, y: 92, largura: 232, altura: 158 }],
  conteinerVermelho: CONTEINER, conteinerAzul: CONTEINER, conteinerVerde: CONTEINER,
  caixaDagua: [{ x: 4, y: 8, largura: 64, altura: 58 }],
  vagao: [{ x: 0, y: 0, largura: 176, altura: 64 }],
  caminhao: [{ x: 0, y: 4, largura: 132, altura: 60 }],
  pilar: [{ x: 0, y: 0, largura: 40, altura: 83 }],
  pontoDeOnibus: [{ x: 6, y: 0, largura: 84, altura: 60 }],
  tendaDaAdocao: [{ x: 6, y: 6, largura: 116, altura: 98 }],
  quiosque: [{ x: 14, y: 10, largura: 100, altura: 40 }, { x: 24, y: 70, largura: 80, altura: 42 }],
  coreto: [{ x: 14, y: 18, largura: 100, altura: 113 }],
  arvore: COPA, ipe: COPA,
  araucaria: [{ x: 14, y: 20, largura: 92, altura: 60 }]
};

export function medirObjetoAlto({ tipo, x, y }: ObjetoNoMapa): ObjetoAlto | undefined {
  const topo = y - MODELOS[tipo].altura;
  const silhueta = SILHUETAS[tipo]?.map(parte => ({ ...parte, x: x + parte.x, y: topo + parte.y }));
  return silhueta && { chao: y, silhueta };
}

export class CoberturasDoMapa {
  private readonly coberturas: readonly Cobertura[];

  constructor(objetos: readonly ObjetoDesenhado[]) {
    this.coberturas = objetos.flatMap(({ imagem, ...objetoNoMapa }) => {
      const objeto = medirObjetoAlto(objetoNoMapa);
      return objeto ? [{ objeto, imagem, escondendo: false }] : [];
    });
  }

  revelar(jogador: Ponto, intervalo: number): void {
    const corpo = medirCorpoEmPe(jogador);
    this.coberturas.forEach(cobertura => {
      cobertura.escondendo = escondeOCorpo(cobertura.objeto, corpo, cobertura.escondendo);
      ajustarOpacidade(cobertura, intervalo);
    });
  }
}

function ajustarOpacidade({ imagem, escondendo }: Cobertura, intervalo: number): void {
  const desejada = escondendo ? OPACIDADE_AO_REVELAR : 1;
  if (imagem.alpha !== desejada) imagem.setAlpha(aproximarOpacidade(imagem.alpha, desejada, intervalo));
}
