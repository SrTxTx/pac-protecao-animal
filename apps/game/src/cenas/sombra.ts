import type Phaser from 'phaser';
import { SOL } from '../arte/entardecer/composicao';
import { PROFUNDIDADE } from './ambiente';

const COR = 0x1c1230;
const ACHATAMENTO = 0.46;
const DISTANCIA_DO_SOL = 330;

export class Sombra {
  private readonly projetada: Phaser.GameObjects.Image;
  private readonly contato: Phaser.GameObjects.Ellipse;

  constructor(cena: Phaser.Scene, textura: string, private readonly chao: number, private readonly folgaDosPes: number, larguraDoContato: number) {
    this.projetada = cena.add.image(0, 0, textura).setOrigin(0.5, 0).setFlipY(true).setTintFill(COR).setAlpha(0.42);
    this.projetada.setScale(1, ACHATAMENTO).setDepth(PROFUNDIDADE.sombras);
    this.contato = cena.add.ellipse(0, chao, larguraDoContato, 7, COR, 0.5).setDepth(PROFUNDIDADE.sombras);
  }

  acompanhar({ x, frame, flipX }: Phaser.GameObjects.Image, centro = x): void {
    this.projetada.setFrame(frame.name).setFlipX(flipX);
    this.projetada.setPosition(centro, this.chao - this.folgaDosPes * ACHATAMENTO).setRotation(Math.atan2(SOL.x - centro, DISTANCIA_DO_SOL));
    this.contato.setPosition(centro, this.chao);
  }
}
