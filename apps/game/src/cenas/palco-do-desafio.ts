import type Phaser from 'phaser';
import type { CenaDoDesafio } from '../arte/palco/acontecimentos-da-cena';
import { BarulhosDaRua } from '../arte/palco/barulhos-da-rua';
import type { ElementoDaCena } from '../arte/palco/elemento-da-cena';
import { FolhasNoChao } from '../arte/palco/folhas-no-chao';
import type { MarcosDaCena, PincelDaCena } from '../arte/palco/pincel-da-cena';
import { Sabia } from '../arte/palco/sabia';
import { VentoNaCena } from '../arte/palco/vento-na-cena';
import { VozDaPessoa } from '../arte/palco/voz-da-pessoa';
import { CHAO } from '../arte/entardecer/composicao';
import type { ReacaoAoDesafio } from '../arte/reacao-ao-desafio';
import { pedeMenosMovimento } from '../interface/movimento';
import { PROFUNDIDADE } from './ambiente';
import type { AnimalAnimado } from './animal-animado';
import type { PessoaAnimada } from './pessoa-animada';

type QuemJoga = Pick<PessoaAnimada, 'boca' | 'peito' | 'reagirAoDesafio' | 'encerrarDesafio'>;

const INTERVALO_MAXIMO = 60;
const MEIO_DO_ANIMAL = { x: 66, y: 62 };

export class PalcoDoDesafio {
  private readonly noChao: Phaser.GameObjects.Graphics;
  private readonly naFrente: Phaser.GameObjects.Graphics;
  private readonly elementosDoChao: readonly ElementoDaCena[] = [new FolhasNoChao()];
  private readonly elementosDaFrente: readonly ElementoDaCena[];
  private cenaAtual: CenaDoDesafio | undefined;

  constructor(private readonly cena: Phaser.Scene, private readonly pessoa: QuemJoga, private readonly animal: AnimalAnimado) {
    this.noChao = cena.add.graphics().setDepth(PROFUNDIDADE.personagens - 1);
    this.naFrente = cena.add.graphics().setDepth(PROFUNDIDADE.personagens + 2);
    const comMovimento = !pedeMenosMovimento();
    const barulhos = new BarulhosDaRua(origem => animal.notarBarulho(origem), comMovimento);
    this.elementosDaFrente = [barulhos, new VozDaPessoa(), new Sabia(), ...(comMovimento ? [new VentoNaCena()] : [])];
  }

  acompanhar(reacao: ReacaoAoDesafio, intervalo: number): void {
    this.cenaAtual = reacao.patinhas ? undefined : reacao.cena;
    this.pessoa.reagirAoDesafio(reacao, intervalo);
    this.animal.reagirAoDesafio(reacao, intervalo);
  }

  encerrar(fim?: { readonly deixarTigela: boolean }): void {
    this.cenaAtual = undefined;
    this.animal.encerrarDesafio();
    this.pessoa.encerrarDesafio(fim);
  }

  atualizar(intervaloDoQuadro: number): void {
    const intervalo = Math.min(intervaloDoQuadro, INTERVALO_MAXIMO);
    const marcos = this.localizarMarcos();
    [{ tela: this.noChao, elementos: this.elementosDoChao }, { tela: this.naFrente, elementos: this.elementosDaFrente }].forEach(({ tela, elementos }) => {
      const pincel = criarPincelDaCena(tela.clear());
      elementos.forEach(elemento => {
        elemento.avancar(intervalo, this.cenaAtual, marcos);
        elemento.desenhar(pincel, marcos);
      });
    });
  }

  private localizarMarcos(): MarcosDaCena {
    const { scrollX, width } = this.cena.cameras.main;
    return { animal: this.animal.localizarNoCorpo(MEIO_DO_ANIMAL), boca: this.pessoa.boca, peito: this.pessoa.peito, chao: CHAO.animal, esquerda: scrollX, direita: scrollX + width };
  }
}

const criarPincelDaCena = (tela: Phaser.GameObjects.Graphics): PincelDaCena => ({
  pintar: (x, y, largura, altura, cor, opacidade = 1) => tela.fillStyle(Number.parseInt(cor.slice(1), 16), opacidade).fillRect(x, y, largura, altura)
});
