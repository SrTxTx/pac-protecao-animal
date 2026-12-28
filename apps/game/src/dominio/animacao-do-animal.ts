import { ATITUDES_DO_ANIMAL, ehMarcha, LARGURA_DO_DESENHO, medirDuracao, planejarPassagem } from './atitudes-do-animal';
import type { AtitudeDoAnimal } from './atitudes-do-animal';

const MS_POR_PASSAGEM = 46;
const CHANCE_DA_VARIACAO = 0.45;

export function escolherQuadroPelaDistancia(percorrido: number, distanciaDoCiclo: number, quadros: number): number {
  const ciclo = percorrido / distanciaDoCiclo;
  return Math.floor((ciclo - Math.floor(ciclo)) * quadros) % quadros;
}

export const medirCicloDaMarcha = (atitude: AtitudeDoAnimal, larguraDoQuadro: number): number => (ATITUDES_DO_ANIMAL[atitude].unidadesPorCiclo * larguraDoQuadro) / LARGURA_DO_DESENHO;

export class AnimacaoDoAnimal {
  private atual: AtitudeDoAnimal;
  private passagem: readonly number[] = [];
  private relogio: number;
  private ciclosAndados = 0;
  private variacao = 0;
  private quadroAtual: number;

  constructor(inicial: AtitudeDoAnimal, private readonly larguraDoQuadro: number, private readonly sortear: () => number, private readonly ritmo = 1) {
    this.atual = inicial;
    this.relogio = sortear() * 2000;
    this.quadroAtual = ATITUDES_DO_ANIMAL[inicial].inicio;
  }

  get atitude(): AtitudeDoAnimal {
    return this.atual;
  }

  get quadro(): number {
    return this.quadroAtual;
  }

  get fracaoDoCiclo(): number {
    const ciclos = ehMarcha(this.atual) ? this.ciclosAndados : this.relogio / medirDuracao(this.atual);
    return ciclos - Math.floor(ciclos);
  }

  get emPassagem(): boolean {
    return this.passagem.length > 0;
  }

  congelar(atitude: AtitudeDoAnimal, percorrido: number): void {
    this.passagem = [];
    this.atual = atitude;
    this.quadroAtual = ehMarcha(atitude) ? this.andar(percorrido) : ATITUDES_DO_ANIMAL[atitude].inicio;
  }

  avancar(intervalo: number, desejada: AtitudeDoAnimal, percorrido: number): void {
    this.relogio += intervalo * this.ritmo;
    if (this.emPassagem && this.relogio >= this.passagem.length * MS_POR_PASSAGEM) this.concluirPassagem();
    if (!this.emPassagem && desejada !== this.atual) this.mudarPara(desejada);
    if (this.emPassagem) this.quadroAtual = this.passagem[Math.floor(this.relogio / MS_POR_PASSAGEM)] ?? this.quadroAtual;
    else this.quadroAtual = ehMarcha(this.atual) ? this.andar(percorrido) : this.repetir();
  }

  private mudarPara(desejada: AtitudeDoAnimal): void {
    this.passagem = planejarPassagem(this.atual, desejada);
    this.atual = desejada;
    this.relogio = 0;
    this.variacao = 0;
  }

  private concluirPassagem(): void {
    this.passagem = [];
    this.relogio = 0;
  }

  private andar(percorrido: number): number {
    const { inicio, quadros } = ATITUDES_DO_ANIMAL[this.atual];
    this.ciclosAndados += percorrido / medirCicloDaMarcha(this.atual, this.larguraDoQuadro);
    return inicio + escolherQuadroPelaDistancia(this.ciclosAndados, 1, quadros);
  }

  private repetir(): number {
    const { inicio, quadros, msPorQuadro, sequencia, variacoes } = ATITUDES_DO_ANIMAL[this.atual];
    const duracao = msPorQuadro * sequencia.length;
    if (this.relogio >= duracao) {
      this.relogio %= duracao;
      this.variacao = variacoes > 1 && this.sortear() < CHANCE_DA_VARIACAO ? 1 : 0;
    }
    return inicio + this.variacao * quadros + (sequencia[Math.floor(this.relogio / msPorQuadro)] ?? 0);
  }
}
