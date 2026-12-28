import Phaser from 'phaser';
import { TILE } from '../arte/chao-do-mapa';
import { OBJETOS } from '../arte/objetos-do-mapa';
import type { Direcao } from '../arte/pessoas';
import { zonaCentro } from '../conteudo/biblioteca';
import { distanciaEntre, mover } from '../dominio/deslocamento';
import type { Ponto, Retangulo, Terreno } from '../dominio/deslocamento';
import type { Comando } from '../interface/controles';
import { criarCatalogo, criarTelaDeAbertura } from '../interface/telas';
import { TEXTOS } from '../textos';
import { CENA } from './contexto';
import type { ContextoDoJogo } from './contexto';
import { quadroDaPessoa, registrarTexturas, TEXTURA, texturaDoObjeto } from './texturas';

interface PontoInterativo {
  readonly posicao: Ponto;
  readonly dica: string;
  interagir(): void;
}

const VELOCIDADE = 72;
const ALCANCE = 34;
const FOLGA_ACIMA_DO_JOGADOR = 34;
const MS_POR_PASSO = 130;
const PASSO_MAXIMO_MS = 50;

const emPixels = ({ x, y }: Ponto): Ponto => ({ x: x * TILE, y: y * TILE });

export class CenaMundo extends Phaser.Scene {
  private jogador!: Phaser.GameObjects.Image;
  private direcao: Direcao = 'baixo';
  private terreno!: Terreno;
  private interativos: readonly PontoInterativo[] = [];
  private dicaAtual = '';
  private readonly instrucoes = window.matchMedia('(pointer: coarse)').matches ? TEXTOS.controlesDeToque : TEXTOS.controles;

  constructor(private readonly contexto: ContextoDoJogo) {
    super(CENA.mundo);
  }

  create(): void {
    if (!this.textures.exists(TEXTURA.chao)) registrarTexturas(this.textures);
    this.montarMapa();
    this.montarPersonagens();
    this.interativos = this.criarInterativos();
    this.dicaAtual = '';
    const pararDeOuvir = this.contexto.controles.ouvir(comando => this.aoComando(comando));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, pararDeOuvir);
    this.contexto.atualizarTopo(zonaCentro.nome);
    if (!this.contexto.progresso.apresentacaoVista) void this.apresentar();
  }

  override update(tempo: number, intervalo: number): void {
    const { controles } = this.contexto;
    const direcao = this.interfaceAberta() ? { x: 0, y: 0 } : controles.direcao;
    this.andar(direcao, Math.min(intervalo, PASSO_MAXIMO_MS));
    this.animarPassos(direcao, tempo);
    if (!this.interfaceAberta()) this.atualizarDica();
  }

  private interfaceAberta(): boolean {
    return this.contexto.painel.ocupado || this.contexto.janela.aberta;
  }

  private montarMapa(): void {
    const largura = zonaCentro.colunas * TILE;
    const altura = zonaCentro.linhas * TILE;
    this.add.image(0, 0, TEXTURA.chao).setOrigin(0).setDepth(-1);
    const objetos = zonaCentro.objetos.flatMap(({ tipo, x, y, repetir }) => Array.from({ length: repetir }, (_, indice) => ({ tipo, x: (x + indice) * TILE, y: y * TILE })));
    objetos.forEach(({ tipo, x, y }) => this.add.image(x, y, texturaDoObjeto(tipo)).setOrigin(0, 1).setDepth(y));
    const bases = objetos.map(({ tipo, x, y }): Retangulo => {
      const { base } = OBJETOS[tipo];
      return { x: x + base.recuo, y: y - base.altura, largura: base.largura, altura: base.altura };
    });
    const bloqueios = zonaCentro.bloqueios.map(({ x, y, colunas, linhas }): Retangulo => ({ x: x * TILE, y: y * TILE, largura: colunas * TILE, altura: linhas * TILE }));
    this.terreno = { largura, altura, obstaculos: [...bases, ...bloqueios, corpoParado(emPixels(zonaCentro.coordenadora))] };
    this.cameras.main.setBounds(0, 0, largura, altura);
  }

  private montarPersonagens(): void {
    const inicio = this.contexto.progresso.posicaoNoMapa ?? emPixels(zonaCentro.inicio);
    const coordenadora = emPixels(zonaCentro.coordenadora);
    this.add.image(coordenadora.x, coordenadora.y, TEXTURA.coordenadora, quadroDaPessoa('baixo', 0)).setOrigin(0.5, 1).setDepth(coordenadora.y);
    this.jogador = this.add.image(inicio.x, inicio.y, TEXTURA.jogador, quadroDaPessoa(this.direcao, 0)).setOrigin(0.5, 1).setDepth(inicio.y);
    this.cameras.main.startFollow(this.jogador, true).setFollowOffset(0, FOLGA_ACIMA_DO_JOGADOR);
    zonaCentro.pontosDeCaso.filter(({ casoId }) => !this.casoCompleto(casoId)).forEach(ponto => this.montarCaso(emPixels(ponto)));
  }

  private montarCaso({ x, y }: Ponto): void {
    this.add.image(x, y, TEXTURA.cachorroNoMapa).setOrigin(0.5, 1).setDepth(y);
    const marcador = this.add.image(x, y - 24, TEXTURA.marcador).setOrigin(0.5, 1).setDepth(Number.MAX_SAFE_INTEGER);
    this.tweens.add({ targets: marcador, y: y - 29, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  private criarInterativos(): PontoInterativo[] {
    const { painel } = this.contexto;
    const casos = zonaCentro.pontosDeCaso
      .filter(({ casoId }) => !this.casoCompleto(casoId))
      .map((ponto): PontoInterativo => ({ posicao: emPixels(ponto), dica: TEXTOS.dicaCaso, interagir: () => this.iniciarCaso(ponto.casoId) }));
    return [
      ...casos,
      { posicao: emPixels(zonaCentro.coordenadora), dica: TEXTOS.dicaCoordenadora, interagir: () => void this.conversar(TEXTOS.coordenadora, casos.length ? TEXTOS.lembreteDoCaso : TEXTOS.casoResolvido) },
      { posicao: emPixels(zonaCentro.placa), dica: TEXTOS.dicaPlaca, interagir: () => void painel.conversar(TEXTOS.placa, TEXTOS.textoDaPlaca).then(() => this.renovarDica()) }
    ];
  }

  private casoCompleto(casoId: string): boolean {
    return this.contexto.progresso.estadoDaFicha(casoId) === 'completa';
  }

  private async apresentar(): Promise<void> {
    const { janela, progresso } = this.contexto;
    await janela.abrir(criarTelaDeAbertura(), TEXTOS.comecar);
    progresso.apresentacaoVista = true;
    await this.conversar(TEXTOS.coordenadora, TEXTOS.apresentacao);
  }

  private async conversar(autor: string, paginas: readonly string[]): Promise<void> {
    await this.contexto.painel.conversar(autor, paginas);
    this.renovarDica();
  }

  private andar(direcao: Ponto, intervalo: number): void {
    const { x, y } = mover(this.jogador, direcao, (VELOCIDADE * intervalo) / 1000, this.terreno);
    this.jogador.setPosition(x, y).setDepth(y);
  }

  private animarPassos({ x, y }: Ponto, tempo: number): void {
    const andando = x !== 0 || y !== 0;
    if (x !== 0) this.direcao = x > 0 ? 'direita' : 'esquerda';
    else if (y !== 0) this.direcao = y > 0 ? 'baixo' : 'cima';
    this.jogador.setFrame(quadroDaPessoa(this.direcao, andando ? Math.floor(tempo / MS_POR_PASSO) % 4 : 0));
  }

  private maisProximo(): PontoInterativo | undefined {
    return this.interativos.find(({ posicao }) => distanciaEntre(posicao, this.jogador) <= ALCANCE);
  }

  private atualizarDica(): void {
    const dica = this.maisProximo()?.dica ?? this.instrucoes;
    if (dica === this.dicaAtual) return;
    this.dicaAtual = dica;
    this.contexto.painel.mostrarDica(dica);
  }

  private renovarDica(): void {
    this.dicaAtual = '';
  }

  private aoComando(comando: Comando): void {
    if (comando === 'confirmar') this.maisProximo()?.interagir();
    if (comando === 'menu') void this.contexto.janela.abrir(criarCatalogo(this.contexto.progresso), TEXTOS.fechar);
  }

  private iniciarCaso(casoId: string): void {
    this.contexto.progresso.posicaoNoMapa = { x: this.jogador.x, y: this.jogador.y };
    this.scene.start(CENA.caso, { casoId });
  }
}

function corpoParado({ x, y }: Ponto): Retangulo {
  return { x: x - 6, y: y - 6, largura: 12, altura: 6 };
}
