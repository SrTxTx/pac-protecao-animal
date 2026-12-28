import type Phaser from 'phaser';
import type { FeiraDaZona } from '../conteudo/esquema-da-zona';
import { ruido } from '../arte/pincel';
import { distanciaEntre } from '../dominio/deslocamento';
import type { Ponto } from '../dominio/deslocamento';
import { PessoaNoMapa } from './pessoa-no-mapa';
import { emPixels } from './terreno-do-mapa';
import { TEXTURA } from './texturas';
import { pedeMenosMovimento } from '../interface/movimento';

const VELOCIDADE = 30;
const PAUSA = { minima: 1900, variacao: 4600 };
const ATENCAO = 80;
const INTERVALO_MAXIMO = 50;
const PARADO: Ponto = { x: 0, y: 0 };

export class CuidadorDaFeira {
  private readonly pessoa: PessoaNoMapa;
  private readonly pontas: readonly [Ponto, Ponto];
  private readonly semMovimento = pedeMenosMovimento();
  private indo: 0 | 1 = 1;
  private esperaAte = 0;
  private pausas = 0;

  constructor(cena: Phaser.Scene, { aparencia, x, y, ate }: FeiraDaZona['cuidadores'][number]) {
    this.pontas = [emPixels({ x, y }), emPixels({ x: ate, y })];
    this.pessoa = new PessoaNoMapa(cena, TEXTURA[aparencia], this.pontas[0]);
  }

  atualizar(tempo: number, intervalo: number, visitante: Ponto): void {
    if (distanciaEntre(this.pessoa.posicao, visitante) < ATENCAO) this.atender(visitante);
    else if (tempo > this.esperaAte && !this.semMovimento) this.caminhar(tempo, Math.min(intervalo, INTERVALO_MAXIMO));
    this.pessoa.animar(tempo);
  }

  private sortearPausa(): number {
    return PAUSA.minima + ruido(this.pontas[0].x + ++this.pausas * 7.1, this.pontas[0].y) * PAUSA.variacao;
  }

  private atender(visitante: Ponto): void {
    this.pessoa.irPara(this.pessoa.posicao, PARADO);
    this.pessoa.olharPara(visitante);
  }

  private caminhar(tempo: number, intervalo: number): void {
    const { x, y } = this.pessoa.posicao;
    const falta = this.pontas[this.indo].x - x;
    const passo = Math.min(Math.abs(falta), (VELOCIDADE * intervalo) / 1000) * Math.sign(falta);
    this.pessoa.irPara({ x: x + passo, y }, { x: Math.sign(falta), y: 0 });
    if (Math.abs(falta) > 1) return;
    this.pessoa.irPara(this.pessoa.posicao, PARADO);
    this.pessoa.olharParaBaixo();
    this.indo = this.indo ? 0 : 1;
    this.esperaAte = tempo + this.sortearPausa();
  }
}
