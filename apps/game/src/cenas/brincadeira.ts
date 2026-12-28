import type Phaser from 'phaser';
import { distanciaEntre, mover } from '../dominio/deslocamento';
import type { Ponto, Terreno } from '../dominio/deslocamento';
import { BUSCANDO_A_BOLINHA, convidarAoLance } from '../textos-dos-moradores';
import type { AnimalNoMapa } from './animal-no-mapa';
import { Bolinha } from './bolinha';
import type { PessoaNoMapa } from './pessoa-no-mapa';

const LANCES = 3;
const ALCANCE_DO_LANCE = 170;
const LANCE_MINIMO = 60;
const PASSO_DA_MIRA = 8;
const ENTREGA = 24;
const ALCANCE_DA_BOCA = 13;
const PREPARO = 520;
const PEGADA = { abaixando: 260, erguendo: 150 };
const VIRANDO_PARA_ENTREGAR = 220;
const TENTATIVAS_DE_ENTREGA = 4;
const OUTROS_LADOS: readonly Ponto[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

export class Brincadeira {
  private readonly bolinha: Bolinha;
  private lances = 0;
  private naMao = true;
  private voltando = false;

  constructor(cena: Phaser.Scene, private readonly animal: AnimalNoMapa, private readonly jogador: PessoaNoMapa, private readonly terreno: Terreno, private readonly aoDevolver: (lugar: Ponto) => void, private readonly aoTerminar: () => void) {
    this.bolinha = new Bolinha(cena);
    this.animal.seguir(() => this.jogador.posicao);
    this.animal.aguardarBola(true);
  }

  get dica(): string {
    return this.naMao ? convidarAoLance(this.lances + 1, LANCES) : BUSCANDO_A_BOLINHA;
  }

  lancar(): boolean {
    const podeLancar = this.naMao;
    if (podeLancar) void this.buscar();
    return podeLancar;
  }

  atualizar(): void {
    if (this.voltando) this.bolinha.irNaBoca(this.animal.boca, this.animal.posicao.y + 1);
  }

  private async buscar(): Promise<void> {
    this.naMao = false;
    this.lances++;
    this.animal.aguardarBola(false);
    const origem = this.jogador.posicao;
    const alvo = this.mirar(origem);
    await Promise.all([this.bolinha.lancar(origem, alvo), this.animal.irAte(this.pertoDaBola(alvo), { preparo: PREPARO })]);
    await this.pegarABola();
    await this.voltarAoJogador();
    await this.animal.fazer('emPe', VIRANDO_PARA_ENTREGAR, this.jogador.posicao);
    this.voltando = false;
    await this.bolinha.entregar(this.jogador.posicao);
    this.comemorar();
  }

  private async pegarABola(): Promise<void> {
    await this.animal.fazer('farejando', PEGADA.abaixando);
    this.voltando = true;
    await this.animal.fazer('emPe', PEGADA.erguendo);
  }

  private async voltarAoJogador(): Promise<void> {
    for (let tentativa = 0; tentativa < TENTATIVAS_DE_ENTREGA; tentativa++) {
      await this.animal.irAte(this.aoLadoDoJogador(), { ritmo: 'trotando' });
      if (distanciaEntre(this.animal.posicao, this.jogador.posicao) < ENTREGA * 2) return;
    }
  }

  private comemorar(): void {
    this.animal.saltar();
    this.aoDevolver(this.animal.posicao);
    this.naMao = this.lances < LANCES;
    if (this.naMao) return this.animal.aguardarBola(true);
    this.animal.seguir(undefined);
    this.aoTerminar();
  }

  private pertoDaBola({ x, y }: Ponto): Ponto {
    return { x: x + (this.animal.posicao.x < x ? -ALCANCE_DA_BOCA : ALCANCE_DA_BOCA), y: y + 1 };
  }

  private mirar(origem: Ponto): Ponto {
    const alvos = [this.jogador.frente, ...OUTROS_LADOS].map(direcao => this.rolar(origem, direcao));
    return alvos.find(alvo => distanciaEntre(alvo, origem) >= LANCE_MINIMO) ?? origem;
  }

  private rolar(origem: Ponto, direcao: Ponto): Ponto {
    let lugar = origem;
    for (let percorrido = 0; percorrido < ALCANCE_DO_LANCE; percorrido += PASSO_DA_MIRA) lugar = mover(lugar, direcao, PASSO_DA_MIRA, this.terreno);
    return lugar;
  }

  private aoLadoDoJogador(): Ponto {
    const { x, y } = this.jogador.posicao;
    return { x: x + (this.animal.posicao.x < x ? -ENTREGA : ENTREGA), y: y + 1 };
  }
}
