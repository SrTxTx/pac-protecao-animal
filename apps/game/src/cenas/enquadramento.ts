import type Phaser from 'phaser';
import { MUNDO } from '../arte/entardecer/composicao';
import { rolarAteOsPes } from '../interface/espaco-do-cartao';
import type { Palco } from '../interface/palco';

const MARGEM = 38;
const SUAVIDADE = 0.09;

export class Enquadramento {
  private foco: number | undefined;
  private rolagem = 0;

  constructor(private readonly camera: Phaser.Cameras.Scene2D.Camera, private readonly palco: Palco) {}

  acompanhar(esquerda: number, direita: number): number {
    const { largura, altura, baseLivre } = this.palco.vista;
    const foco = prender((esquerda + direita + MARGEM) / 2, largura / 2, MUNDO.largura - largura / 2);
    const rolagem = rolarAteOsPes(altura, baseLivre);
    if (this.foco === undefined) this.rolagem = rolagem;
    this.foco = aproximar(this.foco ?? foco, foco);
    this.rolagem = Math.min(aproximar(this.rolagem, rolagem), Math.max(0, MUNDO.altura - altura));
    this.camera.setScroll(Math.round(this.foco - largura / 2), Math.round(this.rolagem));
    return this.foco;
  }
}

const aproximar = (atual: number, destino: number): number => (Math.abs(destino - atual) < 0.5 ? destino : atual + (destino - atual) * SUAVIDADE);
const prender = (valor: number, minimo: number, maximo: number): number => Math.max(minimo, Math.min(Math.max(minimo, maximo), valor));
