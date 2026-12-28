import type Phaser from 'phaser';
import { distanciaEntre } from '../dominio/deslocamento';
import type { Ponto } from '../dominio/deslocamento';
import { pedeMenosMovimento } from '../interface/movimento';
import { quadroDaSeta, TEXTURA } from './texturas';

const MEIO_DO_CORPO = 24;
const AFASTAMENTO = 56;
const PULSO = { amplitude: 4, ritmo: 170 };
const PERTO_DO_ALVO = { some: 150, reaparece: 180 };
const TRANSICAO_MS = 200;

export class SetaDoObjetivo {
  private readonly imagem: Phaser.GameObjects.Image;
  private readonly semMovimento = pedeMenosMovimento();
  private visivel = false;

  constructor(private readonly cena: Phaser.Scene) {
    this.imagem = cena.add.image(0, 0, TEXTURA.setaDoObjetivo, 0).setDepth(Number.MAX_SAFE_INTEGER).setAlpha(0);
  }

  apontar(jogador: Ponto, alvo: Ponto | undefined): void {
    if (!alvo) return this.esconder();
    const angulo = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
    const afastamento = AFASTAMENTO + this.medirPulso();
    const x = jogador.x + Math.round(Math.cos(angulo) * afastamento);
    const y = jogador.y - MEIO_DO_CORPO + Math.round(Math.sin(angulo) * afastamento);
    this.imagem.setPosition(x, y).setFrame(quadroDaSeta(angulo));
    this.aparecer(distanciaEntre(jogador, alvo) > (this.visivel ? PERTO_DO_ALVO.some : PERTO_DO_ALVO.reaparece));
  }

  esconder(): void {
    this.aparecer(false);
  }

  private medirPulso(): number {
    return this.semMovimento ? 0 : Math.sin(this.cena.time.now / PULSO.ritmo) * PULSO.amplitude;
  }

  private aparecer(visivel: boolean): void {
    if (visivel === this.visivel) return;
    this.visivel = visivel;
    this.cena.tweens.killTweensOf(this.imagem);
    this.cena.tweens.add({ targets: this.imagem, alpha: visivel ? 1 : 0, duration: TRANSICAO_MS });
  }
}
