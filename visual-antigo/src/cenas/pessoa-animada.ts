import type Phaser from 'phaser';
import { PASSOS_DA_CAMINHADA } from '../arte/pessoa-em-cena';
import type { Gesto } from '../conteudo/esquemas';
import { quadroDoGesto } from './texturas';

const MS_POR_PIXEL = 9;
const PIXELS_POR_PASSO = 11;
const BOCA = { x: -26, y: -106 };
const DURACAO_DO_GESTO = 800;
const COR_DA_VOZ = 0xfbf3dd;
const ONDAS_DA_VOZ: Readonly<Partial<Record<Gesto, readonly number[]>>> = { falando: [3, 5], gritando: [7, 13, 19] };

export class PessoaAnimada {
  private readonly imagem: Phaser.GameObjects.Image;
  private readonly voz: Phaser.GameObjects.Graphics;
  private gesto: Gesto = 'parado';

  constructor(private readonly cena: Phaser.Scene, textura: string, x: number, y: number) {
    this.imagem = cena.add.image(x, y, textura, quadroDoGesto('parado')).setOrigin(0.5, 1);
    this.voz = cena.add.graphics();
  }

  get x(): number {
    return this.imagem.x;
  }

  deslocar(distancia: number): void {
    if (distancia === 0) {
      if (this.gesto === 'andando') this.assumirGesto('parado');
      return;
    }
    this.gesto = 'andando';
    this.imagem.setX(this.imagem.x + distancia);
    this.trocarPasso();
  }

  posicionar(x: number): void {
    this.imagem.setX(x);
    this.assumirGesto('parado');
  }

  async fazer(gesto: Gesto): Promise<void> {
    this.assumirGesto(gesto);
    await this.esperar(DURACAO_DO_GESTO);
    this.voz.clear();
    if (gesto !== 'agachado') this.assumirGesto('parado');
  }

  async andarAte(destino: number): Promise<void> {
    const duracao = Math.abs(destino - this.imagem.x) * MS_POR_PIXEL;
    this.cena.tweens.add({ targets: this.imagem, x: destino, duration: duracao, onUpdate: () => this.trocarPasso() });
    await this.esperar(duracao + 20);
    this.assumirGesto('parado');
  }

  private trocarPasso(): void {
    this.imagem.setFrame(quadroDoGesto('andando', Math.floor(this.imagem.x / PIXELS_POR_PASSO) % PASSOS_DA_CAMINHADA));
  }

  assumirGesto(gesto: Gesto): void {
    this.gesto = gesto;
    this.imagem.setFrame(quadroDoGesto(gesto));
    this.voz.clear().fillStyle(COR_DA_VOZ);
    ONDAS_DA_VOZ[gesto]?.forEach((altura, indice) => this.voz.fillRect(this.imagem.x + BOCA.x - indice * 5, this.imagem.y + BOCA.y - altura / 2, 2, altura));
  }

  private esperar(duracao: number): Promise<void> {
    return new Promise(resolver => this.cena.time.delayedCall(duracao, resolver));
  }
}
