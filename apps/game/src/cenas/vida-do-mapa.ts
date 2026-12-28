import type Phaser from 'phaser';
import { TILE } from '../arte/mapa/cores';
import { ruido } from '../arte/pincel';
import type { Ponto } from '../dominio/deslocamento';
import { Pombos } from './pombos';
import { QUADROS_DO_BALANCO } from '../arte/mapa/pedido-de-pintura';
import { mapearChao } from '../conteudo/chao-da-zona';
import type { AreaDaZona, Zona } from '../conteudo/esquema-da-zona';
import { emPixels } from './terreno-do-mapa';
import { TEXTURA } from './texturas';
import { pedeMenosMovimento } from '../interface/movimento';

const REFLEXOS = 240;
const FOLHAS = 26;
const PASSAROS = 4;
const ACIMA_DE_TUDO = 90000;
const FUMACA = { baforadas: 7, duracao: 5200, subida: 120, vento: 70, cor: 0xb8a6b4 };
const VOO = { duracao: 26000, distancia: 1.3 };
const MS_POR_BALANCO = 260;
const LUZ_DO_POSTE = { altura: 76, x: 10 };

interface Fumaca {
  readonly imagem: Phaser.GameObjects.Image;
  readonly origem: Ponto;
  readonly atraso: number;
}

export class VidaDoMapa {
  private readonly semMovimento = pedeMenosMovimento();
  private readonly reflexos: readonly Phaser.GameObjects.Image[];
  private readonly folhas: readonly Phaser.GameObjects.Image[];
  private readonly passaros: readonly Phaser.GameObjects.Image[];
  private readonly claroes: readonly Phaser.GameObjects.Image[];
  private readonly pombos: Pombos | undefined;
  private readonly fumacas: readonly Fumaca[];
  private readonly mapa: { readonly largura: number; readonly altura: number };

  constructor(cena: Phaser.Scene, zona: Zona, private readonly plantas: readonly Phaser.GameObjects.Image[], postes: readonly Ponto[]) {
    this.mapa = { largura: zona.colunas * TILE, altura: zona.linhas * TILE };
    this.reflexos = sortearReflexos(zona).map(({ x, y }, indice) => cena.add.image(x, y, TEXTURA.poeira).setScale(3 + ruido(indice, 84) * 5, 0.5).setBlendMode('ADD').setDepth(0));
    this.fumacas = zona.chamines.flatMap((chamine, indice) => criarBaforadas(cena, emPixels(chamine), indice));
    this.folhas = Array.from({ length: FOLHAS }, () => cena.add.image(0, 0, TEXTURA.petala, 0).setDepth(ACIMA_DE_TUDO));
    this.passaros = Array.from({ length: PASSAROS }, () => cena.add.image(0, 0, TEXTURA.passaro, 0).setDepth(ACIMA_DE_TUDO).setScale(2));
    this.claroes = postes.map(({ x, y }) => cena.add.image(x + LUZ_DO_POSTE.x, y - LUZ_DO_POSTE.altura, TEXTURA.clarao).setBlendMode('ADD').setDepth(y + 1));
    this.pombos = zona.pombos && new Pombos(cena, emPixels(zona.pombos), this.semMovimento);
  }

  atualizar(tempo: number, visitante: Ponto): void {
    const instante = this.semMovimento ? 0 : tempo;
    this.pombos?.atualizar(tempo, visitante);
    this.reflexos.forEach((reflexo, indice) => reflexo.setAlpha(Math.max(0, Math.sin(instante / 700 + ruido(indice, 83) * 20)) * 0.8));
    this.claroes.forEach((clarao, indice) => clarao.setAlpha(0.75 + Math.sin(instante / 900 + indice * 2) * 0.08));
    this.plantas.forEach((planta, indice) => planta.setFrame(Math.floor(instante / MS_POR_BALANCO + planta.x / 60 + indice) % QUADROS_DO_BALANCO));
    this.folhas.forEach((folha, indice) => this.soprarFolha(folha, indice, instante));
    this.fumacas.forEach(fumaca => this.soltarFumaca(fumaca, instante));
    this.passaros.forEach((passaro, indice) => this.moverPassaro(passaro, indice, instante));
  }

  private soltarFumaca({ imagem, origem, atraso }: Fumaca, tempo: number): void {
    const avanco = (tempo / FUMACA.duracao + atraso) % 1;
    imagem.setPosition(Math.round(origem.x + avanco ** 1.6 * FUMACA.vento), Math.round(origem.y - avanco * FUMACA.subida)).setScale(0.12 + avanco * 0.34).setAlpha(Math.min(1, avanco * 8) * (1 - avanco) * 0.8);
  }

  private soprarFolha(folha: Phaser.GameObjects.Image, indice: number, tempo: number): void {
    const avanco = (tempo / (11000 + ruido(indice, 91) * 9000) + ruido(indice, 92)) % 1;
    const x = ruido(indice, 93) * this.mapa.largura + avanco * 260 + Math.sin(avanco * 18 + indice) * 14;
    const y = ruido(indice, 94) * (this.mapa.altura - 160) + avanco * 170;
    folha.setPosition(Math.round(x), Math.round(y)).setFrame(Math.sin(avanco * 40 + indice) > 0 ? 0 : 1).setAlpha(Math.min(1, avanco * 10, (1 - avanco) * 10));
  }

  private moverPassaro(passaro: Phaser.GameObjects.Image, indice: number, tempo: number): void {
    const avanco = (tempo % VOO.duracao) / VOO.duracao;
    const x = avanco * this.mapa.largura * VOO.distancia - 120 - Math.abs(indice - 1) * 30;
    const y = 190 - avanco * 120 + indice * 20 + Math.sin(tempo / 700 + indice) * 5;
    passaro.setPosition(Math.round(x), Math.round(y)).setFrame(Math.sin(tempo / 110 + indice * 1.7) > 0 ? 0 : 1);
  }
}

function sortearReflexos(zona: Zona): readonly Ponto[] {
  const lerQuadra = mapearChao(zona);
  const aguas = zona.chao.filter(({ tipo }) => tipo === 'agua');
  const total = aguas.reduce((soma, { colunas, linhas }) => soma + colunas * linhas, 0);
  const candidatos = aguas.flatMap((agua, trecho) => Array.from({ length: Math.round((REFLEXOS * agua.colunas * agua.linhas) / total) }, (_, indice) => sortearNaArea(agua, trecho * 300 + indice)));
  const cercadoDeAgua = ({ x, y }: Ponto): boolean => [-1, 0, 1].every(lado => lerQuadra(x + lado, y) === 'agua') && [-0.6, 0.6].every(lado => lerQuadra(x, y + lado) === 'agua');
  return candidatos.filter(cercadoDeAgua).map(emPixels);
}

const sortearNaArea = ({ x, y, colunas, linhas }: AreaDaZona, semente: number): Ponto => ({ x: x + ruido(semente, 81) * colunas, y: y + ruido(semente, 82) * linhas });

function criarBaforadas(cena: Phaser.Scene, origem: Ponto, chamine: number): readonly Fumaca[] {
  return Array.from({ length: FUMACA.baforadas }, (_, indice) => ({
    imagem: cena.add.image(origem.x, origem.y, TEXTURA.clarao).setTintFill(FUMACA.cor).setDepth(ACIMA_DE_TUDO),
    origem,
    atraso: indice / FUMACA.baforadas + chamine * 0.13
  }));
}
