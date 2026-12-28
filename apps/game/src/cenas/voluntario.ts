import type Phaser from 'phaser';
import { CHAO } from '../arte/entardecer/composicao';
import type { ReacaoAoDesafio } from '../arte/reacao-ao-desafio';
import type { Gesto } from '../conteudo/esquemas';
import type { Ponto } from '../dominio/deslocamento';
import { classificarDistancia } from '../dominio/distancia';
import type { LimitesDeDistancia, ZonaDeDistancia } from '../dominio/distancia';
import { PROFUNDIDADE } from './ambiente';
import { PessoaAnimada } from './pessoa-animada';

export const FOCINHO_DO_ANIMAL = 255;
const INICIO = { x: 435, y: CHAO.pessoas + 5 };
const X_MINIMO = FOCINHO_DO_ANIMAL + 40;
const X_MAXIMO = 462;
const VELOCIDADE = 74;
const ARRANQUE_MS = 170;
const ARRANQUE_MINIMO = 0.3;
const PASSO_MAXIMO_MS = 50;
const ALTURA_DA_FAIXA = CHAO.pessoas + 10;
const CORES_DO_CHAO: Readonly<Record<ZonaDeDistancia, number>> = { contato: 0xff6a4d, perto: 0xff6a4d, boa: 0x6fe39a, longe: 0x8fc4f0 };

export interface MudancaDeZona {
  readonly zona: ZonaDeDistancia;
  readonly zonaOndeComecou: ZonaDeDistancia;
}

export class Voluntario {
  private readonly pessoa: PessoaAnimada;
  private readonly faixa: Phaser.GameObjects.Graphics;
  private zonaOndeComecou: ZonaDeDistancia;
  private zonaAtual: ZonaDeDistancia;
  private freado = false;
  private embalo = ARRANQUE_MINIMO;

  constructor(cena: Phaser.Scene, private readonly limites: LimitesDeDistancia) {
    this.faixa = cena.add.graphics().setDepth(PROFUNDIDADE.sombras);
    this.pessoa = new PessoaAnimada(cena, 'voluntario', INICIO.x, INICIO.y);
    this.zonaAtual = this.zonaOndeComecou = this.classificar();
    this.pintarFaixa();
  }

  get zona(): ZonaDeDistancia {
    return this.zonaAtual;
  }

  get boca(): Ponto {
    return this.pessoa.boca;
  }

  get peito(): Ponto {
    return this.pessoa.peito;
  }

  get x(): number {
    return this.pessoa.x;
  }

  andar(direcao: number, intervalo: number): MudancaDeZona | undefined {
    if (direcao === 0) this.freado = false;
    const direcaoPermitida = this.freado ? Math.max(0, direcao) : direcao;
    if (direcaoPermitida === 0) this.zonaOndeComecou = this.zonaAtual;
    this.embalo = direcaoPermitida === 0 ? ARRANQUE_MINIMO : Math.min(1, this.embalo + intervalo / ARRANQUE_MS);
    const passo = (direcaoPermitida * this.embalo * VELOCIDADE * Math.min(intervalo, PASSO_MAXIMO_MS)) / 1000;
    this.pessoa.deslocar(Math.max(X_MINIMO - this.pessoa.x, Math.min(passo, X_MAXIMO - this.pessoa.x)));
    return this.perceberMudanca();
  }

  recomecar(): void {
    this.pessoa.posicionar(INICIO.x);
    this.freado = false;
    this.zonaAtual = this.zonaOndeComecou = this.classificar();
    this.pintarFaixa();
  }

  fazer(gesto: Gesto): Promise<void> {
    return this.pessoa.fazer(gesto);
  }

  assumirGesto(gesto: Gesto): void {
    this.pessoa.assumirGesto(gesto);
  }

  reagirAoDesafio(reacao: ReacaoAoDesafio, intervalo: number): void {
    this.pessoa.reagirAoDesafio(reacao, intervalo);
  }

  encerrarDesafio(fim?: { readonly deixarTigela: boolean }): void {
    this.pessoa.encerrarDesafio(fim);
  }

  recuar(): Promise<void> {
    return this.pessoa.recuarAte(INICIO.x);
  }

  async receberApoio(): Promise<void> {
    this.faixa.clear();
    await this.pessoa.recuarAte(X_MAXIMO);
    this.pessoa.assumirGesto('sentindoOCoracao');
  }

  private classificar(): ZonaDeDistancia {
    return classificarDistancia(this.limites, this.pessoa.x - FOCINHO_DO_ANIMAL);
  }

  private perceberMudanca(): MudancaDeZona | undefined {
    const zona = this.classificar();
    if (zona === this.zonaAtual) return undefined;
    this.freado = zona === 'perto' && this.zonaAtual !== 'contato';
    this.zonaAtual = zona;
    this.pintarFaixa();
    return { zona, zonaOndeComecou: this.zonaOndeComecou };
  }

  private pintarFaixa(): void {
    const { perto, longe } = this.limites;
    const faixas = [['perto', 0, perto], ['boa', perto, longe], ['longe', longe, X_MAXIMO - FOCINHO_DO_ANIMAL + 20]] as const;
    this.faixa.clear();
    faixas.forEach(([zona, inicio, fim]) => {
      const atual = zona === this.zonaAtual || (zona === 'perto' && this.zonaAtual === 'contato');
      this.faixa.fillStyle(CORES_DO_CHAO[zona], atual ? 1 : 0.35);
      this.faixa.fillRect(FOCINHO_DO_ANIMAL + inicio + 1, ALTURA_DA_FAIXA, fim - inicio - 2, atual ? 4 : 2);
    });
  }
}
