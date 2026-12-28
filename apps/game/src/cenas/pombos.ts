import type Phaser from 'phaser';
import { ruido } from '../arte/pincel';
import { distanciaEntre } from '../dominio/deslocamento';
import type { Ponto } from '../dominio/deslocamento';
import { TEXTURA } from './texturas';

const QUANTIDADE = 7;
const SUSTO = { alcance: 62, contagio: 74, demoraMaxima: 260 };
const VOO = { velocidade: 150, subida: 105, impulso: 0.35, duracao: 2600, descanso: 9000, variacaoDoDescanso: 5000 };
const POUSO = { duracao: 1700, distancia: 150, altura: 120 };
const PULINHO = { ciclo: 5200, alcance: 9 };
const MS_POR_BATIDA = 70;
const ACIMA_DE_TUDO = 100000;

interface Pombo {
  readonly imagem: Phaser.GameObjects.Image;
  readonly pouso: Ponto;
  readonly indice: number;
  readonly descanso: number;
  levantou: number;
  sentido: number;
}

export class Pombos {
  private readonly bando: readonly Pombo[];

  constructor(cena: Phaser.Scene, { x, y }: Ponto, private readonly semMovimento: boolean) {
    this.bando = Array.from({ length: QUANTIDADE }, (_, indice): Pombo => {
      const pouso = { x: x + (ruido(indice, 71) - 0.5) * 210, y: y + (ruido(indice, 72) - 0.5) * 46 };
      const descanso = VOO.descanso + ruido(indice, 76) * VOO.variacaoDoDescanso;
      return { imagem: cena.add.image(pouso.x, pouso.y, TEXTURA.pombo, 0).setOrigin(0.5, 1), pouso, indice, descanso, levantou: -Infinity, sentido: 1 };
    });
  }

  atualizar(tempo: number, visitante: Ponto): void {
    this.bando.forEach(pombo => {
      const voando = tempo - pombo.levantou;
      if (voando < VOO.duracao) return voar(pombo, voando);
      if (voando < pombo.descanso - POUSO.duracao) return void pombo.imagem.setVisible(false);
      if (voando < pombo.descanso) return pousar(pombo, 1 - (pombo.descanso - voando) / POUSO.duracao, tempo);
      if (!this.semMovimento && distanciaEntre(pombo.pouso, visitante) < SUSTO.alcance) this.assustar(pombo, tempo, visitante);
      ciscar(pombo, this.semMovimento ? 0 : tempo);
    });
  }

  private assustar({ pouso }: Pombo, tempo: number, visitante: Ponto): void {
    this.bando.forEach(vizinho => {
      const distancia = distanciaEntre(vizinho.pouso, pouso);
      if (distancia > SUSTO.contagio || tempo < vizinho.levantou + vizinho.descanso) return;
      vizinho.levantou = tempo + (distancia / SUSTO.contagio) * SUSTO.demoraMaxima;
      vizinho.sentido = vizinho.pouso.x < visitante.x ? -1 : 1;
    });
  }
}

const baterAsas = (tempo: number, indice: number): number => 2 + (Math.floor(tempo / MS_POR_BATIDA + indice) % 2);

function voar({ imagem, pouso, sentido, indice }: Pombo, voando: number): void {
  if (voando < 0) return;
  const segundos = voando / 1000;
  const arranque = Math.min(1, segundos / VOO.impulso);
  imagem.setVisible(true).setFlipX(sentido < 0).setDepth(ACIMA_DE_TUDO).setFrame(baterAsas(voando, indice));
  imagem.setPosition(pouso.x + sentido * segundos * arranque * VOO.velocidade * (0.8 + ruido(indice, 74) * 0.5), pouso.y - segundos * VOO.subida - Math.sin(arranque * Math.PI * 0.5) * 8).setAlpha(Math.min(1, (VOO.duracao - voando) / 500));
}

function pousar({ imagem, pouso, sentido, indice }: Pombo, avanco: number, tempo: number): void {
  const falta = (1 - avanco) ** 2;
  imagem.setVisible(true).setFlipX(sentido > 0).setDepth(ACIMA_DE_TUDO).setAlpha(Math.min(1, avanco * 4)).setFrame(baterAsas(tempo, indice));
  imagem.setPosition(pouso.x + sentido * falta * POUSO.distancia, pouso.y - falta * POUSO.altura);
}

function ciscar({ imagem, pouso, indice }: Pombo, tempo: number): void {
  const ciclo = tempo / PULINHO.ciclo + ruido(indice, 75);
  const lado = Math.floor(ciclo) % 2 === 0 ? 1 : -1;
  const avanco = Math.min(1, (ciclo % 1) * 4);
  const bicando = ciclo % 1 > 0.35 && Math.floor(tempo / 190 + indice) % 3 === 0;
  imagem.setVisible(true).setAlpha(1).setFlipX(lado < 0).setFrame(bicando ? 1 : 0).setDepth(pouso.y);
  imagem.setPosition(Math.round(pouso.x + lado * (avanco - 0.5) * PULINHO.alcance * 2), Math.round(pouso.y - Math.abs(Math.sin(avanco * Math.PI * 3)) * 2));
}
