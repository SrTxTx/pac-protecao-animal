import { suavizarTrecho } from './suavidade';

const FOLGA_PADRAO = 1;
const DURACAO_DA_PISADA = 190;
const ELEVACAO = { minima: 1.2, porDistancia: 0.35, maxima: 4.5 };

export class PeNoChao {
  x: number;
  elevacao = 0;
  private origem: number;
  private destino: number;
  private tempo = DURACAO_DA_PISADA;

  constructor(x: number, private readonly folga = FOLGA_PADRAO) {
    this.x = this.origem = this.destino = x;
  }

  get pisando(): boolean {
    return this.tempo < DURACAO_DA_PISADA;
  }

  precisaPisar(alvo: number): boolean {
    return !this.pisando && Math.abs(alvo - this.x) > this.folga;
  }

  pisarEm(destino: number): void {
    this.origem = this.x;
    this.destino = destino;
    this.tempo = 0;
  }

  levarAte(x: number): void {
    this.x = this.origem = this.destino = x;
    this.elevacao = 0;
    this.tempo = DURACAO_DA_PISADA;
  }

  avancar(intervalo: number): void {
    if (!this.pisando) return;
    this.tempo = Math.min(DURACAO_DA_PISADA, this.tempo + intervalo);
    const avanco = this.tempo / DURACAO_DA_PISADA;
    const altura = Math.min(ELEVACAO.maxima, ELEVACAO.minima + Math.abs(this.destino - this.origem) * ELEVACAO.porDistancia);
    this.x = this.origem + (this.destino - this.origem) * suavizarTrecho(avanco);
    this.elevacao = Math.sin(avanco * Math.PI) * altura;
  }
}

export function revezarPisadas(pes: readonly PeNoChao[], alvos: readonly number[], intervalo: number, maximoNoAr: number): void {
  pes.forEach((pe, indice) => {
    const alvo = alvos[indice] ?? pe.x;
    const doOutroLado = pes[(indice + pes.length / 2) % pes.length];
    if (pe.precisaPisar(alvo) && !doOutroLado?.pisando && pes.filter(({ pisando }) => pisando).length < maximoNoAr) pe.pisarEm(alvo);
    pe.avancar(intervalo);
  });
}
