import Phaser from 'phaser';
import { CHAO } from '../arte/entardecer/composicao';
import { buscarAnimal, buscarCaso, buscarZona, listarCasosDaZona, vestirParaAcolhimento } from '../conteudo/biblioteca';
import { encerramento } from '../conteudo/encerramento';
import type { CenaDeDespedida } from '../conteudo/encerramento';
import type { Animal } from '../conteudo/esquemas';
import { criarRelatorio, criarTelaDeAjuda, criarTelaDoSeloFinal } from '../interface/telas-do-final';
import { pedeMenosMovimento } from '../interface/movimento';
import { juntarNomes, TEXTOS } from '../textos';
import { Ambiente } from './ambiente';
import { AnimalAnimado } from './animal-animado';
import { CENA } from './contexto';
import type { ContextoDoJogo } from './contexto';
import { Enquadramento } from './enquadramento';
import { PessoaAnimada } from './pessoa-animada';
import { cenarioDaZona } from './texturas-do-entardecer';

const LUGARES_DOS_ANIMAIS = [44, 160, 276] as const;
const QUEM_CUIDA = { x: 440, y: CHAO.pessoas };
const VOLUNTARIO = { x: 530, y: CHAO.pessoas + 5 };
const PASSEIO = { esquerda: 14, direita: 590, periodo: 2600 };
const CLAREAR_MS = 450;
const ESCURECER_MS = 260;

export class CenaFinal extends Phaser.Scene {
  private etapa = 0;
  private passeado = 0;
  private ambiente!: Ambiente;
  private enquadramento!: Enquadramento;
  private animais: readonly AnimalAnimado[] = [];
  private semMovimento = false;

  constructor(private readonly contexto: ContextoDoJogo) {
    super(CENA.final);
  }

  init({ etapa = 0 }: { etapa?: number }): void {
    this.etapa = etapa;
  }

  create(): void {
    const { palco, legenda, som } = this.contexto;
    const despedida = encerramento.cenas[this.etapa];
    if (!despedida) throw new Error(`Etapa ${this.etapa} não existe em encerramento.json`);
    palco.mostrar('caso');
    som.ambientar({ musica: 'final', zona: despedida.zonaId });
    palco.definirTensao(0);
    legenda.esconder();
    this.passeado = 0;
    this.semMovimento = pedeMenosMovimento();
    this.ambiente = new Ambiente(this, cenarioDaZona(despedida.zonaId));
    this.ambiente.definirCalma(1);
    this.enquadramento = new Enquadramento(this.cameras.main, palco);
    this.cameras.main.fadeIn(CLAREAR_MS, 18, 12, 32);
    void this.conduzir(despedida);
  }

  override update(tempo: number, intervalo: number): void {
    this.passeado += intervalo;
    const foco = this.escolherFoco();
    this.ambiente.atualizar(tempo, this.enquadramento.acompanhar(foco, foco));
    this.animais.forEach(animal => animal.atualizar(intervalo));
  }

  private escolherFoco(): number {
    const { esquerda, direita, periodo } = PASSEIO;
    const avanco = this.semMovimento ? 0 : (1 - Math.cos(this.passeado / periodo)) / 2;
    const meiaVista = this.contexto.palco.vista.largura / 2;
    const [inicio, fim] = [esquerda + meiaVista, direita - meiaVista];
    return inicio >= fim ? (esquerda + direita) / 2 : inicio + (fim - inicio) * avanco;
  }

  private async conduzir({ zonaId, quem, texto }: CenaDeDespedida): Promise<void> {
    const reunidos = listarCasosDaZona(zonaId).map(casoId => vestirParaAcolhimento(buscarAnimal(buscarCaso(casoId).animalId)));
    this.reunir(reunidos, quem);
    const temProxima = this.etapa + 1 < encerramento.cenas.length;
    const falas = temProxima ? [texto] : [texto, TEXTOS.animaisDeVerdade];
    await this.contexto.painel.conversar(`${buscarZona(zonaId).nome}: ${juntarNomes(reunidos.map(({ nome }) => nome))}`, falas);
    if (temProxima) return this.passarParaProxima();
    await this.mostrarTelas();
    this.scene.start(CENA.mundo);
  }

  private reunir(reunidos: readonly Animal[], quem: CenaDeDespedida['quem']): void {
    this.animais = LUGARES_DOS_ANIMAIS.flatMap((x, lugar) => {
      const animal = reunidos[lugar];
      return animal ? [new AnimalAnimado(this, animal, 'relaxado', x)] : [];
    });
    this.animais[1]?.sentar();
    new PessoaAnimada(this, quem, QUEM_CUIDA.x, QUEM_CUIDA.y).assumirGesto('agachado');
    new PessoaAnimada(this, 'voluntario', VOLUNTARIO.x, VOLUNTARIO.y).assumirGesto('acenando');
  }

  private passarParaProxima(): void {
    this.cameras.main.fadeOut(ESCURECER_MS, 18, 12, 32);
    this.time.delayedCall(ESCURECER_MS, () => this.scene.restart({ etapa: this.etapa + 1 }));
  }

  private async mostrarTelas(): Promise<void> {
    const { janela, progresso, som } = this.contexto;
    som.tocar('selo');
    await janela.abrir(criarTelaDoSeloFinal(progresso), TEXTOS.verRelatorio);
    await janela.abrir(criarRelatorio(progresso), TEXTOS.verComoAjudar);
    await janela.abrir(criarTelaDeAjuda(encerramento), TEXTOS.voltarAoMapa);
  }
}
