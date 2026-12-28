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

interface Caixa {
  readonly inicioX: number;
  readonly fimX: number;
  readonly inicioY: number;
  readonly fimY: number;
}

interface Volume {
  readonly sombra: number;
  readonly luz: number;
}

const VOLUME = { sombra: 0.42, luz: 0.32 };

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

  lerTom(x: number, y: number): number {
    const coluna = Math.round(x);
    const linha = Math.round(y);
    return this.contem(coluna, linha) ? this.pixels[linha * this.largura + coluna] ?? TOM_VAZIO : TOM_VAZIO;
  }

  pintar(formas: readonly Capsula[], tons: TonsDaForma, temEmenda: RegraDeEmenda = () => false): Mascara {
    const mascara = this.criarMascara(formas);
    const volume = this.medirVolume(formas);
    this.percorrerCaixa(formas, (x, y, indice) => {
      if (mascara[indice]) this.pixels[indice] = this.escolherTom(mascara, { x, y }, volume, tons);
      else if (this.tocaBorda(mascara, x, y)) this.contornar(indice, temEmenda(x / this.escala, y / this.escala));
    });
    return mascara;
  }

  manchar(alvo: Mascara, formas: readonly Capsula[], tom: number): void {
    const mascara = this.criarMascara(formas);
    this.percorrerCaixa(formas, (_x, _y, indice) => {
      if (mascara[indice] && alvo[indice]) this.pixels[indice] = tom;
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
    const { inicioX, fimX, inicioY, fimY } = this.medirCaixa(forma);
    for (let y = inicioY; y <= fimY; y++)
      for (let x = inicioX; x <= fimX; x++) if (dentroDaCapsula(x, y, forma)) mascara[y * this.largura + x] = 1;
  }

  private medirVolume(formas: readonly Capsula[]): Volume {
    const raio = Math.max(...formas.map(({ raioDe, raioAte }) => Math.max(raioDe, raioAte))) * this.escala;
    return { sombra: Math.max(2, Math.round(raio * VOLUME.sombra)), luz: Math.max(2, Math.round(raio * VOLUME.luz)) };
  }

  private escolherTom(mascara: Mascara, { x, y }: Ponto, volume: Volume, { sombra, base, luz }: TonsDaForma): number {
    if (!this.marcado(mascara, x, y + volume.sombra) || !this.marcado(mascara, x - 1, y + volume.sombra + 1)) return sombra;
    return this.marcado(mascara, x, y - volume.luz) ? base : luz;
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

  private medirCaixa({ de, ate, raioDe, raioAte }: Capsula, folga = 0): Caixa {
    const raio = Math.max(raioDe, raioAte) + folga;
    return {
      inicioX: Math.max(0, Math.floor(Math.min(de.x, ate.x) - raio)),
      fimX: Math.min(this.largura - 1, Math.ceil(Math.max(de.x, ate.x) + raio)),
      inicioY: Math.max(0, Math.floor(Math.min(de.y, ate.y) - raio)),
      fimY: Math.min(this.altura - 1, Math.ceil(Math.max(de.y, ate.y) + raio))
    };
  }

  private percorrerCaixa(formas: readonly Capsula[], visitar: (x: number, y: number, indice: number) => void): void {
    const caixas = formas.map(forma => this.medirCaixa(ampliar(forma, this.escala), 1));
    const fimX = Math.max(...caixas.map(caixa => caixa.fimX));
    const fimY = Math.max(...caixas.map(caixa => caixa.fimY));
    const inicioX = Math.min(...caixas.map(caixa => caixa.inicioX));
    for (let y = Math.min(...caixas.map(caixa => caixa.inicioY)); y <= fimY; y++)
      for (let x = inicioX; x <= fimX; x++) visitar(x, y, y * this.largura + x);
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
