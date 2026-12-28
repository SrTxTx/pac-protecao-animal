import Phaser from 'phaser';
import { APARENCIAS_DAS_PESSOAS } from '../arte/pessoa-aparencia';
import { desenharPessoaDeFrente } from '../arte/mapa/pessoa-no-mapa';
import { alcancarCom } from '../arte/braco-que-alcanca';
import { CorpoDaPessoaEmCena } from '../arte/corpo-da-pessoa-em-cena';
import { criarTelaDaPessoa, criarTelaDoBraco, desenharBracoEmCena, desenharMaoQueSegura, desenharPessoaEmCena, emEscalaDeCena, emEscalaDeDesenho } from '../arte/pessoa-em-cena';
import { PASSO } from '../arte/pessoa-poses';
import type { GestoEmCena, PoseDaPessoa } from '../arte/pessoa-poses';
import type { ReacaoAoDesafio } from '../arte/reacao-ao-desafio';
import { TelaColorida } from '../arte/tela-colorida';
import type { Gesto } from '../conteudo/esquemas';
import type { Ponto } from '../dominio/deslocamento';
import { acelerarEFrear } from '../dominio/suavidade';
import { ViradaDePerfil } from '../dominio/virada-de-perfil';
import { PROFUNDIDADE } from './ambiente';
import { Sombra } from './sombra';
import { pedeMenosMovimento } from '../interface/movimento';

const MS_POR_PIXEL = 8;
const PIXELS_POR_CICLO = emEscalaDeCena({ x: PASSO.metade * 2, y: 0 }).x / PASSO.apoio;
const QUADRO_MS = 16;
const INTERVALO_MAXIMO = 60;
const ARRANQUE_MS = 280;
const PRESSA_NO_CARINHO = 2.4;
const DISTANCIA_PARA_SE_VIRAR = 100;
const BOCA = { x: -34, y: -136 };
const PEITO = { x: -8, y: -100 };
const ANDAR_EM_JOGO = { porSegundo: 46, minimo: 0.15 };
const DURACAO_DO_GESTO = 900;
const COR_DA_VOZ = 0xfff3d6;
const ONDAS_DA_VOZ: Readonly<Partial<Record<GestoEmCena, readonly number[]>>> = { falando: [5, 8], assobiando: [3, 5], gritando: [10, 18, 26] };
const FOLGA_DOS_PES = 5;
const GIRO = { duracao: 300, deFrente: 0.74, quadrilEmPe: 43 };

export type PosturaDoCarinho = Extract<GestoEmCena, 'acariciando' | 'sentadoNosPes'>;
const POSTURAS_DO_CARINHO: readonly GestoEmCena[] = ['acariciando', 'sentadoNosPes'];

export class PessoaAnimada {
  private readonly tela = criarTelaDaPessoa();
  private readonly telaIluminada = new TelaColorida(this.tela.largura, this.tela.altura);
  private readonly telaDaMao = new TelaColorida(this.tela.largura, this.tela.altura);
  private readonly telaDoBraco = criarTelaDoBraco();
  private readonly bracoIluminado = new TelaColorida(this.telaDoBraco.largura, this.telaDoBraco.altura);
  private readonly textura: Phaser.Textures.CanvasTexture;
  private readonly imagem: Phaser.GameObjects.Image;
  private readonly sombra: Sombra;
  private readonly voz: Phaser.GameObjects.Graphics;
  private readonly semMovimento = pedeMenosMovimento();
  private readonly corpo: CorpoDaPessoaEmCena;
  private readonly virada = new ViradaDePerfil(this.semMovimento, GIRO.duracao);
  private paraDireita = false;
  private fase = 0;
  private xAnterior: number;
  private ultimoQuadro: number;
  private bracoNaFrente: Phaser.GameObjects.Image | undefined;
  private alvoDaMao: Ponto | undefined;
  private avancoDesejado = 0;
  private avancoEmJogo = 0;

  constructor(private readonly cena: Phaser.Scene, private readonly quem: keyof typeof APARENCIAS_DAS_PESSOAS, x: number, y: number) {
    if (cena.textures.exists(quem)) cena.textures.remove(quem);
    const textura = cena.textures.createCanvas(quem, this.tela.largura, this.tela.altura);
    if (!textura) throw new Error(`Não foi possível criar a textura "${quem}"`);
    this.textura = textura;
    this.corpo = new CorpoDaPessoaEmCena(x, this.semMovimento);
    this.xAnterior = x;
    this.ultimoQuadro = cena.time.now;
    this.imagem = cena.add.image(x, y, quem).setOrigin(0.5, 1).setDepth(PROFUNDIDADE.personagens);
    this.sombra = new Sombra(cena, quem, y - FOLGA_DOS_PES, FOLGA_DOS_PES, 40);
    this.voz = cena.add.graphics().setDepth(PROFUNDIDADE.frente);
    cena.time.addEvent({ delay: QUADRO_MS, loop: true, callback: () => this.avancarQuadro() });
    this.avancarQuadro();
  }

  get x(): number {
    return this.imagem.x;
  }

  get boca(): Ponto {
    return { x: this.imagem.x + BOCA.x, y: this.imagem.y + BOCA.y };
  }

  get peito(): Ponto {
    return { x: this.imagem.x + PEITO.x, y: this.imagem.y + PEITO.y };
  }

  deslocar(distancia: number): void {
    if (distancia === 0) {
      if (this.corpo.gesto === 'andando') this.assumirGesto('parado');
      return;
    }
    this.assumirGesto('andando');
    this.imagem.setX(this.imagem.x + distancia);
    this.sombra.acompanhar(this.imagem);
  }

  posicionar(x: number, gesto: GestoEmCena = 'parado'): void {
    this.esquecerAvanco();
    this.imagem.setX(x);
    this.xAnterior = x;
    this.paraDireita = false;
    this.virada.desfazer();
    this.imagem.setFlipX(false);
    this.corpo.assentar(gesto);
  }

  assumirGesto(gesto: GestoEmCena): void {
    this.corpo.gesto = gesto;
  }

  reagirAoDesafio(reacao: ReacaoAoDesafio, intervalo: number): void {
    this.avancoDesejado = reacao.corpo?.avanco ?? 0;
    this.corpo.acompanharDesafio(reacao, intervalo);
  }

  encerrarDesafio(fim?: { readonly deixarTigela: boolean }): void {
    this.avancoDesejado = 0;
    this.corpo.encerrarDesafio(fim);
  }

  ajoelharPertoDe(x: number, postura: PosturaDoCarinho): void {
    this.imagem.setDepth(PROFUNDIDADE.personagens - 1);
    this.posicionar(x, postura);
    this.bracoNaFrente ??= this.criarBracoNaFrente();
  }

  estenderMaoAte(alvo: Ponto | undefined): void {
    this.alvoDaMao = alvo;
  }

  async fazer(gesto: Gesto): Promise<void> {
    this.assumirGesto(gesto);
    await this.esperar(DURACAO_DO_GESTO);
    if (gesto !== 'agachado') this.assumirGesto('parado');
  }

  andarAte(destino: number): Promise<void> {
    return this.percorrer(destino, destino - this.imagem.x > DISTANCIA_PARA_SE_VIRAR);
  }

  recuarAte(destino: number): Promise<void> {
    return this.percorrer(destino, false);
  }

  private async percorrer(destino: number, paraDireita: boolean): Promise<void> {
    const duracao = Math.abs(destino - this.imagem.x) * MS_POR_PIXEL + ARRANQUE_MS;
    const rampa = Math.min(0.5, ARRANQUE_MS / duracao);
    this.esquecerAvanco();
    this.assumirGesto('andando');
    this.paraDireita = paraDireita;
    this.cena.tweens.add({ targets: this.imagem, x: destino, duration: duracao, ease: (avanco: number) => acelerarEFrear(avanco, rampa) });
    await this.esperar(duracao + 20);
    this.assumirGesto('parado');
  }

  private avancarQuadro(): void {
    const agora = this.cena.time.now;
    const intervalo = Math.min(INTERVALO_MAXIMO, agora - this.ultimoQuadro);
    this.ultimoQuadro = agora;
    const caminhando = this.andarEmJogo(intervalo);
    this.contarPassos();
    this.corpo.avancar(intervalo, { fase: this.fase, caminhando, pressa: this.ajoelhado ? PRESSA_NO_CARINHO : 1, ajustar: pose => this.estenderBraco(pose) });
    if (this.emPe) this.virada.avancar(intervalo, this.paraDireita);
    this.desenharCorpo();
    this.telaIluminada.desenharEm(this.textura.getContext());
    this.textura.refresh();
    this.sombra.acompanhar(this.imagem);
    this.desenharBracoNaFrente();
    this.desenharVoz(this.semMovimento ? 0 : agora);
  }

  private get emPe(): boolean {
    return this.corpo.pose.quadril.y < GIRO.quadrilEmPe;
  }

  private desenharCorpo(): void {
    const { largura, espelhado } = this.virada;
    const { pose, expressao } = this.corpo;
    const deFrente = largura < GIRO.deFrente;
    this.imagem.setFlipX(espelhado && !deFrente).setScale(deFrente ? 1 : largura, 1);
    if (deFrente) return desenharPessoaDeFrente(this.tela, this.telaIluminada, { fase: this.fase, amplitude: this.corpo.gesto === 'andando' ? 1 : 0, folego: 0, piscando: expressao.piscando }, APARENCIAS_DAS_PESSOAS[this.quem]);
    desenharPessoaEmCena(this.tela, this.telaIluminada, pose, expressao, APARENCIAS_DAS_PESSOAS[this.quem], { espelhada: espelhado, bracoNaFrente: this.bracoNaFrente !== undefined && this.ajoelhado });
    this.desenharObjetoNasMaos();
  }

  private desenharObjetoNasMaos(): void {
    this.corpo.desenharObjeto(this.telaIluminada);
    if (!this.corpo.segurandoTigela) return;
    desenharMaoQueSegura(this.tela, this.telaDaMao, this.corpo.pose, APARENCIAS_DAS_PESSOAS[this.quem]);
    this.telaIluminada.preencher((x, y) => this.telaDaMao.lerCor(x, y));
  }

  private andarEmJogo(intervalo: number): boolean {
    const passoMaximo = (ANDAR_EM_JOGO.porSegundo * intervalo) / 1000;
    const passo = Math.max(-passoMaximo, Math.min(passoMaximo, this.avancoDesejado - this.avancoEmJogo));
    this.avancoEmJogo += passo;
    this.imagem.setX(this.imagem.x - passo);
    return Math.abs(passo) > ANDAR_EM_JOGO.minimo;
  }

  private esquecerAvanco(): void {
    this.avancoDesejado = this.avancoEmJogo = 0;
  }

  private contarPassos(): void {
    const distancia = (this.xAnterior - this.imagem.x) * (this.paraDireita ? -1 : 1);
    this.fase += (distancia / PIXELS_POR_CICLO) * Math.PI * 2;
    this.xAnterior = this.imagem.x;
  }

  private get ajoelhado(): boolean {
    return POSTURAS_DO_CARINHO.includes(this.corpo.gesto);
  }

  private criarBracoNaFrente(): Phaser.GameObjects.Image {
    const chave = `braco-${this.quem}`;
    if (this.cena.textures.exists(chave)) this.cena.textures.remove(chave);
    this.cena.textures.createCanvas(chave, this.telaDoBraco.largura, this.telaDoBraco.altura);
    return this.cena.add.image(this.imagem.x, this.imagem.y, chave).setOrigin(0.5, 1).setDepth(PROFUNDIDADE.personagens + 1);
  }

  private estenderBraco(pose: PoseDaPessoa): PoseDaPessoa {
    if (!this.alvoDaMao) return pose;
    const { x, y } = this.imagem.getTopLeft();
    return alcancarCom(pose, emEscalaDeDesenho({ x: this.alvoDaMao.x - x, y: this.alvoDaMao.y - y }));
  }

  private desenharBracoNaFrente(): void {
    if (!this.bracoNaFrente) return;
    this.bracoNaFrente.setPosition(this.imagem.x, this.imagem.y).setVisible(this.ajoelhado);
    if (!this.ajoelhado || !(this.bracoNaFrente.texture instanceof Phaser.Textures.CanvasTexture)) return;
    desenharBracoEmCena(this.telaDoBraco, this.bracoIluminado, this.corpo.pose, APARENCIAS_DAS_PESSOAS[this.quem]);
    this.bracoIluminado.desenharEm(this.bracoNaFrente.texture.getContext());
    this.bracoNaFrente.texture.refresh();
  }

  private desenharVoz(tempo: number): void {
    this.voz.clear();
    ONDAS_DA_VOZ[this.corpo.gesto]?.forEach((altura, indice) => {
      const avanco = (tempo / 90 + indice * 3) % 9;
      this.voz.fillStyle(COR_DA_VOZ, 1 - avanco / 10);
      this.voz.fillRect(Math.round(this.imagem.x + BOCA.x - indice * 7 - avanco), this.imagem.y + BOCA.y - altura / 2, 3, altura);
    });
  }

  private esperar(duracao: number): Promise<void> {
    return new Promise(resolver => this.cena.time.delayedCall(duracao, resolver));
  }
}
