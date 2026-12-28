import type Phaser from 'phaser';
import { QUADRO_DA_PESSOA, quadroDaCorrida, quadroDoGesto, RESPIROS } from '../arte/mapa/gestos-da-pessoa-no-mapa';
import type { Direcao } from '../arte/mapa/pessoa-no-mapa';
import { ruido } from '../arte/pincel';
import type { Ponto } from '../dominio/deslocamento';
import { GestosDaPessoa } from '../dominio/gestos-da-pessoa';
import { PassoDaPessoa } from '../dominio/passo-da-pessoa';
import { pedeMenosMovimento } from '../interface/movimento';
import { PoeiraDoPasso } from './poeira-do-passo';
import { SombraNoMapa } from './sombra-no-mapa';
import { quadroDaPessoa } from './texturas';

const RESPIRO = { duracao: 380, variacao: 140 };
const PISCADA = { ciclo: 2600, variacao: 1900, duracao: 130 };
const DISTANCIA_ENTRE_NUVENS = 34;
const INTERVALO_MAXIMO = 50;
const FOLGA_DOS_PES = 3;
const FRENTES: Readonly<Record<Direcao, Ponto>> = { baixo: { x: 0, y: 1 }, cima: { x: 0, y: -1 }, esquerda: { x: -1, y: 0 }, direita: { x: 1, y: 0 } };

export class PessoaNoMapa {
  private readonly imagem: Phaser.GameObjects.Image;
  private readonly sombra: SombraNoMapa;
  private readonly poeira: PoeiraDoPasso;
  private readonly passo = new PassoDaPessoa();
  private readonly gestos: GestosDaPessoa;
  private readonly semMovimento = pedeMenosMovimento();
  private readonly jeitoProprio: number;
  private direcao: Direcao = 'baixo';
  private percorrido = 0;
  private ultimoTempo = 0;
  private encarando = false;
  private querAcenar = false;
  private sorteios = 0;

  constructor(cena: Phaser.Scene, textura: string, { x, y }: Ponto) {
    this.jeitoProprio = ruido(x, y);
    this.gestos = new GestosDaPessoa(() => ruido(x + this.sorteios++ * 5.3, y));
    this.imagem = cena.add.image(x, y + FOLGA_DOS_PES, textura, quadroDaPessoa('baixo', QUADRO_DA_PESSOA.parado)).setOrigin(0.5, 1).setDepth(y);
    this.sombra = new SombraNoMapa(cena, this.imagem, FOLGA_DOS_PES);
    this.poeira = new PoeiraDoPasso(cena, DISTANCIA_ENTRE_NUVENS);
  }

  get posicao(): Ponto {
    return { x: this.imagem.x, y: this.imagem.y - FOLGA_DOS_PES };
  }

  get frente(): Ponto {
    return FRENTES[this.direcao];
  }

  get alvo(): Phaser.GameObjects.Image {
    return this.imagem;
  }

  irPara({ x, y }: Ponto, intencao: Ponto): void {
    this.percorrido += Math.hypot(x - this.imagem.x, y + FOLGA_DOS_PES - this.imagem.y);
    this.virar(intencao);
    this.imagem.setPosition(x, y + FOLGA_DOS_PES).setDepth(y);
  }

  transparecer(opacidade: number): void {
    this.imagem.setAlpha(opacidade);
    this.sombra.transparecer(opacidade);
  }

  olharPara(ponto: Ponto): void {
    this.voltarSePara(ponto);
    this.querAcenar ||= !this.encarando;
    this.encarando = true;
  }

  voltarSePara({ x, y }: Ponto): void {
    const [dx, dy] = [x - this.imagem.x, y + FOLGA_DOS_PES - this.imagem.y];
    this.virar(Math.abs(dx) > Math.abs(dy) ? { x: dx, y: 0 } : { x: 0, y: dy });
  }

  olharParaBaixo(): void {
    this.direcao = 'baixo';
    this.encarando = false;
  }

  animar(tempo: number): void {
    const intervalo = Math.min(tempo - this.ultimoTempo, INTERVALO_MAXIMO);
    this.ultimoTempo = tempo;
    this.passo.avancar(this.percorrido, intervalo);
    if (!this.semMovimento && this.passo.situacao === 'correndo' && this.percorrido > 0) this.poeira.correr(this.percorrido, this.imagem.x, this.imagem.y - FOLGA_DOS_PES, this.frente.x);
    this.percorrido = 0;
    this.imagem.setFrame(quadroDaPessoa(this.direcao, this.escolherQuadro(tempo))).setFlipX(this.direcao === 'direita');
    this.sombra.acompanhar(this.imagem);
  }

  private virar({ x, y }: Ponto): void {
    if (x !== 0) this.direcao = x > 0 ? 'direita' : 'esquerda';
    else if (y !== 0) this.direcao = y > 0 ? 'baixo' : 'cima';
  }

  private escolherQuadro(tempo: number): number {
    const { situacao, passo, peDaFrente } = this.passo;
    if (situacao === 'parada') return this.semMovimento ? QUADRO_DA_PESSOA.parado : this.descansar(tempo);
    this.gestos.interromper(tempo);
    this.encarando = false;
    if (situacao === 'correndo') return quadroDaCorrida(passo);
    return situacao === 'andando' ? QUADRO_DA_PESSOA.passo + passo : QUADRO_DA_PESSOA.meioPasso + peDaFrente;
  }

  private descansar(tempo: number): number {
    if (this.querAcenar) this.gestos.acenar(tempo);
    this.querAcenar = false;
    const gesto = this.gestos.buscarGesto(tempo);
    if (gesto) return quadroDoGesto(gesto);
    if (tempo % (PISCADA.ciclo + this.jeitoProprio * PISCADA.variacao) < PISCADA.duracao) return QUADRO_DA_PESSOA.piscando;
    return QUADRO_DA_PESSOA.parado + (Math.floor(tempo / (RESPIRO.duracao + this.jeitoProprio * RESPIRO.variacao)) % RESPIROS);
  }
}
