export type Cor = readonly [vermelho: number, verde: number, azul: number];
export type Rampa = readonly Cor[];

export interface Regiao {
  readonly x: number;
  readonly y: number;
  readonly largura: number;
  readonly altura: number;
}

const PRETO: Cor = [0, 0, 0];
const TRAMA = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

export const limitar = (valor: number): number => Math.max(0, Math.min(1, valor));

export function lerCor(hexadecimal: string): Cor {
  const valor = Number.parseInt(hexadecimal.slice(1), 16);
  return [(valor >> 16) & 255, (valor >> 8) & 255, valor & 255];
}

export const escreverCor = (cor: Cor): string => `#${cor.map(canal => Math.round(canal).toString(16).padStart(2, '0')).join('')}`;

export const criarRampa = (...cores: readonly string[]): Rampa => cores.map(lerCor);

export function misturarCores(de: Cor, para: Cor, quanto: number): Cor {
  const canal = (indice: 0 | 1 | 2): number => de[indice] + (para[indice] - de[indice]) * quanto;
  return [canal(0), canal(1), canal(2)];
}

export const lerTrama = (x: number, y: number): number => ((TRAMA[(y & 3) * 4 + (x & 3)] ?? 0) + 0.5) / 16;

export function escolherNaRampa(rampa: Rampa, tom: number, x: number, y: number, granulado = 1): Cor {
  const posicao = limitar(tom) * (rampa.length - 1) + (lerTrama(x, y) - 0.5) * granulado;
  return rampa[Math.max(0, Math.min(rampa.length - 1, Math.round(posicao)))] ?? PRETO;
}

export class TelaColorida {
  constructor(readonly largura: number, readonly altura: number, private readonly dados = new Uint8ClampedArray(largura * altura * 4)) {}

  get pontos(): Uint8ClampedArray<ArrayBuffer> {
    return this.dados;
  }

  limpar(): void {
    this.dados.fill(0);
  }

  pintar(x: number, y: number, cor: Cor, opacidade = 1): void {
    const coluna = Math.round(x);
    const linha = Math.round(y);
    if (coluna < 0 || linha < 0 || coluna >= this.largura || linha >= this.altura) return;
    const indice = (linha * this.largura + coluna) * 4;
    const anterior = this.dados[indice + 3] ?? 0;
    const [vermelho, verde, azul] = anterior && opacidade < 1 ? misturarCores(this.ler(indice), cor, opacidade) : cor;
    this.dados[indice] = vermelho;
    this.dados[indice + 1] = verde;
    this.dados[indice + 2] = azul;
    this.dados[indice + 3] = Math.max(anterior, opacidade * 255);
  }

  retangulo({ x, y, largura, altura }: Regiao, cor: Cor): void {
    for (let linha = 0; linha < altura; linha++) for (let coluna = 0; coluna < largura; coluna++) this.pintar(x + coluna, y + linha, cor);
  }

  preencher(escolher: (x: number, y: number) => Cor | undefined, regiao: Regiao = { x: 0, y: 0, largura: this.largura, altura: this.altura }): void {
    for (let y = regiao.y; y < regiao.y + regiao.altura; y++)
      for (let x = regiao.x; x < regiao.x + regiao.largura; x++) {
        const cor = escolher(x, y);
        if (cor) this.pintar(x, y, cor);
      }
  }

  lerCor(x: number, y: number): Cor | undefined {
    const indice = (y * this.largura + x) * 4;
    const dentro = x >= 0 && y >= 0 && x < this.largura && y < this.altura;
    return dentro && this.dados[indice + 3] ? this.ler(indice) : undefined;
  }

  private ler(indice: number): Cor {
    return [this.dados[indice] ?? 0, this.dados[indice + 1] ?? 0, this.dados[indice + 2] ?? 0];
  }

  colar(outra: TelaColorida, origemX: number): void {
    const larguraEmDados = outra.largura * 4;
    for (let y = 0; y < outra.altura; y++) this.dados.set(outra.dados.subarray(y * larguraEmDados, (y + 1) * larguraEmDados), (y * this.largura + origemX) * 4);
  }

  desenharEm(contexto: CanvasRenderingContext2D, origemX = 0): void {
    contexto.putImageData(new ImageData(this.dados, this.largura, this.altura), origemX, 0);
  }
}
