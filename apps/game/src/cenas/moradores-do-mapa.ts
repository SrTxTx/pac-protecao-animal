import type Phaser from 'phaser';
import { buscarMorador } from '../conteudo/biblioteca';
import type { Zona } from '../conteudo/esquema-da-zona';
import type { Convivio, Morador } from '../conteudo/esquemas';
import type { Ponto, Terreno } from '../dominio/deslocamento';
import type { Progresso } from '../dominio/progresso';
import { AnimalNoMapa } from './animal-no-mapa';
import type { JeitoDoAnimal } from './animal-no-mapa';
import type { PreparoDaZona } from './preparo-da-zona';
import { emPixels, montarTerrenoDosAnimais } from './terreno-do-mapa';
import { texturaDoAnimal } from './texturas';

export interface MoradorNoMapa {
  readonly morador: Morador;
  readonly animal: AnimalNoMapa;
}

interface PecasDosMoradores {
  readonly preparo: PreparoDaZona;
  readonly zona: Zona;
  readonly progresso: Progresso;
  visitante(): Ponto;
}

const JEITOS: Readonly<Partial<Record<Convivio, JeitoDoAnimal>>> = { desconfiado: 'timido', assustado: 'timido', dormindo: 'dorminhoco' };

export class MoradoresDoMapa {
  private readonly chegadas: ReadonlyMap<string, Promise<MoradorNoMapa | undefined>>;
  private perdidos: readonly MoradorNoMapa[] = [];
  private readonly terreno: Terreno;
  private ativa = true;

  constructor(private readonly cena: Phaser.Scene, private readonly pecas: PecasDosMoradores) {
    const { zona, progresso } = pecas;
    this.terreno = montarTerrenoDosAnimais(zona);
    cena.events.once('shutdown', () => { this.ativa = false; });
    const daqui = zona.moradores.filter(({ id }) => !progresso.foiResgatado(id));
    this.chegadas = new Map(daqui.map(({ id, ...lugar }) => [id, this.trazer(id, emPixels(lugar))]));
  }

  get presentes(): readonly MoradorNoMapa[] {
    return this.perdidos;
  }

  async esperar(moradorId: string): Promise<MoradorNoMapa | undefined> {
    return this.chegadas.get(moradorId);
  }

  retirar(moradorId: string): void {
    this.perdidos = this.perdidos.filter(({ morador }) => morador.id !== moradorId);
  }

  atualizar(tempo: number, intervalo: number): void {
    const visitante = this.pecas.visitante();
    this.perdidos.forEach(({ animal }) => animal.atualizar(tempo, intervalo, visitante));
  }

  private async trazer(id: string, lugar: Ponto): Promise<MoradorNoMapa | undefined> {
    const morador = buscarMorador(id);
    await this.pecas.preparo.prepararAnimal(id, morador);
    if (!this.ativa) return undefined;
    const animal = new AnimalNoMapa(this.cena, texturaDoAnimal(id), lugar, JEITOS[morador.convivio] ?? 'sociavel', this.terreno, morador.especie);
    const perdido = { morador, animal };
    this.perdidos = [...this.perdidos, perdido];
    return perdido;
  }
}
