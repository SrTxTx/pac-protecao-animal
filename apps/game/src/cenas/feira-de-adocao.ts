import type Phaser from 'phaser';
import { buscarMorador } from '../conteudo/biblioteca';
import type { Cercado, FeiraDaZona } from '../conteudo/esquema-da-zona';
import type { Morador } from '../conteudo/esquemas';
import type { Ponto, Terreno } from '../dominio/deslocamento';
import type { Progresso } from '../dominio/progresso';
import { AnimalNoMapa } from './animal-no-mapa';
import { CuidadorDaFeira } from './cuidador-da-feira';
import type { MoradorNoMapa } from './moradores-do-mapa';
import type { PreparoDaZona } from './preparo-da-zona';
import { emPixels } from './terreno-do-mapa';
import { texturaDoAnimal } from './texturas';
import { cercar, listarVagas } from './vagas-da-feira';

interface Canil {
  readonly especie: Morador['especie'];
  readonly terreno: Terreno;
  readonly vagas: readonly Ponto[];
  readonly entrada: readonly Ponto[];
  readonly ocupantes: Map<Ponto, string>;
}

interface PecasDaFeira {
  readonly preparo: PreparoDaZona;
  readonly progresso: Progresso;
  readonly terreno: Terreno;
}

export class FeiraDeAdocao {
  private readonly canis: readonly Canil[];
  private readonly cuidadores: readonly CuidadorDaFeira[];
  private acolhidos: readonly MoradorNoMapa[] = [];
  private ativa = true;

  constructor(private readonly cena: Phaser.Scene, { cercados, cuidadores }: FeiraDaZona, private readonly pecas: PecasDaFeira) {
    cena.events.once('shutdown', () => { this.ativa = false; });
    this.canis = cercados.map(cercado => this.montarCanil(cercado));
    this.cuidadores = cuidadores.map(cuidador => new CuidadorDaFeira(cena, cuidador));
    this.receberQuemEspera();
  }

  get presentes(): readonly MoradorNoMapa[] {
    return this.acolhidos;
  }

  get temEspera(): boolean {
    return this.pecas.progresso.listarNaFeira().length > this.acolhidos.length;
  }

  entradaPara(especie: Morador['especie']): readonly Ponto[] | undefined {
    return this.canis.find(canil => canil.especie === especie)?.entrada;
  }

  atualizar(tempo: number, intervalo: number, visitante: Ponto): void {
    this.cuidadores.forEach(cuidador => cuidador.atualizar(tempo, intervalo, visitante));
    this.acolhidos.forEach(({ animal }) => animal.atualizar(tempo, intervalo, visitante));
  }

  receberQuemEspera(): void {
    const naFeira = this.pecas.progresso.listarNaFeira().map(buscarMorador);
    this.canis.forEach(canil => {
      const alojados = new Set(canil.ocupantes.values());
      const livres = canil.vagas.filter(vaga => !canil.ocupantes.has(vaga));
      const esperando = naFeira.filter(({ id, especie }) => especie === canil.especie && !alojados.has(id));
      livres.slice(0, esperando.length).forEach((vaga, indice) => {
        const morador = esperando[indice];
        if (morador) void this.alojar(canil, vaga, morador);
      });
    });
  }

  retirar(moradorId: string): void {
    this.acolhidos = this.acolhidos.filter(({ morador }) => morador.id !== moradorId);
    this.canis.forEach(({ ocupantes }) => ocupantes.forEach((id, vaga) => { if (id === moradorId) ocupantes.delete(vaga); }));
    this.receberQuemEspera();
  }

  private montarCanil(cercado: Cercado): Canil {
    return { especie: cercado.especie, terreno: cercar(cercado, this.pecas.terreno), vagas: listarVagas(cercado), entrada: cercado.entrada.map(emPixels), ocupantes: new Map() };
  }

  private async alojar({ ocupantes, terreno }: Canil, vaga: Ponto, morador: Morador): Promise<void> {
    ocupantes.set(vaga, morador.id);
    await this.pecas.preparo.prepararAnimal(morador.id, morador);
    if (!this.ativa) return;
    const animal = new AnimalNoMapa(this.cena, texturaDoAnimal(morador.id), vaga, morador.convivio === 'dormindo' ? 'dorminhoco' : 'acolhido', terreno, morador.especie);
    this.acolhidos = [...this.acolhidos, { morador, animal }];
  }
}
