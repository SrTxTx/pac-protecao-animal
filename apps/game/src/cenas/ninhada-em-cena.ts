import type Phaser from 'phaser';
import { NINHADA } from '../arte/ninhada';
import type { Ponto } from '../dominio/deslocamento';
import { PROFUNDIDADE } from './ambiente';
import { TEXTURA } from './texturas';
import { pedeMenosMovimento } from '../interface/movimento';

const MS_POR_QUADRO = 460;

export function mostrarNinhada(cena: Phaser.Scene, { x, y }: Ponto): void {
  const imagem = cena.add.image(x, y, TEXTURA.ninhada, 0).setOrigin(0.5, 1).setDepth(PROFUNDIDADE.sombras + 1);
  if (pedeMenosMovimento()) return;
  let quadro = 0;
  cena.time.addEvent({ delay: MS_POR_QUADRO, loop: true, callback: () => imagem.setFrame(++quadro % NINHADA.quadros) });
}
