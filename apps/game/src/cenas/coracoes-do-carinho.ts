import Phaser from 'phaser';
import { DesafioDeCarinho } from '../dominio/carinho';
import type { Ponto } from '../dominio/deslocamento';
import { PROFUNDIDADE } from './ambiente';
import { TEXTURA } from './texturas';

const ESPACO = 24;
const LONGE_DO_ROSTO = 40;
const COR_VAZIA = 0x2f2029;
const INTERVALO = 460;
const SUBIDA = { altura: 34, duracao: 1400 };

export class CoracoesDoCarinho {
  private readonly cheios: readonly Phaser.GameObjects.Image[];
  private readonly vazios: readonly Phaser.GameObjects.Image[];
  private proximo = 0;

  constructor(private readonly cena: Phaser.Scene, acimaDoAnimal: Ponto) {
    const inicio = acimaDoAnimal.x - LONGE_DO_ROSTO - ((DesafioDeCarinho.ETAPAS - 1) / 2) * ESPACO;
    const criar = (indice: number): Phaser.GameObjects.Image =>
      cena.add.image(inicio + indice * ESPACO, acimaDoAnimal.y, TEXTURA.coracao).setDepth(PROFUNDIDADE.frente);
    const indices = Array.from({ length: DesafioDeCarinho.ETAPAS }, (_, indice) => indice);
    this.vazios = indices.map(indice => criar(indice).setTintFill(COR_VAZIA).setAlpha(0.55));
    this.cheios = indices.map(criar);
    this.preencher(0);
  }

  preencher(progresso: number): void {
    this.cheios.forEach((coracao, indice) => {
      const cheio = Phaser.Math.Clamp(progresso * DesafioDeCarinho.ETAPAS - indice, 0, 1);
      const vazio = Math.round(coracao.height * (1 - cheio));
      coracao.setCrop(0, vazio, coracao.width, coracao.height - vazio);
    });
  }

  soltar({ x, y }: Ponto): void {
    if (this.cena.time.now < this.proximo) return;
    this.proximo = this.cena.time.now + INTERVALO;
    const coracao = this.cena.add.image(x + Phaser.Math.Between(-10, 10), y - 10, TEXTURA.coracao).setDepth(PROFUNDIDADE.frente).setScale(0.5);
    this.cena.tweens.add({ targets: coracao, scale: 1, duration: 260, ease: 'Back.easeOut' });
    this.cena.tweens.add({ targets: coracao, y: y - SUBIDA.altura, x: coracao.x + Phaser.Math.Between(-12, 12), alpha: 0, duration: SUBIDA.duracao, ease: 'Sine.easeOut', onComplete: () => coracao.destroy() });
  }

  esconder(): void {
    [...this.cheios, ...this.vazios].forEach(coracao => coracao.destroy());
  }
}
