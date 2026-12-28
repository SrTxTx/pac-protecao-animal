import type Phaser from 'phaser';
import { MUNDO, SOL } from '../arte/entardecer/composicao';
import { ruido } from '../arte/pincel';
import type { NomeDoCenario } from '../conteudo/esquemas';
import { TEXTURA, texturaDoIpe, texturaDosRaios } from './texturas';
import { prepararCenario } from './texturas-do-entardecer';
import { pedeMenosMovimento } from '../interface/movimento';

interface Camada {
  readonly imagem: Phaser.GameObjects.Image;
  readonly distancia: number;
  readonly balanco: number;
}

const FOCO_PADRAO = 320;
const PETALAS = 34;
const POEIRA = 30;
const PASSAROS = 5;
const DURACAO_DO_VOO = 42000;
const MODO_DE_LUZ = 'ADD';
export const PROFUNDIDADE = { cenario: 0, sombras: 10, personagens: 20, frente: 30 } as const;

export class Ambiente {
  private readonly camadas: readonly Camada[];
  private readonly nuvens: readonly Phaser.GameObjects.TileSprite[];
  private readonly raios: readonly Phaser.GameObjects.Image[];
  private readonly petalas: readonly Phaser.GameObjects.Image[];
  private readonly poeira: readonly Phaser.GameObjects.Image[];
  private readonly passaros: readonly Phaser.GameObjects.Image[];
  private readonly semMovimento = pedeMenosMovimento();
  private calma = 0;
  private calmaVisivel = 0;

  constructor(private readonly cena: Phaser.Scene, nome: NomeDoCenario) {
    const cenario = prepararCenario(cena.textures, nome);
    const ceu = this.criarCamada(TEXTURA.ceu, 0.75);
    this.nuvens = [TEXTURA.nuvensAltas, TEXTURA.nuvensBaixas].map(textura => cena.add.tileSprite(0, 0, MUNDO.largura, 250, textura).setOrigin(0));
    const halo = this.criarCamada(TEXTURA.halo, 0.75);
    halo.imagem.setBlendMode(MODO_DE_LUZ).setAlpha(0.7);
    this.passaros = criarVarios(PASSAROS, () => cena.add.image(0, 0, TEXTURA.passaro));
    const paisagem = this.criarCamada(cenario.paisagem, 0.4);
    const ipe = (cenario.temIpe ? [0, 1, 2] : []).map(grupo => this.criarCamada(texturaDoIpe(grupo), 0.1, grupo));
    this.camadas = [ceu, halo, paisagem, ...ipe, this.criarCamada(cenario.primeiroPlano, 0)];
    this.raios = [0, 1].map(indice => cena.add.image(0, 0, texturaDosRaios(indice)).setOrigin(0).setBlendMode(MODO_DE_LUZ));
    this.petalas = criarVarios(cenario.temIpe ? PETALAS : 0, () => cena.add.image(0, 0, TEXTURA.petala, 0).setDepth(PROFUNDIDADE.frente));
    this.poeira = criarVarios(POEIRA, () => cena.add.image(0, 0, TEXTURA.poeira).setDepth(PROFUNDIDADE.frente).setBlendMode(MODO_DE_LUZ));
  }

  definirCalma(calma: number): void {
    this.calma = calma;
  }

  atualizar(tempo: number, foco: number): void {
    const instante = this.semMovimento ? 0 : tempo;
    this.calmaVisivel += (this.calma - this.calmaVisivel) * 0.03;
    this.camadas.forEach(({ imagem, distancia, balanco }) => imagem.setX(Math.round((foco - FOCO_PADRAO) * distancia + Math.sin(instante / 1300 + balanco * 2) * balanco * 0.8)));
    this.nuvens.forEach((nuvem, indice) => nuvem.setTilePosition(Math.round(instante / (indice ? 260 : 420)), 0));
    this.raios.forEach((raio, indice) => raio.setAlpha((0.2 + this.calmaVisivel * 0.3) * (1 + Math.sin(instante / 2100 + indice * Math.PI) * 0.6)));
    this.petalas.forEach((petala, indice) => moverPetala(petala, indice, instante));
    this.poeira.forEach((grao, indice) => moverPoeira(grao, indice, instante));
    this.passaros.forEach((passaro, indice) => moverPassaro(passaro, indice, instante));
  }

  private criarCamada(textura: string, distancia: number, balanco = 0): Camada {
    return { imagem: this.cena.add.image(0, 0, textura).setOrigin(0), distancia, balanco };
  }
}

const criarVarios = <Tipo>(quantidade: number, criar: () => Tipo): readonly Tipo[] => Array.from({ length: quantidade }, criar);

function moverPetala(petala: Phaser.GameObjects.Image, indice: number, tempo: number): void {
  const duracao = 9000 + ruido(indice, 31) * 8000;
  const avanco = (tempo / duracao + ruido(indice, 32)) % 1;
  const partida = { x: 70 + ruido(indice, 33) * 150, y: 175 + ruido(indice, 34) * 70 };
  const chegada = 384 + ruido(indice, 35) * 90;
  const x = partida.x + avanco * (90 + ruido(indice, 36) * 330) + Math.sin(avanco * 16 + indice) * 9;
  petala.setPosition(Math.round(x), Math.round(partida.y + (chegada - partida.y) * avanco ** 1.15));
  petala.setFrame(Math.sin(avanco * 34 + indice) > 0 ? 0 : 1).setAlpha(Math.min(1, avanco * 12, (1 - avanco) * 12));
}

function moverPoeira(grao: Phaser.GameObjects.Image, indice: number, tempo: number): void {
  const fase = ruido(indice, 41) * Math.PI * 2;
  const x = SOL.x - 110 + ruido(indice, 42) * 300 + Math.sin(tempo / 3900 + fase) * 16;
  const y = 285 + ruido(indice, 43) * 150 + Math.cos(tempo / 2900 + fase * 2) * 11;
  grao.setPosition(Math.round(x), Math.round(y)).setAlpha(Math.max(0, Math.sin(tempo / 1100 + fase * 3)) * 0.85);
}

function moverPassaro(passaro: Phaser.GameObjects.Image, indice: number, tempo: number): void {
  const avanco = (tempo % DURACAO_DO_VOO) / DURACAO_DO_VOO;
  const x = MUNDO.largura - avanco * (MUNDO.largura + 260) + Math.abs(indice - 2) * 15 + indice * 5;
  const y = 214 - avanco * 60 + Math.abs(indice - 2) * 8 + Math.sin(tempo / 900 + indice) * 3;
  passaro.setPosition(Math.round(x), Math.round(y)).setFrame(Math.sin(tempo / 120 + indice * 1.7) > 0 ? 0 : 1);
}
