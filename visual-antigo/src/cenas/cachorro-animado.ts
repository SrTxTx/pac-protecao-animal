import type Phaser from 'phaser';
import { desenharCachorro, TAMANHO_DO_CACHORRO } from '../arte/cachorro';
import type { Movimento } from '../arte/cachorro';
import { interpolarPose, POSES } from '../arte/cachorro-poses';
import type { Pose } from '../arte/cachorro-poses';
import { APARENCIAS } from '../arte/cachorro-sinais';
import { PELAGENS } from '../arte/pelagens';
import { TelaIndexada } from '../arte/tela-indexada';
import type { Animal, Sinal } from '../conteudo/esquemas';

const ESCALA = 0.72;
const POSICAO = { x: 50, y: 101 };
const SUAVIDADE = 0.35;
const PASSO_DA_FUGA = 11;
const FORA_DA_TELA = -TAMANHO_DO_CACHORRO.largura;
const SOMBRA = { centro: 40, base: 65, largura: 56, altura: 5 };
const POSE_DA_FUGA = interpolarPose(POSES.calmo, POSES.medo, 0.4);
const CHAVE = 'cachorro-animado';

export class CachorroAnimado {
  private readonly tela = new TelaIndexada(TAMANHO_DO_CACHORRO.largura, TAMANHO_DO_CACHORRO.altura, ESCALA);
  private readonly textura: Phaser.Textures.CanvasTexture;
  private readonly imagem: Phaser.GameObjects.Image;
  private readonly sombra: Phaser.GameObjects.Ellipse;
  private readonly semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private pose: Pose;
  private quadro = 0;
  private fugindo = false;

  constructor(cena: Phaser.Scene, private readonly pelagem: Animal['pelagem'], private sinal: Sinal['id']) {
    if (cena.textures.exists(CHAVE)) cena.textures.remove(CHAVE);
    const textura = cena.textures.createCanvas(CHAVE, this.tela.largura, this.tela.altura);
    if (!textura) throw new Error(`Não foi possível criar a textura "${CHAVE}"`);
    this.textura = textura;
    this.pose = APARENCIAS[sinal].pose;
    this.sombra = cena.add.ellipse(POSICAO.x + SOMBRA.centro, POSICAO.y + SOMBRA.base, SOMBRA.largura, SOMBRA.altura, 0x3c2d28, 0.35);
    this.imagem = cena.add.image(POSICAO.x, POSICAO.y, CHAVE).setOrigin(0);
    this.redesenhar();
  }

  mostrarSinal(sinal: Sinal['id']): void {
    this.sinal = sinal;
  }

  fugir(): void {
    this.fugindo = true;
    this.imagem.setFlipX(true);
  }

  voltar(sinal: Sinal['id']): void {
    this.fugindo = false;
    this.sinal = sinal;
    this.pose = APARENCIAS[sinal].pose;
    this.imagem.setFlipX(false);
    this.posicionar(POSICAO.x);
  }

  avancarQuadro(): void {
    this.quadro++;
    this.pose = interpolarPose(this.pose, this.fugindo ? POSE_DA_FUGA : APARENCIAS[this.sinal].pose, SUAVIDADE);
    this.posicionar(this.fugindo ? Math.max(FORA_DA_TELA, this.imagem.x - PASSO_DA_FUGA) : this.aproximarDoDestino());
    this.redesenhar();
  }

  private aproximarDoDestino(): number {
    const destino = POSICAO.x - APARENCIAS[this.sinal].recuo;
    const distancia = destino - this.imagem.x;
    return Math.abs(distancia) < 1 ? destino : this.imagem.x + distancia * SUAVIDADE;
  }

  private posicionar(x: number): void {
    this.imagem.setX(x);
    this.sombra.setX(x + SOMBRA.centro);
  }

  desenharNaTela(tela: TelaIndexada): readonly string[] {
    desenharCachorro(tela, this.pose, this.fugindo ? 'medo' : APARENCIAS[this.sinal].expressao, this.movimento());
    return PELAGENS[this.pelagem];
  }

  private redesenhar(): void {
    const paleta = this.desenharNaTela(this.tela);
    this.textura.clear();
    this.tela.desenharEm(this.textura.getContext(), paleta);
    this.textura.refresh();
  }

  private movimento(): Movimento {
    if (this.fugindo) return { corrida: this.quadro * 1.1 };
    return this.semMovimento ? {} : APARENCIAS[this.sinal].animar(this.quadro);
  }
}
