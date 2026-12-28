import type Phaser from 'phaser';
import type { Gesto, QuemPassa } from '../conteudo/esquemas';
import { CHAO } from '../arte/entardecer/composicao';
import { PessoaAnimada } from './pessoa-animada';

const FORA_DA_CENA = 660;

export class VisitaEmCena {
  private readonly pessoa: PessoaAnimada;

  constructor(cena: Phaser.Scene, quem: QuemPassa) {
    this.pessoa = new PessoaAnimada(cena, quem, FORA_DA_CENA, CHAO.pessoas);
  }

  async chegar(x: number, aoChegar: Gesto = 'parado'): Promise<void> {
    await this.pessoa.andarAte(x);
    this.pessoa.assumirGesto(aoChegar);
  }

  irEmbora(): Promise<void> {
    return this.pessoa.andarAte(FORA_DA_CENA);
  }
}
