import type Phaser from 'phaser';
import { criarElemento } from '../interface/elementos';
import type { JogoPausavel } from '../interface/menu-de-pausa';
import { CENA } from './contexto';
import type { ContextoDoJogo } from './contexto';

const MUSICA_NA_PAUSA = 0.35;

export class PausaDoJogo implements JogoPausavel {
  private pausadas: readonly Phaser.Scene[] = [];

  constructor(private readonly jogo: Phaser.Game, private readonly contexto: ContextoDoJogo) {}

  get foraDoMapa(): boolean {
    return this.pausadas.some(({ scene }) => scene.key !== CENA.mundo);
  }

  pausar(): void {
    this.pausadas = this.jogo.scene.getScenes(true);
    this.pausadas.forEach(({ sys }) => sys.pause());
    this.contexto.som.baixarMusica('pausa', MUSICA_NA_PAUSA);
  }

  continuar(): void {
    this.pausadas.forEach(({ sys }) => sys.resume());
    this.contexto.som.voltarMusica('pausa');
  }

  irParaOMapa(): void {
    const { binoculo, legenda, painel, pontos, quadro } = this.contexto;
    [binoculo, pontos, quadro].forEach(sobreposto => sobreposto.fechar());
    legenda.esconder();
    painel.exibir(criarElemento('p', { classe: 'dica' }));
    this.pausadas.forEach(({ scene }) => scene.start(CENA.mundo));
  }
}
