import type { Ponto } from '../dominio/deslocamento';

export interface Capsula {
  readonly de: Ponto;
  readonly raioDe: number;
  readonly ate: Ponto;
  readonly raioAte: number;
}

export interface TonsDaForma {
  readonly sombra: number;
  readonly base: number;
  readonly luz: number;
}

export type Mascara = Uint8Array;
type RegraDeEmenda = (x: number, y: number) => boolean;

export const TOM_VAZIO = 0;
export const TOM_TRACO = 1;
export const TOM_EMENDA = 2;

export const capsula = (de: Ponto, raioDe: number, ate: Ponto, raioAte: number): Capsula => ({ de, raioDe, ate, raioAte });
export const circulo = (centro: Ponto, raio: number): Capsula => capsula(centro, raio, centro, raio);

export class TelaIndexada {
  readonly pixels: Uint8Array;
  readonly largura: number;
  readonly altura: number;

  constructor(larguraDoDesenho: number, alturaDoDesenho: number, private readonly escala = 1) {
    this.largura = Math.ceil(larguraDoDesenho * escala);
    this.altura = Math.ceil(alturaDoDesenho * escala);
    this.pixels = new Uint8Array(this.largura * this.altura);
  }

  limpar(): void {
    this.pixels.fill(TOM_VAZIO);
  }

  pintar(formas: readonly Capsula[], tons: TonsDaForma, temEmenda: RegraDeEmenda = () => false): Mascara {
    const mascara = this.criarMascara(formas);
    this.percorrer((x, y, indice) => {
      if (mascara[indice]) this.pixels[indice] = this.escolherTom(mascara, x, y, tons);
      else if (this.tocaBorda(mascara, x, y)) this.contornar(indice, temEmenda(x / this.escala, y / this.escala));
    });
    return mascara;
  }

  manchar(alvo: Mascara, formas: readonly Capsula[], tom: number): void {
    this.criarMascara(formas).forEach((marcado, indice) => {
      if (marcado && alvo[indice]) this.pixels[indice] = tom;
    });
  }

  recolorirFaixa(alvo: Mascara, linhaInicial: number, linhaFinal: number, tom: number): void {
    const [inicio, fim] = this.escalarTrecho(linhaInicial, linhaFinal - linhaInicial);
    for (let indice = inicio * this.largura; indice < fim * this.largura; indice++)
      if (alvo[indice]) this.pixels[indice] = tom;
  }

  bloco(x: number, y: number, largura: number, altura: number, tom: number): void {
    const [esquerda, direita] = this.escalarTrecho(x, largura);
    const [topo, base] = this.escalarTrecho(y, altura);
    for (let linha = topo; linha < base; linha++)
      for (let coluna = esquerda; coluna < direita; coluna++)
        if (this.contem(coluna, linha)) this.pixels[linha * this.largura + coluna] = tom;
  }

  desenharEm(contexto: CanvasRenderingContext2D, paleta: readonly string[], origemX = 0, origemY = 0): void {
    this.percorrer((x, y, indice) => {
      const cor = paleta[this.pixels[indice] ?? TOM_VAZIO];
      if (!cor) return;
      contexto.fillStyle = cor;
      contexto.fillRect(origemX + x, origemY + y, 1, 1);
    });
  }

  private escalarTrecho(inicio: number, tamanho: number): readonly [number, number] {
    const primeiro = Math.round(inicio * this.escala);
    return [primeiro, Math.max(primeiro + 1, Math.round((inicio + tamanho) * this.escala))];
  }

  private criarMascara(formas: readonly Capsula[]): Mascara {
    const mascara = new Uint8Array(this.pixels.length);
    formas.forEach(forma => this.marcarCapsula(mascara, ampliar(forma, this.escala)));
    return mascara;
  }

  private marcarCapsula(mascara: Mascara, forma: Capsula): void {
    const raio = Math.max(forma.raioDe, forma.raioAte);
    const inicioX = Math.max(0, Math.floor(Math.min(forma.de.x, forma.ate.x) - raio));
    const fimX = Math.min(this.largura - 1, Math.ceil(Math.max(forma.de.x, forma.ate.x) + raio));
    const inicioY = Math.max(0, Math.floor(Math.min(forma.de.y, forma.ate.y) - raio));
    const fimY = Math.min(this.altura - 1, Math.ceil(Math.max(forma.de.y, forma.ate.y) + raio));
    for (let y = inicioY; y <= fimY; y++)
      for (let x = inicioX; x <= fimX; x++) if (dentroDaCapsula(x, y, forma)) mascara[y * this.largura + x] = 1;
  }

  private escolherTom(mascara: Mascara, x: number, y: number, { sombra, base, luz }: TonsDaForma): number {
    if (!this.marcado(mascara, x, y + 2) || !this.marcado(mascara, x - 1, y + 3)) return sombra;
    return this.marcado(mascara, x, y - 2) ? base : luz;
  }

  private contornar(indice: number, emenda: boolean): void {
    if (this.pixels[indice] === TOM_VAZIO) this.pixels[indice] = TOM_TRACO;
    else if (emenda) this.pixels[indice] = TOM_EMENDA;
  }

  private tocaBorda(mascara: Mascara, x: number, y: number): boolean {
    return this.marcado(mascara, x - 1, y) || this.marcado(mascara, x + 1, y) || this.marcado(mascara, x, y - 1) || this.marcado(mascara, x, y + 1);
  }

  private marcado(mascara: Mascara, x: number, y: number): boolean {
    return this.contem(x, y) && mascara[y * this.largura + x] === 1;
  }

  private contem(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.largura && y < this.altura;
  }

  private percorrer(visitar: (x: number, y: number, indice: number) => void): void {
    for (let indice = 0; indice < this.pixels.length; indice++)
      visitar(indice % this.largura, Math.floor(indice / this.largura), indice);
  }
}

function ampliar({ de, raioDe, ate, raioAte }: Capsula, escala: number): Capsula {
  const ponto = ({ x, y }: Ponto): Ponto => ({ x: x * escala, y: y * escala });
  return capsula(ponto(de), raioDe * escala, ponto(ate), raioAte * escala);
}

function dentroDaCapsula(x: number, y: number, { de, raioDe, ate, raioAte }: Capsula): boolean {
  const dx = ate.x - de.x;
  const dy = ate.y - de.y;
  const comprimento = dx * dx + dy * dy;
  const avanco = comprimento ? Math.max(0, Math.min(1, ((x - de.x) * dx + (y - de.y) * dy) / comprimento)) : 0;
  return Math.hypot(x - de.x - avanco * dx, y - de.y - avanco * dy) <= raioDe + (raioAte - raioDe) * avanco;
}
