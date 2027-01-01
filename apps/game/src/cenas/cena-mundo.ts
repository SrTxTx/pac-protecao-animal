import Phaser from 'phaser';
import { TILE } from '../arte/mapa/cores';
import { buscarAnimal, buscarCaso, buscarMorador, buscarZona, comecaPeloCuidado, listarTodosOsCasos, vestirParaAcolhimento } from '../conteudo/biblioteca';
import type { Zona } from '../conteudo/esquema-da-zona';
import type { Animal } from '../conteudo/esquemas';
import { ehObjetivo, receberConviteDoObjetivo } from '../conteudo/objetivo';
import { indicarProximaZona } from '../conteudo/proximo-caso';
import { distanciaEntre, estaLivre, mover } from '../dominio/deslocamento';
import type { Ponto, Terreno } from '../dominio/deslocamento';
import { PIXELS_DO_CICLO, VELOCIDADE_DA_PESSOA } from '../dominio/passo-da-pessoa';
import { abrirCatalogo } from '../interface/catalogo-aberto';
import type { Comando } from '../interface/controles';
import { criarMapaDaCidade } from '../interface/mapa-da-cidade';
import { perguntar } from '../interface/painel-de-perguntas';
import { Passadas } from '../som/passadas';
import { TEXTOS } from '../textos';
import { buscarSituacaoReal } from '../conteudo/vida-real';
import { convidarAConhecer } from '../textos-dos-moradores';
import { AnimalNoMapa } from './animal-no-mapa';
import { CaminhoAteOCaso } from './caminho-ate-o-caso';
import type { CoberturasDoMapa } from './coberturas-do-mapa';
import { ConvivioNoMapa } from './convivio-no-mapa';
import type { EtapaDoCuidado } from './convivio-no-mapa';
import { montarCenario } from './cenario-do-mapa';
import { CENA } from './contexto';
import type { ContextoDoJogo } from './contexto';
import { PessoaNoMapa } from './pessoa-no-mapa';
import type { PontoInterativo } from './ponto-interativo';
import { PreparoDaZona } from './preparo-da-zona';
import { receberJogador } from './recepcao';
import { areaEmPixels, emPixels, montarTerreno } from './terreno-do-mapa';
import { registrarTexturas, TEXTURA, texturaDoAnimal } from './texturas';
import type { VidaDoMapa } from './vida-do-mapa';

type PontoDeCaso = Zona['pontosDeCaso'][number];
type Passagem = Zona['passagens'][number];

const CENA_DO_TIPO = { 1: CENA.caso, 2: CENA.decisao, 3: CENA.risco, 4: CENA.decisao } as const;
const ALCANCE = 68;
const FOLGA_ACIMA_DO_JOGADOR = 12;
const CONVERSA = 130;
const ALTURA_DO_MARCADOR = 48;
const OPACIDADE_DE_OUTRO_CASO = 0.5;
const PASSO_MAXIMO_MS = 50;
const ESCURECER_MS = 220;
const CLAREAR_MS = 380;

export class CenaMundo extends Phaser.Scene {
  private preparo!: PreparoDaZona;
  private zona!: Zona;
  private jogador!: PessoaNoMapa;
  private guia!: PessoaNoMapa;
  private vida!: VidaDoMapa;
  private coberturas!: CoberturasDoMapa;
  private caminho!: CaminhoAteOCaso;
  private convivio!: ConvivioNoMapa;
  private terreno!: Terreno;
  private aberta = false;
  private aberturas = 0;
  private jogadorRecebido = false;
  private fixos: readonly PontoInterativo[] = [];
  private animaisDosCasos: readonly AnimalNoMapa[] = [];
  private readonly passadas = new Passadas(PIXELS_DO_CICLO.correndo);
  private dicaAtual = '';
  private pontoDoCaso: PontoDeCaso | undefined;
  private readonly instrucoes = window.matchMedia('(pointer: coarse)').matches ? TEXTOS.controlesDeToque : TEXTOS.controles;

  constructor(private readonly contexto: ContextoDoJogo) {
    super(CENA.mundo);
  }

  create(): void {
    const { controles, palco, progresso, som } = this.contexto;
    if (!this.textures.exists(TEXTURA.jogador)) registrarTexturas(this.textures);
    this.preparo ??= new PreparoDaZona(this.textures);
    this.aberta = false;
    this.zona = buscarZona(progresso.zonaAtual);
    palco.mostrar('mundo');
    som.ambientar({ musica: this.zona.id, zona: this.zona.id });
    this.contexto.atualizarTopo(this.zona.nome);
    const pararDeOuvir = controles.ouvir(comando => this.aoComando(comando));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, pararDeOuvir);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.contexto.faixa.esconder());
    void this.abrir();
  }

  override update(tempo: number, intervalo: number): void {
    if (!this.aberta) return;
    const { controles } = this.contexto;
    const direcao = this.interfaceAberta() || this.convivio.ocupado ? { x: 0, y: 0 } : controles.direcao;
    const velocidade = VELOCIDADE_DA_PESSOA[controles.correndo ? 'correndo' : 'andando'];
    this.jogador.irPara(mover(this.jogador.posicao, direcao, (velocidade * Math.min(intervalo, PASSO_MAXIMO_MS)) / 1000, this.terreno), direcao);
    this.jogador.animar(tempo);
    if (this.passadas.pisou(this.jogador.posicao)) this.contexto.som.tocar('passo');
    this.contexto.progresso.posicaoNoMapa = this.jogador.posicao;
    this.cumprimentarJogador();
    this.guia.animar(tempo);
    this.vida.atualizar(tempo, this.jogador.posicao);
    this.coberturas.revelar(this.jogador.posicao, intervalo);
    this.convivio.atualizar(tempo, intervalo);
    this.animaisDosCasos.forEach(animal => animal.atualizar(tempo, intervalo, this.jogador.posicao));
    if (this.interfaceAberta() || this.convivio.ocupado) {
      this.dicaAtual = '';
      this.caminho.pausar();
      return;
    }
    if (this.convivio.brincando) this.caminho.pausar();
    else this.caminho.mostrar(this.jogador.posicao);
    this.atualizarDica();
    this.atravessarPassagem();
  }

  private async abrir(): Promise<void> {
    const { faixa, progresso } = this.contexto;
    const { id, nome, descricao } = this.zona;
    const abertura = ++this.aberturas;
    const recepcao = this.jogadorRecebido ? undefined : receberJogador(this.contexto);
    this.jogadorRecebido = true;
    if (!this.preparo.estaPronta(id)) faixa.escrever(nome, TEXTOS.preparandoArea);
    await this.preparo.preparar(id);
    if (abertura !== this.aberturas) return;
    this.montarZona();
    this.preparo.adiantarVizinhas(id);
    this.aberta = true;
    if ((await recepcao) === 'recomecou') return this.reabrir();
    faixa.anunciar(nome, descricao);
    await this.convivio.atenderChamado();
    if (progresso.apresentacaoVista) await this.anunciarCaso();
    else await this.apresentar();
  }

  private reabrir(): void {
    this.aberta = false;
    this.scene.restart();
  }

  private montarZona(): void {
    const { guia } = this.zona;
    this.pontoDoCaso = this.zona.pontosDeCaso.find(({ casoId }) => !this.casoCompleto(casoId));
    ({ vida: this.vida, coberturas: this.coberturas } = montarCenario(this, this.zona));
    this.caminho = new CaminhoAteOCaso(this, this.contexto, this.zona.id);
    this.terreno = montarTerreno(this.zona);
    this.guia = new PessoaNoMapa(this, TEXTURA[guia.aparencia], emPixels(guia));
    this.jogador = new PessoaNoMapa(this, TEXTURA.jogador, this.ondeComecar());
    this.cameras.main.startFollow(this.jogador.alvo, true).setFollowOffset(0, FOLGA_ACIMA_DO_JOGADOR);
    this.cameras.main.fadeIn(CLAREAR_MS, 18, 12, 32);
    this.convivio = new ConvivioNoMapa(this, this.contexto, { preparo: this.preparo, zona: this.zona, terreno: this.terreno, jogador: this.jogador, aoCuidar: (id, etapa) => this.cuidar(id, etapa) });
    this.animaisDosCasos = [];
    this.fixos = [...this.criarAcolhidos(), ...this.criarCaso(), this.criarGuia(), ...this.criarLugares()];
    this.dicaAtual = '';
  }

  private ondeComecar(): Ponto {
    const { posicaoNoMapa } = this.contexto.progresso;
    return posicaoNoMapa && estaLivre(posicaoNoMapa, this.terreno) ? posicaoNoMapa : emPixels(this.zona.inicio);
  }

  private interfaceAberta(): boolean {
    return this.contexto.painel.ocupado || this.contexto.janela.aberta;
  }

  private cumprimentarJogador(): void {
    const { guia, jogador } = this;
    if (distanciaEntre(guia.posicao, jogador.posicao) < CONVERSA) guia.olharPara(jogador.posicao);
    else guia.olharParaBaixo();
  }

  private criarAcolhidos(): PontoInterativo[] {
    return this.zona.acolhidos.filter(({ casoId }) => this.casoCompleto(casoId)).map(({ casoId, ...ponto }) => {
      const animal = buscarAnimal(buscarCaso(casoId).animalId);
      void this.mostrarAnimalDoCaso(vestirParaAcolhimento(animal), ponto);
      return { posicao: emPixels(ponto), dica: TEXTOS.dicaAcolhido, interagir: () => void this.visitar(animal) };
    });
  }

  private criarCaso(): PontoInterativo[] {
    const { pontoDoCaso } = this;
    if (!pontoDoCaso) return [];
    void this.mostrarAnimalDoCaso(buscarAnimal(buscarCaso(pontoDoCaso.casoId).animalId), pontoDoCaso);
    this.marcar(emPixels(pontoDoCaso), ehObjetivo(this.contexto.progresso, pontoDoCaso.casoId));
    return [{ posicao: emPixels(pontoDoCaso), dica: TEXTOS.dicaCaso, interagir: () => this.iniciarCaso(pontoDoCaso.casoId) }];
  }

  private criarGuia(): PontoInterativo {
    const { zona: { guia }, pontoDoCaso, contexto: { progresso } } = this;
    const coordena = guia.aparencia === 'coordenadora';
    const autor = coordena ? TEXTOS.coordenadora : TEXTOS.tratadora;
    const semObjetivo = [...(coordena ? TEXTOS.zonaConcluida : guia.textos), indicarProximaZona(progresso)];
    const textos = pontoDoCaso && ehObjetivo(progresso, pontoDoCaso.casoId) ? [buscarCaso(pontoDoCaso.casoId).convite] : semObjetivo;
    const podeRever = coordena && progresso.completouTodos(listarTodosOsCasos());
    return { posicao: emPixels(guia), dica: TEXTOS.dicaCoordenadora, interagir: () => void (podeRever ? this.oferecerEncerramento() : this.conversar(autor, textos)) };
  }

  private async oferecerEncerramento(): Promise<void> {
    const { painel } = this.contexto;
    const opcoes = [{ id: 'rever', rotulo: TEXTOS.reverEncerramento }, { id: 'depois', rotulo: TEXTOS.agoraNao }] as const;
    const escolha = await perguntar(painel, { titulo: TEXTOS.coordenadora, mensagem: TEXTOS.convidarParaRever, opcoes });
    if (escolha === 'rever') this.scene.start(CENA.final);
    else painel.mostrarDica((this.dicaAtual = TEXTOS.dicaCoordenadora));
  }

  private criarLugares(): PontoInterativo[] {
    return this.zona.lugares.map(({ nome, textos, ...ponto }) => ({ posicao: emPixels(ponto), dica: TEXTOS.dicaLugar, interagir: () => void this.conversar(nome, textos) }));
  }

  private async mostrarAnimalDoCaso(animal: Animal, ponto: Ponto): Promise<void> {
    const { zona } = this;
    await this.preparo.prepararAnimal(animal.id, animal);
    if (this.zona !== zona || !this.scene.isActive()) return;
    this.animaisDosCasos = [...this.animaisDosCasos, new AnimalNoMapa(this, texturaDoAnimal(animal.id), emPixels(ponto), 'quieto', this.terreno, animal.especie)];
  }

  private marcar({ x, y }: Ponto, ehProximo: boolean): void {
    const marcador = this.add.image(x + 8, y - ALTURA_DO_MARCADOR, TEXTURA.marcador).setOrigin(0.5, 1).setDepth(Number.MAX_SAFE_INTEGER).setAlpha(ehProximo ? 1 : OPACIDADE_DE_OUTRO_CASO);
    if (ehProximo) this.tweens.add({ targets: marcador, y: marcador.y - 9, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  private casoCompleto(casoId: string): boolean {
    return this.contexto.progresso.estadoDaFicha(casoId) === 'completa';
  }

  private async apresentar(): Promise<void> {
    const { progresso } = this.contexto;
    await this.conversar(TEXTOS.coordenadora, TEXTOS.apresentacao);
    progresso.apresentacaoVista = true;
    if (this.pontoDoCaso) progresso.receberConvite(this.pontoDoCaso.casoId);
  }

  private async anunciarCaso(): Promise<void> {
    const { pontoDoCaso } = this;
    if (!pontoDoCaso || !receberConviteDoObjetivo(this.contexto.progresso, pontoDoCaso.casoId)) return;
    await this.conversar(TEXTOS.radio, [buscarCaso(pontoDoCaso.casoId).convite]);
  }

  private async conversar(autor: string, paginas: readonly string[]): Promise<void> {
    await this.contexto.painel.conversar(autor, paginas);
    this.dicaAtual = '';
  }

  private async visitar({ id, nome, acolhimento, carinho, moradorId }: Animal): Promise<void> {
    await this.conversar(nome, [acolhimento, convidarAConhecer(buscarMorador(moradorId), buscarSituacaoReal(moradorId))]);
    if (carinho) this.cuidar(id, 'carinho');
  }

  private cuidar(convidadoId: string, etapa: EtapaDoCuidado): void {
    this.scene.start(CENA.carinho, { convidadoId, etapa });
  }

  private maisProximo(): PontoInterativo | undefined {
    const distancia = ({ posicao }: PontoInterativo): number => distanciaEntre(posicao, this.jogador.posicao);
    return [...this.fixos, ...this.convivio.interativos].filter(ponto => distancia(ponto) <= ALCANCE).sort((a, b) => distancia(a) - distancia(b))[0];
  }

  private atualizarDica(): void {
    const dica = this.maisProximo()?.dica ?? this.convivio.dica ?? this.instrucoes;
    if (dica === this.dicaAtual) return;
    this.dicaAtual = dica;
    this.contexto.painel.mostrarDica(dica);
  }

  private aoComando(comando: Comando): void {
    if (!this.aberta || this.convivio.ocupado) return;
    const { janela, progresso } = this.contexto;
    const { x, y } = this.jogador.posicao;
    if (comando === 'confirmar' && !this.convivio.confirmar()) this.maisProximo()?.interagir();
    if (comando === 'menu') void abrirCatalogo(janela, progresso);
    if (comando === 'mapa') void janela.abrir(criarMapaDaCidade(progresso, { x: x / TILE, y: y / TILE }, this.caminho.marcaNoMapa), TEXTOS.fechar);
  }

  private atravessarPassagem(): void {
    const { x, y } = this.jogador.posicao;
    const passagem = this.zona.passagens.find(area => {
      const { x: esquerda, y: topo, largura, altura } = areaEmPixels(area);
      return x >= esquerda && x <= esquerda + largura && y >= topo && y <= topo + altura;
    });
    if (passagem) this.mudarDeArea(passagem);
  }

  private mudarDeArea({ destino, chegada }: Passagem): void {
    const { progresso, som } = this.contexto;
    this.aberta = false;
    som.tocar('passagem');
    progresso.zonaAtual = destino;
    progresso.posicaoNoMapa = emPixels(chegada);
    this.cameras.main.fadeOut(ESCURECER_MS, 18, 12, 32);
    this.time.delayedCall(ESCURECER_MS, () => this.scene.restart());
  }

  private iniciarCaso(casoId: string): void {
    const caso = buscarCaso(casoId);
    this.scene.start(comecaPeloCuidado(caso) ? CENA.caso : CENA_DO_TIPO[caso.tipo], { casoId });
  }
}
