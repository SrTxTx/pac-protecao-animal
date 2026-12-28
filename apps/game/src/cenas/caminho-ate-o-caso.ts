import type Phaser from 'phaser';
import { buscarZona } from '../conteudo/biblioteca';
import type { IdDaZona } from '../conteudo/esquema-da-zona';
import { definirObjetivo, localizarObjetivo } from '../conteudo/objetivo';
import type { Objetivo } from '../conteudo/objetivo';
import type { Ponto } from '../dominio/deslocamento';
import type { CasoNoMapaDaCidade } from '../interface/mapa-da-cidade';
import { descreverObjetivo } from '../textos';
import type { ContextoDoJogo } from './contexto';
import { SetaDoObjetivo } from './seta-do-objetivo';
import { emPixels } from './terreno-do-mapa';

const ALTURA_DO_JOGADOR = 58;
const PERTO_DO_TOPO = 200;

export class CaminhoAteOCaso {
  private readonly seta: SetaDoObjetivo;
  private readonly objetivo: Objetivo | undefined;
  private readonly destino: Ponto | undefined;

  constructor(private readonly cena: Phaser.Scene, private readonly contexto: ContextoDoJogo, private readonly zonaId: IdDaZona) {
    this.seta = new SetaDoObjetivo(cena);
    this.objetivo = definirObjetivo(contexto.progresso);
    this.destino = this.objetivo && emPixels(localizarObjetivo(this.objetivo, zonaId));
    cena.events.once('shutdown', () => contexto.lembrete.esconder());
  }

  get marcaNoMapa(): CasoNoMapaDaCidade | undefined {
    const { objetivo } = this;
    return objetivo && { zonaId: objetivo.zonaId, posicao: localizarObjetivo(objetivo, objetivo.zonaId) };
  }

  mostrar(jogador: Ponto): void {
    if (this.objetivo) this.contexto.lembrete.mostrar(this.descrever(this.objetivo));
    this.seta.apontar(jogador, this.destino);
    this.descobrirJogador(jogador);
  }

  private descobrirJogador({ y }: Ponto): void {
    const topoDoJogador = y - ALTURA_DO_JOGADOR - this.cena.cameras.main.scrollY;
    const { escala } = this.contexto.palco.vista;
    this.contexto.lembrete.darPassagem(topoDoJogador < PERTO_DO_TOPO ? topoDoJogador * escala : Infinity);
  }

  pausar(): void {
    this.seta.esconder();
  }

  private descrever({ zonaId, lembrete }: Objetivo): string {
    return descreverObjetivo(lembrete, zonaId === this.zonaId ? undefined : buscarZona(zonaId).nome);
  }
}
