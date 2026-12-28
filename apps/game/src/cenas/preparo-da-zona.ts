import type { Textures } from 'phaser';
import type { AnimalVisivel } from '../arte/animal-fisico';
import { MODELOS } from '../arte/mapa/modelos';
import { buscarZona } from '../conteudo/biblioteca';
import type { IdDaZona, TipoDeObjeto } from '../conteudo/esquema-da-zona';
import { COLUNAS_DA_FOLHA, localizarNaFolha } from '../arte/mapa/folha-de-quadros';
import { TOTAL_DE_QUADROS_DO_ANIMAL } from '../dominio/atitudes-do-animal';
import { Atelie } from './atelie';
import { registrarTela, texturaDoAnimal, texturaDoChao, texturaDoObjeto } from './texturas';

export class PreparoDaZona {
  private readonly atelie = new Atelie();
  private readonly prontas = new Set<IdDaZona>();
  private readonly preparos = new Map<string, Promise<void>>();

  constructor(private readonly texturas: Textures.TextureManager) {}

  estaPronta(zonaId: IdDaZona): boolean {
    return this.prontas.has(zonaId);
  }

  async preparar(zonaId: IdDaZona, urgente = true): Promise<void> {
    const tipos = [...new Set(buscarZona(zonaId).objetos.map(({ tipo }) => tipo))];
    await Promise.all([...tipos.map(tipo => this.prepararObjeto(tipo, urgente)), this.prepararTerreno(zonaId, urgente)]);
    this.prontas.add(zonaId);
  }

  adiantarVizinhas(zonaId: IdDaZona): void {
    buscarZona(zonaId).passagens.forEach(({ destino }) => void this.preparar(destino, false));
  }

  prepararAnimal(id: string, animal: AnimalVisivel): Promise<void> {
    const chave = texturaDoAnimal(id);
    const { especie, porte, condicao, visual } = animal;
    return this.umaVez(chave, async () => {
      const tela = await this.atelie.pintar({ tipo: 'animal', animal: { especie, porte, condicao, visual } }, true);
      registrarTela(this.texturas, chave, tela);
      this.dividirFolhaDoAnimal(chave);
    });
  }

  private dividirFolhaDoAnimal(chave: string): void {
    const textura = this.texturas.get(chave);
    const { width, height } = textura.getSourceImage();
    const [largura, altura] = [width / COLUNAS_DA_FOLHA, height / Math.ceil(TOTAL_DE_QUADROS_DO_ANIMAL / COLUNAS_DA_FOLHA)];
    for (let quadro = 0; quadro < TOTAL_DE_QUADROS_DO_ANIMAL; quadro++) {
      const { coluna, linha } = localizarNaFolha(quadro);
      textura.add(quadro, 0, coluna * largura, linha * altura, largura, altura);
    }
  }

  private prepararTerreno(zonaId: IdDaZona, urgente: boolean): Promise<void> {
    const chave = texturaDoChao(zonaId);
    return this.umaVez(chave, async () => registrarTela(this.texturas, chave, await this.atelie.pintar({ tipo: 'terreno', zonaId }, urgente)));
  }

  private prepararObjeto(objeto: TipoDeObjeto, urgente: boolean): Promise<void> {
    const chave = texturaDoObjeto(objeto);
    const { balanco, largura } = MODELOS[objeto];
    return this.umaVez(chave, async () => registrarTela(this.texturas, chave, await this.atelie.pintar({ tipo: 'objeto', objeto }, urgente), balanco ? largura : undefined));
  }

  private umaVez(chave: string, preparar: () => Promise<void>): Promise<void> {
    const preparo = this.preparos.get(chave) ?? preparar();
    this.preparos.set(chave, preparo);
    return preparo;
  }
}
