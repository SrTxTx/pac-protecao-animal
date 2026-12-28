import type Phaser from 'phaser';
import type { Gesto } from '../conteudo/esquemas';
import { classificarDistancia } from '../dominio/distancia';
import type { LimitesDeDistancia, ZonaDeDistancia } from '../dominio/distancia';
import { PessoaAnimada } from './pessoa-animada';
import { TEXTURA } from './texturas';

export const FOCINHO_DO_ANIMAL = 126;
const INICIO = { x: 282, y: 172 };
const X_MAXIMO = 292;
const VELOCIDADE = 58;
const PASSO_MAXIMO_MS = 50;
const CORES_DO_CHAO: Readonly<Record<ZonaDeDistancia, number>> = { contato: 0xc2412d, perto: 0xc2412d, boa: 0x2f7d5b, longe: 0x5f7f96 };

export interface MudancaDeZona {
  readonly zona: ZonaDeDistancia;
  readonly zonaOndeComecou: ZonaDeDistancia;
}

export class Voluntario {
  private readonly pessoa: PessoaAnimada;
  private readonly faixa: Phaser.GameObjects.Graphics;
  private zonaOndeComecou: ZonaDeDistancia = 'longe';
  private zonaAtual: ZonaDeDistancia = 'longe';
  private freado = false;

  constructor(cena: Phaser.Scene, private readonly limites: LimitesDeDistancia) {
    this.faixa = cena.add.graphics();
    this.pessoa = new PessoaAnimada(cena, TEXTURA.voluntario, INICIO.x, INICIO.y);
    this.pintarFaixa();
  }

  get zona(): ZonaDeDistancia {
    return this.zonaAtual;
  }

  get x(): number {
    return this.pessoa.x;
  }

  andar(direcao: number, intervalo: number): MudancaDeZona | undefined {
    if (direcao === 0) this.freado = false;
    const direcaoPermitida = this.freado ? Math.max(0, direcao) : direcao;
    if (direcaoPermitida === 0) this.zonaOndeComecou = this.zonaAtual;
    const passo = (direcaoPermitida * VELOCIDADE * Math.min(intervalo, PASSO_MAXIMO_MS)) / 1000;
    this.pessoa.deslocar(Math.min(passo, X_MAXIMO - this.pessoa.x));
    return this.perceberMudanca();
  }

  recomecar(): void {
    this.pessoa.posicionar(INICIO.x);
    this.zonaOndeComecou = 'longe';
    this.freado = false;
    this.perceberMudanca();
  }

  fazer(gesto: Gesto): Promise<void> {
    return this.pessoa.fazer(gesto);
  }

  assumirGesto(gesto: Gesto): void {
    this.pessoa.assumirGesto(gesto);
  }

  async receberApoio(): Promise<void> {
    this.faixa.clear();
    await this.pessoa.andarAte(X_MAXIMO);
  }

  private perceberMudanca(): MudancaDeZona | undefined {
    const zona = classificarDistancia(this.limites, this.pessoa.x - FOCINHO_DO_ANIMAL);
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
      this.faixa.fillRect(FOCINHO_DO_ANIMAL + inicio + 1, 174, fim - inicio - 2, atual ? 4 : 2);
    });
  }
}
