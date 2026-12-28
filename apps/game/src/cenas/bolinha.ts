import type Phaser from 'phaser';
import { distanciaEntre } from '../dominio/deslocamento';
import type { Ponto } from '../dominio/deslocamento';
import { localizarBolaNoLance, medirDuracaoDoLance } from '../dominio/quique-da-bola';
import type { PontoDoLance } from '../dominio/quique-da-bola';
import { TEXTURA } from './texturas';

const SOMBRA = { cor: 0x2a1c4a, opacidade: 0.38, largura: 9, altura: 4, alturaQueSome: 90 };
const RAIO = 4;
const ALTURA_DA_MAO = 20;
const PIXELS_POR_GIRO = 9;
const ENTREGA = { duracao: 260, arco: 12 };

export class Bolinha {
  private readonly imagem: Phaser.GameObjects.Image;
  private readonly sombra: Phaser.GameObjects.Ellipse;

  constructor(private readonly cena: Phaser.Scene) {
    this.imagem = cena.add.image(0, 0, TEXTURA.bolinha).setVisible(false);
    this.sombra = cena.add.ellipse(0, 0, SOMBRA.largura, SOMBRA.altura, SOMBRA.cor).setVisible(false);
  }

  lancar(de: Ponto, ate: Ponto): Promise<void> {
    this.imagem.setVisible(true);
    this.sombra.setVisible(true);
    const distancia = distanciaEntre(de, ate);
    return this.voar(medirDuracaoDoLance(distancia), avanco => this.colocar(localizarBolaNoLance(de, ate, ALTURA_DA_MAO, avanco), distancia * avanco));
  }

  irNaBoca({ x, y }: Ponto, profundidade: number): void {
    this.sombra.setVisible(false);
    this.imagem.setPosition(x, y).setAngle(0).setDepth(profundidade);
  }

  async entregar({ x, y }: Ponto): Promise<void> {
    const { x: deX, y: deY } = this.imagem;
    const chegadaY = y - ALTURA_DA_MAO;
    await this.voar(ENTREGA.duracao, avanco => this.imagem.setPosition(deX + (x - deX) * avanco, deY + (chegadaY - deY) * avanco - Math.sin(avanco * Math.PI) * ENTREGA.arco));
    this.guardar();
  }

  guardar(): void {
    this.imagem.setVisible(false);
    this.sombra.setVisible(false);
  }

  private colocar({ x, y, altura }: PontoDoLance, rolado: number): void {
    const proximidade = Math.max(0.3, 1 - altura / SOMBRA.alturaQueSome);
    this.imagem.setPosition(x, y - RAIO - altura).setAngle((Math.floor(rolado / PIXELS_POR_GIRO) % 4) * 90).setDepth(y);
    this.sombra.setPosition(x, y).setScale(proximidade).setAlpha(SOMBRA.opacidade * proximidade).setDepth(y - 1);
  }

  private voar(duracao: number, mostrar: (avanco: number) => void): Promise<void> {
    return new Promise(resolver => {
      this.cena.tweens.addCounter({ from: 0, to: 1, duration: duracao, onUpdate: contador => mostrar(contador.getValue() ?? 1), onComplete: () => resolver() });
    });
  }
}
