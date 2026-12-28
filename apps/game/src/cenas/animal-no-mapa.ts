import type Phaser from 'phaser';
import { BOCA_DA_VISTA, COLEIRA_DA_VISTA } from '../arte/mapa/animal-de-frente';
import { localizarBoca, localizarColeira } from '../arte/mapa/poses-do-animal-no-mapa';
import { ruido } from '../arte/pincel';
import { TAMANHO_DO_ANIMAL } from '../arte/animal';
import { VELOCIDADE_DA_MARCHA } from '../dominio/andadura';
import { CaminhoBarrado } from '../dominio/caminho-barrado';
import { AnimacaoDoAnimal } from '../dominio/animacao-do-animal';
import { ehMarcha, INICIO_DA_VIRADA, INICIO_DAS_VISTAS } from '../dominio/atitudes-do-animal';
import type { AtitudeDoAnimal, MarchaDoAnimal, PosturaDoAnimal } from '../dominio/atitudes-do-animal';
import { ehPasseio, escolherComportamento, escolherSaudacao, sortearPermanencia } from '../dominio/comportamento-do-animal';
import type { Comportamento, EspecieNoMapa, JeitoDoAnimal } from '../dominio/comportamento-do-animal';
import { CorpoEmMovimento } from '../dominio/corpo-em-movimento';
import type { JeitoDeIr } from '../dominio/corpo-em-movimento';
import { distanciaEntre } from '../dominio/deslocamento';
import type { Ponto, Terreno } from '../dominio/deslocamento';
import { GiroDoAnimal } from '../dominio/giro-do-animal';
import { escolherQuadroDaVista, temVista } from '../dominio/vistas-do-animal';
import { PoeiraDoPasso } from './poeira-do-passo';
import { SombraNoMapa } from './sombra-no-mapa';
import { pedeMenosMovimento } from '../interface/movimento';

export type { JeitoDoAnimal };

interface Objetivo {
  readonly ponto: Ponto;
  readonly ritmo: MarchaDoAnimal;
  chegar(): void;
}

interface Tarefa {
  readonly postura: PosturaDoAnimal;
  readonly olhandoPara: Ponto | undefined;
  readonly concluir: () => void;
}

export interface JeitoDeSeguir {
  readonly folga: number;
  readonly maxima: number;
}

interface IdaCombinada {
  readonly ritmo?: MarchaDoAnimal;
  readonly preparo?: number;
}

const QUINTAL = { solto: 80, acolhido: 20 };
const VISITA = { alcance: 64, folga: 14 };
const CUMPRIMENTO = { alcance: 135, folga: 25, distancia: 46, retomada: 78, passeioMaximo: 190, correrApos: 100, surpresa: 420, variacaoDaSurpresa: 700 };
const TIMIDEZ = { atencao: 96, folga: 22, passeioMaximo: 90, sossego: 4200, movimentoPercebido: 0.4, pausaDepoisDoSusto: 900 };
const RECUO: Readonly<Record<EspecieNoMapa, { readonly alcance: number; readonly alivio: number; readonly cruzeiro: number }>> = {
  Cão: { alcance: 54, alivio: 74, cruzeiro: VELOCIDADE_DA_MARCHA.recuando }, Gato: { alcance: 66, alivio: 88, cruzeiro: 34 }
};
const SONO = { alcance: 72, folga: 40, espiada: 2800 };
const CURIOSIDADE_DO_QUIETO = 90;
const SEGUIR_SOLTO: JeitoDeSeguir = { folga: 38, maxima: 150 };
const ACOMPANHAR = { retomada: 14, resposta: 4, reaparecerApos: 420 };
const CHEGOU = 4;
const PATAS = { folga: 3, distanciaEntreNuvens: 44 };
const SALTO = { altura: 10, duracao: 960, vezes: 3 };
const LARGURA_MINIMA_DA_VIRADA = 0.34;
const INTERVALO_MAXIMO = 50;
const DE_PE: readonly AtitudeDoAnimal[] = ['emPe', 'alegre', 'olhando', 'andando', 'trotando', 'correndo'];

export class AnimalNoMapa {
  private readonly imagem: Phaser.GameObjects.Image;
  private readonly sombra: SombraNoMapa;
  private readonly poeira: PoeiraDoPasso;
  private readonly animacao: AnimacaoDoAnimal;
  private readonly corpo: CorpoEmMovimento;
  private readonly caminho = new CaminhoBarrado();
  private readonly semMovimento = pedeMenosMovimento();
  private desejada: AtitudeDoAnimal;
  private comportamento: Comportamento;
  private readonly giro: GiroDoAnimal;
  private rumo: Ponto | undefined;
  private objetivo: Objetivo | undefined;
  private tarefa: Tarefa | undefined;
  private lider: (() => Ponto) | undefined;
  private jeitoDeSeguir = SEGUIR_SOLTO;
  private acompanhando = false;
  private esperandoBola = false;
  private percebeu = false;
  private aproximando = false;
  private recuando = false;
  private espera = 0;
  private tempoDeSalto = 0;
  private relogio = 0;
  private proximaDecisao: number;
  private esperaAte = 0;
  private sossego = 0;
  private ultimaVisita: Ponto = { x: 0, y: 0 };
  private sorteios = 0;

  constructor(cena: Phaser.Scene, textura: string, private readonly casa: Ponto, private readonly jeito: JeitoDoAnimal, terreno: Terreno, private readonly especie: EspecieNoMapa = 'Cão') {
    this.comportamento = this.desejada = jeito === 'dorminhoco' ? 'deitado' : 'sentado';
    this.corpo = new CorpoEmMovimento(casa, terreno);
    this.giro = new GiroDoAnimal(this.sortear() < 0.5, this.semMovimento);
    this.imagem = cena.add.image(casa.x, casa.y, textura, 0).setOrigin(0.5, 1).setDepth(casa.y).setFlipX(this.giro.espelhado);
    this.animacao = new AnimacaoDoAnimal(this.desejada, this.imagem.width, () => this.sortear(), 0.85 + this.sortear() * 0.35);
    this.proximaDecisao = this.sortear() * 3800;
    this.sombra = new SombraNoMapa(cena, this.imagem, PATAS.folga);
    this.poeira = new PoeiraDoPasso(cena, PATAS.distanciaEntreNuvens);
  }

  get posicao(): Ponto {
    return this.corpo.lugar;
  }

  get boca(): Ponto {
    const { vista } = this.giro;
    return this.situar(vista === 'lado' ? localizarBoca(this.animacao.atitude, this.especie) : BOCA_DA_VISTA[vista]);
  }

  get coleira(): Ponto {
    return this.situar(this.giro.vista === 'lado' ? localizarColeira(this.animacao.atitude, this.especie) : COLEIRA_DA_VISTA);
  }

  irAte(ponto: Ponto, { ritmo = 'correndo', preparo = 0 }: IdaCombinada = {}): Promise<void> {
    this.objetivo?.chegar();
    this.espera = this.semMovimento ? 0 : preparo;
    return new Promise(resolver => { this.objetivo = { ponto, ritmo, chegar: resolver }; });
  }

  fazer(postura: PosturaDoAnimal, duracao: number, olhandoPara?: Ponto): Promise<void> {
    this.tarefa?.concluir();
    this.espera = duracao;
    return new Promise(resolver => { this.tarefa = { postura, olhandoPara, concluir: resolver }; });
  }

  seguir(lider: (() => Ponto) | undefined, jeito = SEGUIR_SOLTO): void {
    this.lider = lider;
    this.jeitoDeSeguir = jeito;
    this.acompanhando = false;
  }

  aguardarBola(esperando: boolean): void {
    this.esperandoBola = esperando;
    this.proximaDecisao = 0;
  }

  saltar(): void {
    this.tempoDeSalto = this.semMovimento ? 0 : SALTO.duracao;
  }

  transparecer(opacidade: number): void {
    this.imagem.setAlpha(opacidade);
    this.sombra.transparecer(opacidade);
  }

  atualizar(_tempo: number, intervaloDoQuadro: number, visitante: Ponto): void {
    const intervalo = Math.min(intervaloDoQuadro, INTERVALO_MAXIMO);
    this.corpo.percorrido = 0;
    this.relogio += intervalo;
    this.agir(this.relogio, intervalo, visitante);
    if (!this.corpo.percorrido) this.corpo.descansar();
    this.tempoDeSalto = Math.max(0, this.tempoDeSalto - intervalo);
    if (this.semMovimento) this.animacao.congelar(this.desejada, this.corpo.percorrido);
    else this.animacao.avancar(intervalo, this.desejada, this.corpo.percorrido);
    this.giro.avancar(intervalo, !this.animacao.emPassagem && temVista(this.animacao.atitude));
    this.mostrar();
  }

  private agir(tempo: number, intervalo: number, visitante: Ponto): void {
    if (this.tarefa) return this.cumprir(this.tarefa, intervalo);
    if (this.objetivo) return this.perseguir(this.objetivo, intervalo);
    if (this.tempoDeSalto > 0) return void (this.desejada = 'alegre');
    if (this.lider) return this.acompanhar(this.lider(), tempo, intervalo);
    if (!this.reagir(tempo, intervalo, visitante) && !this.semMovimento) this.viver(tempo, intervalo);
  }

  private reagir(tempo: number, intervalo: number, visitante: Ponto): boolean {
    const distancia = distanciaEntre(this.corpo.lugar, visitante);
    if (this.jeito === 'dorminhoco') return this.espiar(distancia, tempo);
    if (this.jeito === 'timido') return this.assustarSe(visitante, distancia, tempo, intervalo);
    if (this.jeito === 'sociavel') return this.cumprimentar(visitante, distancia, tempo, intervalo);
    if (this.jeito === 'acolhido') return this.receberVisita(visitante, distancia, tempo);
    if (distancia < CURIOSIDADE_DO_QUIETO) this.virarPara(visitante);
    return false;
  }

  private cumprir({ postura, olhandoPara, concluir }: Tarefa, intervalo: number): void {
    if (olhandoPara) this.virarPara(olhandoPara);
    this.desejada = postura;
    this.espera -= intervalo;
    if (this.espera > 0) return;
    this.tarefa = undefined;
    concluir();
  }

  private perseguir({ ponto, ritmo, chegar }: Objetivo, intervalo: number): void {
    this.virarPara(ponto);
    this.espera -= intervalo;
    if (this.espera > 0) return void (this.desejada = 'preparando');
    this.andarAte(ponto, { cruzeiro: VELOCIDADE_DA_MARCHA[ritmo], atravessando: true }, intervalo);
    if (distanciaEntre(this.corpo.lugar, ponto) > CHEGOU) return;
    this.objetivo = undefined;
    this.desejada = 'emPe';
    chegar();
  }

  private acompanhar(lider: Ponto, tempo: number, intervalo: number): void {
    const { folga, maxima } = this.jeitoDeSeguir;
    const falta = distanciaEntre(this.corpo.lugar, lider) - folga;
    if (falta > ACOMPANHAR.reaparecerApos) this.corpo.lugar = lider;
    this.acompanhando = falta > (this.acompanhando ? 1 : ACOMPANHAR.retomada);
    if (this.acompanhando) return void this.andarAte(lider, { cruzeiro: Math.min(maxima, falta * ACOMPANHAR.resposta), folga, atravessando: true }, intervalo);
    if (this.esperandoBola) return this.pedirABola(lider, tempo);
    this.desejada = 'emPe';
  }

  private pedirABola(lider: Ponto, tempo: number): void {
    this.virarPara(lider);
    if (tempo < this.proximaDecisao) return;
    this.desejada = this.desejada === 'convidando' ? 'alegre' : 'convidando';
    this.proximaDecisao = tempo + sortearPermanencia(this.desejada, this.sortear());
  }

  private espiar(distancia: number, tempo: number): boolean {
    const jaPercebia = this.perceber(distancia, SONO.alcance, SONO.folga);
    if (this.percebeu && !jaPercebia) this.esperaAte = tempo + SONO.espiada;
    if (!this.percebeu) return false;
    this.desejada = tempo < this.esperaAte ? 'espiando' : 'deitado';
    return true;
  }

  private receberVisita(visitante: Ponto, distancia: number, tempo: number): boolean {
    const jaPercebia = this.perceber(distancia, VISITA.alcance, VISITA.folga);
    if (!this.percebeu) return false;
    if (!jaPercebia) this.notar(tempo);
    this.saudar(visitante, tempo);
    return true;
  }

  private cumprimentar(visitante: Ponto, distancia: number, tempo: number, intervalo: number): boolean {
    const jaPercebia = this.perceber(distancia, CUMPRIMENTO.alcance, CUMPRIMENTO.folga);
    if (!this.percebeu) return false;
    if (!jaPercebia) this.notar(tempo);
    const longe = distancia > (this.aproximando ? CUMPRIMENTO.distancia + 1 : CUMPRIMENTO.retomada);
    const podeIr = longe && !this.semMovimento && tempo > this.esperaAte && distanciaEntre(visitante, this.casa) < CUMPRIMENTO.passeioMaximo;
    const correndo = this.especie === 'Cão' && distancia > CUMPRIMENTO.correrApos;
    this.aproximando = podeIr && this.tentarAndar(visitante, visitante, { cruzeiro: VELOCIDADE_DA_MARCHA[correndo ? 'correndo' : 'trotando'], folga: CUMPRIMENTO.distancia }, intervalo);
    if (!this.aproximando) this.saudar(visitante, tempo);
    return true;
  }

  private notar(tempo: number): void {
    this.rumo = undefined;
    this.comportamento = 'alegre';
    this.esperaAte = tempo + CUMPRIMENTO.surpresa + this.sortear() * CUMPRIMENTO.variacaoDaSurpresa;
    this.proximaDecisao = this.esperaAte + sortearPermanencia('alegre', this.sortear());
  }

  private saudar(visitante: Ponto, tempo: number): void {
    this.virarPara(visitante);
    if (tempo > this.proximaDecisao) this.comecar(escolherSaudacao(this.especie, this.sortear(), this.comportamento), tempo);
    this.desejada = ehPasseio(this.comportamento) ? 'alegre' : this.comportamento;
  }

  private assustarSe(visitante: Ponto, distancia: number, tempo: number, intervalo: number): boolean {
    this.perceber(distancia, TIMIDEZ.atencao, TIMIDEZ.folga);
    this.medirSossego(visitante, intervalo);
    if (!this.percebeu) return this.recuando = false;
    this.rumo = undefined;
    this.proximaDecisao = tempo + TIMIDEZ.pausaDepoisDoSusto;
    const { alcance, alivio, cruzeiro } = RECUO[this.especie];
    const podeRecuar = !this.semMovimento && distancia < (this.recuando ? alivio : alcance) && distanciaEntre(this.corpo.lugar, this.casa) < TIMIDEZ.passeioMaximo;
    this.recuando = podeRecuar && this.tentarAndar(visitante, this.calcularFuga(visitante), { cruzeiro, marcha: 'recuando' }, intervalo);
    if (this.recuando) return true;
    this.virarPara(visitante);
    this.desejada = this.sossego > TIMIDEZ.sossego ? 'olhando' : 'encolhido';
    return true;
  }

  private medirSossego(visitante: Ponto, intervalo: number): void {
    const parado = distanciaEntre(visitante, this.ultimaVisita) < TIMIDEZ.movimentoPercebido;
    this.sossego = parado && !this.recuando ? this.sossego + intervalo : 0;
    this.ultimaVisita = visitante;
  }

  private calcularFuga({ x, y }: Ponto): Ponto {
    const { lugar } = this.corpo;
    return { x: lugar.x * 2 - x, y: lugar.y * 2 - y };
  }

  private perceber(distancia: number, alcance: number, folga: number): boolean {
    const jaPercebia = this.percebeu;
    this.percebeu = distancia < alcance + (jaPercebia ? folga : 0);
    return jaPercebia;
  }

  private viver(tempo: number, intervalo: number): void {
    this.aproximando = false;
    if (this.rumo) return this.passear(this.rumo, tempo, intervalo);
    if (tempo > this.proximaDecisao) this.comecar(escolherComportamento(this.jeito, this.especie, this.sortear(), this.comportamento), tempo);
  }

  private passear(rumo: Ponto, tempo: number, intervalo: number): void {
    const cruzeiro = VELOCIDADE_DA_MARCHA[this.comportamento === 'correrAToa' ? 'correndo' : 'andando'];
    if (this.andarAte(rumo, { cruzeiro }, intervalo) && distanciaEntre(this.corpo.lugar, rumo) > CHEGOU) return;
    this.rumo = undefined;
    this.comecar(this.sortear() < 0.45 ? 'farejando' : 'emPe', tempo);
  }

  private comecar(comportamento: Comportamento, tempo: number): void {
    this.comportamento = comportamento;
    if (ehPasseio(comportamento)) return void (this.rumo = this.escolherRumo());
    this.desejada = comportamento;
    this.proximaDecisao = tempo + sortearPermanencia(comportamento, this.sortear());
  }

  private escolherRumo(): Ponto {
    const angulo = this.sortear() * Math.PI * 2;
    const distancia = QUINTAL[this.jeito === 'acolhido' ? 'acolhido' : 'solto'] * (0.35 + this.sortear() * 0.65);
    return { x: this.casa.x + Math.cos(angulo) * distancia, y: this.casa.y + Math.sin(angulo) * distancia * 0.7 };
  }

  private tentarAndar(visitante: Ponto, destino: Ponto, ida: JeitoDeIr, intervalo: number): boolean {
    if (!this.caminho.permiteTentar(visitante, this.relogio)) return false;
    const andou = this.andarAte(destino, ida, intervalo);
    if (!andou) this.caminho.registrar(visitante, this.relogio);
    return andou;
  }

  private andarAte(destino: Ponto, ida: JeitoDeIr, intervalo: number): boolean {
    this.virarPara(destino);
    this.desejada = ida.marcha ?? this.corpo.marcha;
    const levantando = !ehMarcha(this.animacao.atitude) || this.animacao.emPassagem;
    if (levantando && !this.semMovimento) {
      this.corpo.marcha = 'andando';
      return true;
    }
    const andou = this.corpo.avancar(destino, ida, intervalo);
    this.desejada = this.corpo.marcha;
    if (this.corpo.marcha === 'correndo' && !this.semMovimento) this.poeira.correr(this.corpo.percorrido, this.corpo.lugar.x, this.corpo.lugar.y, this.giro.vista === 'lado' ? this.giro.sentido : 0);
    return andou;
  }

  private virarPara({ x, y }: Ponto): void {
    this.giro.virarPara({ x: x - this.corpo.lugar.x, y: y - this.corpo.lugar.y });
  }

  private mostrar(): void {
    const { x, y } = this.corpo.lugar;
    const salto = Math.abs(Math.sin((this.tempoDeSalto / SALTO.duracao) * Math.PI * SALTO.vezes)) * SALTO.altura;
    this.imagem.setFrame(this.escolherQuadro()).setFlipX(this.giro.espelhado).setScale(this.medirLargura(), 1).setPosition(x, y - salto).setDepth(y);
    this.sombra.acompanhar(this.imagem, salto);
  }

  private get giraPintado(): boolean {
    const { giro, animacao } = this;
    return giro.trocandoDeVista || (giro.girando && !animacao.emPassagem && DE_PE.includes(animacao.atitude));
  }

  private medirLargura(): number {
    if (!this.giro.girando || this.giraPintado) return 1;
    return Math.max(LARGURA_MINIMA_DA_VIRADA, Math.abs(Math.cos(this.giro.avanco * Math.PI)));
  }

  private escolherQuadro(): number {
    const { giro, animacao } = this;
    if (this.giraPintado) return INICIO_DA_VIRADA + giro.perfil;
    return giro.vista === 'lado' ? animacao.quadro : INICIO_DAS_VISTAS + escolherQuadroDaVista(giro.vista, animacao.atitude, animacao.fracaoDoCiclo);
  }

  private situar({ x, y }: Ponto): Ponto {
    const escala = this.imagem.width / TAMANHO_DO_ANIMAL.largura;
    const lado = this.imagem.flipX ? -1 : 1;
    return { x: this.imagem.x + (x - TAMANHO_DO_ANIMAL.largura / 2) * escala * lado, y: this.imagem.y + (y - TAMANHO_DO_ANIMAL.altura) * escala };
  }

  private sortear(): number {
    this.sorteios++;
    return ruido(this.casa.x + this.sorteios * 3.7, this.casa.y + this.sorteios * 11.3);
  }
}
