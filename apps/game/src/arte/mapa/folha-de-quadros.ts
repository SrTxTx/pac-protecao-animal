import { TelaColorida } from '../tela-colorida';

export const COLUNAS_DA_FOLHA = 16;

export interface LugarNaFolha {
  readonly coluna: number;
  readonly linha: number;
}

export const localizarNaFolha = (quadro: number): LugarNaFolha => ({ coluna: quadro % COLUNAS_DA_FOLHA, linha: Math.floor(quadro / COLUNAS_DA_FOLHA) });

export class FolhaDeQuadros {
  readonly tela: TelaColorida;

  constructor(private readonly largura: number, private readonly altura: number, total: number) {
    this.tela = new TelaColorida(largura * COLUNAS_DA_FOLHA, altura * Math.ceil(total / COLUNAS_DA_FOLHA));
  }

  colar({ pontos }: TelaColorida, quadro: number): void {
    const { coluna, linha } = localizarNaFolha(quadro);
    const bytesDoQuadro = this.largura * 4;
    for (let y = 0; y < this.altura; y++) {
      const destino = ((linha * this.altura + y) * this.tela.largura + coluna * this.largura) * 4;
      this.tela.pontos.set(pontos.subarray(y * bytesDoQuadro, (y + 1) * bytesDoQuadro), destino);
    }
  }
}
