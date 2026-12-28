import type Phaser from 'phaser';
import type { Morador } from '../conteudo/esquemas';
import { percorrerComEmbalo } from '../dominio/andadura';
import type { Ponto } from '../dominio/deslocamento';
import { localizarNoPercurso, medirPercurso } from '../dominio/percurso';
import type { AnimalNoMapa, JeitoDeSeguir } from './animal-no-mapa';
import { pedeMenosMovimento } from '../interface/movimento';
import { PessoaNoMapa } from './pessoa-no-mapa';
import { TEXTURA } from './texturas';

const AO_LADO = { x: 44, y: 4 };
const CHEGADA = { distancia: 110, velocidade: 85 };
const PARTIDA = { distancia: 190, velocidade: 64 };
const TRECHO_DE_SUMIR = 76;
const PARADO: Ponto = { x: 0, y: 0 };
const MAO = { x: 9, y: 24 };
const AO_LADO_NA_GUIA = { atras: 14, lateral: 26, abaixo: 7 };
const PASSO_NA_GUIA: JeitoDeSeguir = { folga: 3, maxima: 90 };
const GUIA = { comprimento: 46, folgaMinima: 2, folgaMaxima: 11, suavidade: 0.3, trechos: 7 };
const EMBALO_MS = 420;
const BALANCO_DA_CAIXA = { altura: 1.2, ritmo: 120 };
const COR_DA_GUIA = 0xa8443f;
const ACIMA_DO_CHAO = 4;

export type Lado = -1 | 1;

export interface Visita {
  readonly textura: string;
  readonly animal: AnimalNoMapa;
  readonly lado: Lado;
  readonly entrada?: readonly Ponto[];
  readonly jaEstavaPerto?: boolean;
}

export class ConduzirAnimal {
  private pessoa: PessoaNoMapa | undefined;
  private lado: Lado = 1;
  private saida: readonly Ponto[] = [];
  private levando: ((tempo: number) => void) | undefined;

  constructor(private readonly cena: Phaser.Scene) {}

  atualizar(tempo: number): void {
    this.pessoa?.animar(tempo);
    this.levando?.(tempo);
  }

  async chegar({ textura, animal, lado, entrada, jaEstavaPerto = false }: Visita): Promise<void> {
    const destino = { x: animal.posicao.x + AO_LADO.x * lado, y: animal.posicao.y + AO_LADO.y };
    const pessoa = new PessoaNoMapa(this.cena, textura, destino);
    const saida = entrada ? [...entrada].reverse() : [{ x: destino.x + PARTIDA.distancia * lado, y: destino.y }];
    Object.assign(this, { pessoa, lado, saida });
    const vinda = entrada ?? [{ x: destino.x + CHEGADA.distancia * lado, y: destino.y }];
    if (!jaEstavaPerto) await this.caminhar(pessoa, [...vinda, destino], CHEGADA.velocidade, percorrido => pessoa.transparecer(Math.min(1, percorrido / TRECHO_DE_SUMIR)));
    pessoa.voltarSePara(animal.posicao);
  }

  async partir(animal: AnimalNoMapa, especie: Morador['especie']): Promise<void> {
    const { pessoa } = this;
    if (!pessoa) return;
    const transporte = especie === 'Gato' ? this.levarNaCaixa(pessoa, animal) : this.levarNaGuia(pessoa, animal);
    await this.caminhar(pessoa, [pessoa.posicao, ...this.saida], PARTIDA.velocidade, (_, falta) => {
      const opacidade = Math.min(1, falta / TRECHO_DE_SUMIR);
      pessoa.transparecer(opacidade);
      transporte.setAlpha(opacidade);
      if (especie === 'Cão') animal.transparecer(opacidade);
    });
    animal.seguir(undefined);
    transporte.destroy();
    this.levando = undefined;
    this.pessoa = undefined;
  }

  private levarNaGuia(pessoa: PessoaNoMapa, animal: AnimalNoMapa): Phaser.GameObjects.Graphics {
    const guia = this.cena.add.graphics();
    animal.seguir(() => this.aoLadoDaPessoa(pessoa), PASSO_NA_GUIA);
    let { x: coleiraX, y: coleiraY } = animal.coleira;
    this.levando = () => {
      const { x, y } = pessoa.posicao;
      const coleira = animal.coleira;
      coleiraX += (coleira.x - coleiraX) * GUIA.suavidade;
      coleiraY += (coleira.y - coleiraY) * GUIA.suavidade;
      guia.clear().setDepth(Math.max(y, animal.posicao.y) + 1).lineStyle(2, COR_DA_GUIA);
      desenharGuia(guia, { x: x - MAO.x * this.lado, y: y - MAO.y }, { x: coleiraX, y: coleiraY });
    };
    return guia;
  }

  private aoLadoDaPessoa({ posicao, frente }: PessoaNoMapa): Ponto {
    const { atras, lateral, abaixo } = AO_LADO_NA_GUIA;
    if (frente.x) return { x: posicao.x - frente.x * atras, y: posicao.y + abaixo };
    return { x: posicao.x - this.lado * lateral, y: posicao.y - frente.y * atras };
  }

  private levarNaCaixa(pessoa: PessoaNoMapa, animal: AnimalNoMapa): Phaser.GameObjects.Image {
    const caixa = this.cena.add.image(0, 0, TEXTURA.caixaDeTransporte).setOrigin(0.5, 1);
    const alturaDoBalanco = pedeMenosMovimento() ? 0 : BALANCO_DA_CAIXA.altura;
    animal.transparecer(0);
    this.levando = tempo => {
      const { x, y } = pessoa.posicao;
      const balanco = Math.round(Math.abs(Math.sin(tempo / BALANCO_DA_CAIXA.ritmo)) * alturaDoBalanco);
      caixa.setPosition(x + MAO.x * this.lado, y - ACIMA_DO_CHAO - balanco).setDepth(y + 1);
    };
    return caixa;
  }

  private caminhar(pessoa: PessoaNoMapa, caminho: readonly Ponto[], velocidade: number, aoAvancar: (percorrido: number, falta: number) => void): Promise<void> {
    const total = medirPercurso(caminho);
    const duracao = (total / velocidade) * 1000 + EMBALO_MS;
    return new Promise(resolver => {
      this.cena.tweens.addCounter({
        from: 0, to: total, duration: duracao, ease: (avanco: number) => percorrerComEmbalo(avanco, EMBALO_MS / duracao),
        onUpdate: contador => {
          const percorrido = contador.getValue() ?? total;
          const { lugar, direcao } = localizarNoPercurso(caminho, percorrido);
          pessoa.irPara(lugar, direcao);
          aoAvancar(percorrido, total - percorrido);
        },
        onComplete: () => {
          pessoa.irPara(pessoa.posicao, PARADO);
          resolver();
        }
      });
    });
  }
}

function desenharGuia(guia: Phaser.GameObjects.Graphics, mao: Ponto, coleira: Ponto): void {
  const sobra = (GUIA.comprimento - Math.hypot(coleira.x - mao.x, coleira.y - mao.y)) * 0.5;
  const folga = Math.max(GUIA.folgaMinima, Math.min(GUIA.folgaMaxima, sobra));
  guia.beginPath().moveTo(mao.x, mao.y);
  for (let trecho = 1; trecho <= GUIA.trechos; trecho++) {
    const avanco = trecho / GUIA.trechos;
    guia.lineTo(mao.x + (coleira.x - mao.x) * avanco, mao.y + (coleira.y - mao.y) * avanco + Math.sin(avanco * Math.PI) * folga);
  }
  guia.strokePath();
}
