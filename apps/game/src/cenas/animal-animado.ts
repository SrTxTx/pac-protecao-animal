import type Phaser from 'phaser';
import { desenharAnimal, TAMANHO_DO_ANIMAL } from '../arte/animal';
import type { Movimento } from '../arte/animal';
import { medirEscala } from '../arte/animal-fisico';
import type { AnimalVisivel } from '../arte/animal-fisico';
import { interpolarPose, POSES } from '../arte/animal-poses';
import type { Pose } from '../arte/animal-poses';
import { CorpoDoAnimalEmCena } from '../arte/corpo-do-animal-em-cena';
import { posarNoCarinho, pousarMao } from '../arte/entrega-ao-carinho';
import type { ContatoDaMao } from '../arte/entrega-ao-carinho';
import type { ReacaoAoDesafio } from '../arte/reacao-ao-desafio';
import { montarPelagem } from '../arte/pelagens';
import { iluminar } from '../arte/iluminacao';
import { estreitarPose } from '../arte/mapa/poses-do-animal-no-mapa';
import { TelaColorida } from '../arte/tela-colorida';
import { TelaIndexada } from '../arte/tela-indexada';
import type { Sinal } from '../conteudo/esquemas';
import { ANDANDO, Caminhada, CORRENDO, INVESTINDO } from '../dominio/caminhada';
import type { RitmoDaCaminhada } from '../dominio/caminhada';
import { Aproximacao } from '../dominio/aproximacao';
import type { MomentoDoCarinho } from '../dominio/carinho';
import { VETORES } from '../dominio/comando';
import type { Sentido } from '../dominio/comando';
import type { Patinhas } from '../dominio/desafios';
import type { Ponto } from '../dominio/deslocamento';
import { ViradaDePerfil } from '../dominio/virada-de-perfil';
import type { VozDoAnimal } from '../som/voz-do-animal';
import { PROFUNDIDADE } from './ambiente';
import { Sombra } from './sombra';
import { pedeMenosMovimento } from '../interface/movimento';

export const POSICAO = { x: 150, y: 328 };
const CHAO_DO_CACHORRO = 419;
const FOLGA_DAS_PATAS = 8;
const LUZ_A_DIREITA = { x: 0.7, y: -0.72 };
const INTERVALO_ENTRE_DESENHOS = 15;
const INTERVALO_MAXIMO = 60;
const PULO_DA_INVESTIDA = { altura: 5, duracao: 300 };
const VELOCIDADE_DE_QUEM_ANDA = 5;
const DISTANCIA_PARA_SE_VIRAR = 30;
const LUZ_VIRADO = { x: -0.7, y: -0.72 };
const FORA_DA_TELA = -TAMANHO_DO_ANIMAL.largura;
const POSE_DA_FUGA = interpolarPose(POSES.calmo, POSES.medo, 0.4);
const SOLA_DAS_PATAS = 91;
const MOLEZA = { resposta: 380, olhosFechados: 0.45 };
const EMPURRAO_NA_MAO = 1.6;
const OLHAR_PARA_O_BARULHO = 1.5;
const BOCA_NA_TIGELA: Readonly<Record<AnimalVisivel['especie'], number>> = { Cão: 98, Gato: 92 };

export class AnimalAnimado {
  voz: VozDoAnimal | undefined;
  private readonly tela: TelaIndexada;
  private readonly telaIluminada: TelaColorida;
  private readonly base: Ponto;
  private readonly escala: number;
  private readonly textura: Phaser.Textures.CanvasTexture;
  private readonly imagem: Phaser.GameObjects.Image;
  private readonly sombra: Sombra;
  private readonly semMovimento = pedeMenosMovimento();
  private readonly corpo: CorpoDoAnimalEmCena;
  private readonly caminhada: Caminhada;
  private readonly virada = new ViradaDePerfil(this.semMovimento);
  private readonly aproximacao = new Aproximacao();
  private tempoSemDesenhar = 0;
  private fugindo = false;
  private sentado = false;
  private dormindo = false;
  private bebendo = false;
  private carinho: MomentoDoCarinho | undefined;
  private contato: ContatoDaMao | undefined;
  private lugarDaMao: MomentoDoCarinho['lugar'];
  private tempoDeAfago = 0;
  private moleza = 0;
  private avanco = 0;
  private ritmo: RitmoDaCaminhada = ANDANDO;
  private tempoDePulo = 0;

  constructor(cena: Phaser.Scene, private readonly animal: AnimalVisivel, sinal: Sinal['id'], x = POSICAO.x) {
    const chave = `cachorro-animado-${x}`;
    const escala = medirEscala(animal);
    this.escala = escala;
    this.tela = new TelaIndexada(TAMANHO_DO_ANIMAL.largura, TAMANHO_DO_ANIMAL.altura, escala);
    this.telaIluminada = new TelaColorida(this.tela.largura, this.tela.altura);
    this.base = { x: Math.round(x + (TAMANHO_DO_ANIMAL.largura - this.tela.largura) / 2), y: Math.round(POSICAO.y + SOLA_DAS_PATAS * (1 - escala)) };
    if (cena.textures.exists(chave)) cena.textures.remove(chave);
    const textura = cena.textures.createCanvas(chave, this.tela.largura, this.tela.altura);
    if (!textura) throw new Error(`Não foi possível criar a textura "${chave}"`);
    this.textura = textura;
    this.corpo = new CorpoDoAnimalEmCena(animal, sinal, this.semMovimento, x);
    this.caminhada = new Caminhada(this.base.x, escala);
    this.imagem = cena.add.image(this.base.x, this.base.y, chave).setOrigin(0).setDepth(PROFUNDIDADE.personagens);
    this.sombra = new Sombra(cena, chave, CHAO_DO_CACHORRO, FOLGA_DAS_PATAS * escala, 70 * escala);
    this.posicionar();
    this.redesenhar();
  }

  mostrarSinal(sinal: Sinal['id']): void {
    if (this.bebendo) return;
    this.corpo.mostrar(sinal);
    this.voz?.expressar(sinal);
  }

  assustar(): void {
    this.voz?.assustar();
    this.corpo.animo.assustar();
  }

  festejar(): void {
    this.voz?.festejar();
    this.corpo.comemorar(3, true);
  }

  notarBarulho(origem: Sentido): void {
    const { x, y } = VETORES[origem];
    this.corpo.notarBarulho({ x: x * OLHAR_PARA_O_BARULHO, y: y * OLHAR_PARA_O_BARULHO });
  }

  reagirAoDesafio({ andamento, olhar, patinhas, susto, corpo }: ReacaoAoDesafio, intervalo: number): void {
    if (susto) {
      this.voz?.assustar();
      this.aproximacao.recuar();
    }
    if (!this.corpo.ameacando) this.aproximacao.avancar(intervalo, this.corpo.animo);
    this.corpo.respirarJunto(corpo?.folego ?? corpo?.batida ?? 0);
    this.corpo.acompanharDesafio(andamento, intervalo, olhar);
    if (patinhas) this.comemorar(patinhas);
  }

  encerrarDesafio(): void {
    this.aproximacao.encerrarVez();
    this.corpo.descansar();
  }

  voltarAoSinal(): void {
    this.corpo.voltarAoSinal();
  }

  private comemorar(patinhas: Patinhas): void {
    if (patinhas === 3) this.voz?.festejar();
    this.corpo.comemorar(patinhas);
  }

  set raboBalancando(balancando: boolean) {
    this.corpo.raboBalancando = balancando;
  }

  sentar(): void {
    this.sentado = true;
  }

  dormir(): void {
    this.dormindo = true;
  }

  receberCarinho(momento: MomentoDoCarinho | undefined): void {
    this.carinho = momento;
  }

  get maoNoPelo(): Ponto | undefined {
    return this.contato && this.localizarNoCorpo(this.contato.ponto);
  }

  localizarNoCorpo({ x, y }: Ponto): Ponto {
    return { x: this.imagem.x + x * this.escala, y: this.imagem.y + y * this.escala };
  }

  irBeber(tigela: number): void {
    this.bebendo = true;
    this.corpo.beber();
    this.avanco = Math.max(0, tigela - BOCA_NA_TIGELA[this.animal.especie] * this.escala - this.base.x);
  }

  voltarDaAgua(): void {
    this.bebendo = false;
    this.avanco = 0;
  }

  caminharParaFrente(distancia: number): void {
    this.avanco = distancia;
  }

  investir(distancia: number): void {
    this.caminharParaFrente(distancia);
    this.ritmo = INVESTINDO;
    this.voz?.avisar();
    if (!this.semMovimento) this.tempoDePulo = PULO_DA_INVESTIDA.duracao;
  }

  voltarAoLugar(): void {
    this.avanco = 0;
    this.ritmo = ANDANDO;
  }

  get coleira(): Ponto {
    const { cabeca, peito } = this.corpo.pose;
    return this.localizarNoCorpo({ x: (cabeca.x + peito.x) / 2, y: (cabeca.y + peito.y) / 2 });
  }

  fugir(): void {
    this.voz?.assustar();
    this.fugindo = true;
  }

  voltar(sinal: Sinal['id']): void {
    this.fugindo = false;
    this.voltarDaAgua();
    this.aproximacao.recomecar();
    this.ritmo = ANDANDO;
    this.corpo.recomecar(sinal);
    this.caminhada.parar(this.base.x);
    this.virada.desfazer();
    this.posicionar();
  }

  atualizar(intervaloDoQuadro: number): void {
    const intervalo = Math.min(intervaloDoQuadro, INTERVALO_MAXIMO);
    this.corpo.avancar(intervalo, { pose: this.escolherPose(), andando: this.andando, curiosidade: this.aproximacao.curiosidade });
    this.acompanharMao(intervalo);
    this.moleza += (Number(this.carinho?.fazendoCarinho ?? false) - this.moleza) * (1 - Math.exp(-intervalo / MOLEZA.resposta));
    this.tempoDePulo = Math.max(0, this.tempoDePulo - intervalo);
    this.caminhada.avancar(intervalo, this.destino, this.fugindo ? CORRENDO : this.ritmo, this.virada.espelhado);
    this.virada.avancar(intervalo, this.olhandoParaEsquerda);
    this.posicionar();
    this.tempoSemDesenhar += intervalo;
    if (this.tempoSemDesenhar >= INTERVALO_ENTRE_DESENHOS) this.redesenhar();
  }

  private acompanharMao(intervalo: number): void {
    const lugar = this.carinho?.lugar;
    this.tempoDeAfago = lugar === this.lugarDaMao ? this.tempoDeAfago + intervalo : 0;
    this.lugarDaMao = lugar;
    this.contato = lugar && pousarMao(lugar, this.semMovimento ? 0 : this.tempoDeAfago, this.corpo.pose, this.animal);
  }

  private get andando(): boolean {
    return Math.abs(this.caminhada.velocidade) > VELOCIDADE_DE_QUEM_ANDA;
  }

  private escolherPose(): Pose | undefined {
    if (this.fugindo) return POSE_DA_FUGA;
    if (this.carinho) return posarNoCarinho(this.carinho);
    if (this.dormindo) return POSES.deitado;
    return this.sentado ? POSES.sentado : undefined;
  }

  private get destino(): number {
    if (this.fugindo) return FORA_DA_TELA;
    const distancia = this.bebendo ? this.avanco : Math.max(this.avanco, this.aproximacao.distancia);
    return this.base.x + distancia - this.corpo.recuo;
  }

  private get olhandoParaEsquerda(): boolean {
    const distancia = this.caminhada.posicao - this.destino;
    return this.fugindo || distancia > (this.virada.paraEsquerda ? 1 : DISTANCIA_PARA_SE_VIRAR);
  }

  private posicionar(): void {
    const { posicao } = this.caminhada;
    const pulo = Math.sin((this.tempoDePulo / PULO_DA_INVESTIDA.duracao) * Math.PI) * PULO_DA_INVESTIDA.altura;
    this.imagem.setPosition(Math.round(posicao), Math.round(this.base.y - pulo)).setFlipX(this.virada.espelhado);
    this.sombra.acompanhar(this.imagem, this.imagem.x + this.tela.largura / 2);
  }

  get retrato(): TelaColorida {
    return this.telaIluminada;
  }

  private redesenhar(): void {
    const { pose: inteira, expressao } = this.corpo;
    const { largura } = this.virada;
    const pose = largura < 1 ? estreitarPose(inteira, largura) : inteira;
    this.tempoSemDesenhar = 0;
    desenharAnimal(this.tela, pose, this.fugindo ? 'medo' : expressao, this.movimento(), this.animal);
    this.telaIluminada.limpar();
    iluminar(this.tela, montarPelagem(this.animal.visual), this.imagem.flipX ? LUZ_VIRADO : LUZ_A_DIREITA, this.telaIluminada);
    this.telaIluminada.desenharEm(this.textura.getContext());
    this.textura.refresh();
  }

  private movimento(): Movimento {
    const { fase, passada } = this.caminhada;
    const passos: Movimento = { corrida: fase, passada, galope: this.fugindo };
    if (this.fugindo) return passos;
    const { cabeca = { x: 0, y: 0 }, inclinacao = 0, tremor = 0, ...restante } = this.corpo.movimento;
    if (this.semMovimento) return { ...restante, ...passos };
    const empurrao = (this.contato?.pressao ?? 0) * EMPURRAO_NA_MAO * this.moleza;
    const solta = 1 - this.moleza;
    return { ...restante, ...passos, inclinacao: inclinacao * solta, tremor: tremor * solta, cabeca: { x: cabeca.x * solta + empurrao, y: cabeca.y * solta - empurrao * 0.5 }, piscando: restante.piscando === true || this.moleza > MOLEZA.olhosFechados || this.dormindo };
  }
}
