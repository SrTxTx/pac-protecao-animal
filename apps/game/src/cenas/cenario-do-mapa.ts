import type Phaser from 'phaser';
import { TILE } from '../arte/mapa/cores';
import { MODELOS } from '../arte/mapa/modelos';
import { listarObjetos } from '../arte/mapa/objetos-da-zona';
import type { Zona } from '../conteudo/esquema-da-zona';
import { CoberturasDoMapa } from './coberturas-do-mapa';
import { texturaDoChao, texturaDoObjeto } from './texturas';
import { VidaDoMapa } from './vida-do-mapa';

export interface CenarioDoMapa {
  readonly vida: VidaDoMapa;
  readonly coberturas: CoberturasDoMapa;
}

export function montarCenario(cena: Phaser.Scene, zona: Zona): CenarioDoMapa {
  cena.add.image(0, 0, texturaDoChao(zona.id)).setOrigin(0).setDepth(-1);
  const objetos = listarObjetos(zona).map(objeto => ({ ...objeto, imagem: cena.add.image(objeto.x, objeto.y, texturaDoObjeto(objeto.tipo)).setOrigin(0, 1).setDepth(objeto.y) }));
  const plantas = objetos.filter(({ tipo }) => MODELOS[tipo].balanco).map(({ imagem }) => imagem.setFrame(0));
  cena.cameras.main.setBounds(0, 0, zona.colunas * TILE, zona.linhas * TILE);
  const vida = new VidaDoMapa(cena, zona, plantas, objetos.filter(({ tipo }) => tipo === 'poste'));
  return { vida, coberturas: new CoberturasDoMapa(objetos) };
}
