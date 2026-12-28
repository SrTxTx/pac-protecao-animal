import type Phaser from 'phaser';
import { TEXTURA } from './texturas';

const GRAOS = 5;
const COR = 0xd9c39a;
const NUVEM = { duracao: 420, opacidade: 0.55, subida: 5, recuo: 7, tamanho: 1.2, crescimento: 2.6 };

export class PoeiraDoPasso {
  private readonly graos: Phaser.GameObjects.Image[] = [];
  private proximo = 0;
  private acumulado = 0;

  constructor(private readonly cena: Phaser.Scene, private readonly distanciaEntreNuvens: number) {}

  correr(percorrido: number, x: number, y: number, sentido: number): void {
    this.acumulado += percorrido;
    if (this.acumulado < this.distanciaEntreNuvens) return;
    this.acumulado = 0;
    this.soltar(x, y, sentido);
  }

  private soltar(x: number, y: number, sentido: number): void {
    const grao = this.buscarGrao();
    this.cena.tweens.killTweensOf(grao);
    grao.setPosition(x, y - 1).setDepth(y - 1).setScale(NUVEM.tamanho).setAlpha(NUVEM.opacidade);
    this.cena.tweens.add({ targets: grao, x: x - sentido * NUVEM.recuo, y: y - NUVEM.subida, scale: NUVEM.crescimento, alpha: 0, duration: NUVEM.duracao, ease: 'Sine.easeOut' });
  }

  private buscarGrao(): Phaser.GameObjects.Image {
    const grao = this.graos[this.proximo] ?? this.cena.add.image(0, 0, TEXTURA.poeira).setTintFill(COR);
    this.graos[this.proximo] = grao;
    this.proximo = (this.proximo + 1) % GRAOS;
    return grao;
  }
}
