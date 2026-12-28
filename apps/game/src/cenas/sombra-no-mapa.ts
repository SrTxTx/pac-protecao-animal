import type Phaser from 'phaser';
import { QUEDA_DA_SOMBRA } from '../arte/mapa/sombras-do-mapa';

const COR = 0x2a1c4a;
const OPACIDADE = 0.42;
const ACIMA_DO_CHAO = -0.5;
const COMPRIMENTO = Math.hypot(QUEDA_DA_SOMBRA.x, QUEDA_DA_SOMBRA.y);

export class SombraNoMapa {
  private readonly projetada: Phaser.GameObjects.Image;

  constructor(cena: Phaser.Scene, dono: Phaser.GameObjects.Image, private readonly folgaDosPes: number) {
    this.projetada = cena.add.image(0, 0, dono.texture.key).setOrigin(0.5, 0).setFlipY(true).setTintFill(COR).setAlpha(OPACIDADE);
    this.projetada.setScale(1, COMPRIMENTO).setRotation(Math.atan2(QUEDA_DA_SOMBRA.y, QUEDA_DA_SOMBRA.x) - Math.PI / 2).setDepth(ACIMA_DO_CHAO);
    this.acompanhar(dono);
  }

  transparecer(opacidade: number): void {
    this.projetada.setAlpha(OPACIDADE * opacidade);
  }

  acompanhar({ x, y, frame, flipX, scaleX }: Phaser.GameObjects.Image, alturaDoSalto = 0): void {
    this.projetada.setFrame(frame.name).setFlipX(flipX).setScale(scaleX, COMPRIMENTO).setPosition(x - 2, y + alturaDoSalto - this.folgaDosPes - 2);
  }
}
