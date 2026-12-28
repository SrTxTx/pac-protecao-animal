import type Phaser from 'phaser';
import type { Ponto } from '../dominio/deslocamento';
import { PROFUNDIDADE } from './ambiente';

const ELO = { espaco: 5, largura: 4, altura: 3 };
const CORES = { contorno: 0x2a2230, metal: 0xa9a3ad, brilho: 0xf2e3c0 };
const ESTACA = { largura: 7, altura: 24, madeira: 0x74462f, luz: 0xcf9450, contorno: 0x2c1b22 };
const FOLGA_MAXIMA = 34;
const COMPRIMENTO = 128;

export class Corrente {
  private readonly desenho: Phaser.GameObjects.Graphics;

  constructor(cena: Phaser.Scene, private readonly estaca: Ponto) {
    this.desenho = cena.add.graphics().setDepth(PROFUNDIDADE.personagens + 1);
  }

  prender(coleira: Ponto): void {
    this.desenho.clear();
    this.desenharEstaca();
    const presa = { x: this.estaca.x, y: this.estaca.y - ESTACA.altura + 8 };
    const distancia = Math.hypot(coleira.x - presa.x, coleira.y - presa.y);
    const folga = Math.max(0, Math.min(FOLGA_MAXIMA, (COMPRIMENTO - distancia) * 0.6));
    const elos = Math.round((distancia + folga) / ELO.espaco);
    for (let elo = 0; elo <= elos; elo++) {
      const avanco = elo / elos;
      const y = presa.y + (coleira.y - presa.y) * avanco + Math.sin(avanco * Math.PI) * folga;
      this.desenharElo(Math.round(presa.x + (coleira.x - presa.x) * avanco), Math.round(Math.min(y, this.estaca.y + 1)), elo % 2 === 0);
    }
  }

  private desenharEstaca(): void {
    const { x, y } = this.estaca;
    const { largura, altura, madeira, luz, contorno } = ESTACA;
    this.desenho.fillStyle(contorno).fillRect(x - 5, y - altura - 1, largura + 2, altura + 2);
    this.desenho.fillStyle(madeira).fillRect(x - 4, y - altura, largura, altura);
    this.desenho.fillStyle(luz).fillRect(x + 1, y - altura, 2, altura);
  }

  private desenharElo(x: number, y: number, deitado: boolean): void {
    const [largura, altura] = deitado ? [ELO.largura, ELO.altura] : [ELO.altura, ELO.altura];
    this.desenho.fillStyle(CORES.contorno).fillRect(x - 2, y - 2, largura + 2, altura + 2);
    this.desenho.fillStyle(CORES.metal).fillRect(x - 1, y - 1, largura, altura);
    this.desenho.fillStyle(CORES.brilho).fillRect(x, y - 1, 1, 1);
  }
}
