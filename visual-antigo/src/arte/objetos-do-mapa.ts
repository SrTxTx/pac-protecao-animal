import type { TipoDeObjeto } from '../conteudo/esquemas';
import type { Pincel } from './pincel';

export interface ModeloDeObjeto {
  readonly largura: number;
  readonly altura: number;
  readonly base: { readonly recuo: number; readonly largura: number; readonly altura: number };
  desenhar(pincel: Pincel): void;
}

interface CoresDaCasa {
  readonly parede: string;
  readonly sombra: string;
  readonly telha: string;
  readonly telhaSombra: string;
}

const MADEIRA = '#7a4a2e';
const VIDRO = '#6fa9c0';
const VIDRO_LUZ = '#a9d6e2';

function janela(pincel: Pincel, x: number, y: number, largura = 12, altura = 13): void {
  pincel.retangulo(x - 1, y - 1, largura + 2, altura + 3, '#f4ead2');
  pincel.retangulo(x, y, largura, altura, VIDRO);
  pincel.retangulo(x, y, largura, 3, VIDRO_LUZ);
  pincel.retangulo(x + largura / 2 - 0.5, y, 1, altura, '#f4ead2');
}

function porta(pincel: Pincel, x: number, base: number, largura = 14, altura = 24): void {
  pincel.retangulo(x - 1, base - altura - 1, largura + 2, altura + 1, '#4f2f1d');
  pincel.retangulo(x, base - altura, largura, altura, MADEIRA);
  pincel.retangulo(x + largura - 4, base - altura / 2, 2, 2, '#e9c46a');
}

function criarCasa({ parede, sombra, telha, telhaSombra }: CoresDaCasa): ModeloDeObjeto {
  return {
    largura: 100, altura: 84, base: { recuo: 4, largura: 92, altura: 34 },
    desenhar(pincel) {
      pincel.retangulo(5, 40, 90, 44, sombra);
      pincel.retangulo(5, 40, 90, 40, parede);
      pincel.retangulo(5, 40, 90, 4, sombra);
      pincel.telhado(0, 8, 100, 34, 12, telha, telhaSombra);
      janela(pincel, 16, 53);
      janela(pincel, 70, 53);
      porta(pincel, 43, 84);
    }
  };
}

function desenharArvore(pincel: Pincel): void {
  pincel.retangulo(14, 28, 6, 14, '#6e4a30');
  pincel.retangulo(14, 28, 2, 14, '#573822');
  pincel.disco(17, 17, 16, '#2f6b46');
  pincel.disco(16, 14, 13, '#3f8656');
  pincel.disco(12, 10, 6, '#5fa869');
  pincel.disco(23, 17, 3, '#4c9660');
}

export const OBJETOS: Readonly<Record<TipoDeObjeto, ModeloDeObjeto>> = {
  igreja: {
    largura: 144, altura: 142, base: { recuo: 6, largura: 132, altura: 52 },
    desenhar(pincel) {
      pincel.retangulo(8, 78, 128, 64, '#d9c79c');
      pincel.retangulo(8, 78, 128, 60, '#f1e4c3');
      pincel.telhado(2, 48, 140, 34, 14, '#b5533c', '#94412e');
      pincel.retangulo(52, 34, 40, 108, '#faf1da');
      pincel.retangulo(52, 34, 5, 108, '#dccba4');
      pincel.telhado(48, 10, 48, 26, 24, '#b5533c', '#94412e');
      pincel.retangulo(71, 0, 2, 12, '#5b4636');
      pincel.retangulo(68, 3, 8, 2, '#5b4636');
      pincel.disco(72, 52, 7, '#5b4636');
      pincel.disco(72, 52, 5, '#f8f4e6');
      pincel.retangulo(72, 48, 1, 5, '#5b4636');
      pincel.retangulo(72, 52, 4, 1, '#5b4636');
      janela(pincel, 66, 72, 12, 18);
      janela(pincel, 20, 94, 12, 22);
      janela(pincel, 112, 94, 12, 22);
      porta(pincel, 62, 142, 20, 32);
      pincel.retangulo(71, 110, 1, 32, '#4f2f1d');
    }
  },
  sede: {
    largura: 128, altura: 88, base: { recuo: 4, largura: 120, altura: 34 },
    desenhar(pincel) {
      pincel.retangulo(5, 36, 118, 52, '#c9b48c');
      pincel.retangulo(5, 36, 118, 48, '#f3e3bd');
      pincel.telhado(0, 6, 128, 34, 10, '#4f8a78', '#3b6c5d');
      pincel.retangulo(40, 40, 48, 13, '#2f5d50');
      pincel.disco(64, 48, 3, '#f3e3bd');
      [[60, 44], [63, 42], [66, 42]].forEach(([x = 0, y = 0]) => pincel.retangulo(x, y, 2, 2, '#f3e3bd'));
      janela(pincel, 16, 58, 16, 14);
      janela(pincel, 94, 58, 16, 14);
      porta(pincel, 56, 88, 16, 26);
    }
  },
  casaAzul: criarCasa({ parede: '#a9c9d8', sombra: '#86a9ba', telha: '#c0694a', telhaSombra: '#9c5038' }),
  casaRosa: criarCasa({ parede: '#eec3ad', sombra: '#cf9d86', telha: '#8a5a44', telhaSombra: '#6e4533' }),
  muro: {
    largura: 16, altura: 24, base: { recuo: 0, largura: 16, altura: 8 },
    desenhar(pincel) {
      pincel.retangulo(0, 0, 16, 5, '#d9c3a0');
      pincel.retangulo(0, 4, 16, 1, '#a78c69');
      pincel.retangulo(0, 5, 16, 19, '#8fbcb8');
      pincel.retangulo(0, 20, 16, 4, '#739f9d');
      pincel.retangulo(3, 10, 6, 3, '#b9694a');
      pincel.retangulo(6, 14, 6, 3, '#a35638');
    }
  },
  coreto: {
    largura: 64, altura: 66, base: { recuo: 6, largura: 52, altura: 24 },
    desenhar(pincel) {
      pincel.retangulo(5, 52, 54, 14, '#a3937c');
      pincel.retangulo(5, 50, 54, 8, '#dccfb8');
      [8, 21, 40, 53].forEach(x => pincel.retangulo(x, 24, 3, 28, '#f8f1e0'));
      pincel.retangulo(8, 42, 48, 2, '#f8f1e0');
      pincel.telhado(0, 4, 64, 22, 26, '#4f8a78', '#3b6c5d');
      pincel.retangulo(31, 0, 2, 5, '#e9c46a');
    }
  },
  arvore: { largura: 34, altura: 42, base: { recuo: 12, largura: 10, altura: 7 }, desenhar: desenharArvore },
  banco: {
    largura: 28, altura: 15, base: { recuo: 1, largura: 26, altura: 6 },
    desenhar(pincel) {
      pincel.retangulo(1, 0, 26, 5, '#9a6238');
      pincel.retangulo(1, 6, 26, 4, '#b97a48');
      [3, 23].forEach(x => pincel.retangulo(x, 10, 2, 5, '#3f4149'));
    }
  },
  canteiro: {
    largura: 30, altura: 18, base: { recuo: 0, largura: 30, altura: 11 },
    desenhar(pincel) {
      pincel.retangulo(0, 6, 30, 12, '#a3937c');
      pincel.retangulo(0, 5, 30, 8, '#4c8a52');
      [[3, 3, '#e8788a'], [9, 5, '#f3d25e'], [15, 2, '#e8788a'], [21, 5, '#f8f1e0'], [26, 3, '#f3d25e']].forEach(([x, y, cor]) =>
        pincel.retangulo(Number(x), Number(y), 3, 3, String(cor))
      );
    }
  },
  poste: {
    largura: 10, altura: 44, base: { recuo: 3, largura: 4, altura: 4 },
    desenhar(pincel) {
      pincel.retangulo(4, 8, 2, 36, '#3f4149');
      pincel.retangulo(3, 41, 4, 3, '#3f4149');
      pincel.retangulo(2, 2, 6, 7, '#f7e3a1');
      pincel.retangulo(1, 0, 8, 2, '#3f4149');
    }
  },
  placa: {
    largura: 18, altura: 22, base: { recuo: 6, largura: 6, altura: 4 },
    desenhar(pincel) {
      pincel.retangulo(8, 10, 2, 12, '#573822');
      pincel.retangulo(0, 0, 18, 12, '#573822');
      pincel.retangulo(1, 1, 16, 10, '#b97a48');
      [3, 6].forEach(y => pincel.retangulo(4, y, 10, 1, '#573822'));
    }
  },
  arbusto: {
    largura: 21, altura: 16, base: { recuo: 2, largura: 17, altura: 7 },
    desenhar(pincel) {
      pincel.disco(7, 9, 6, '#2f6b46');
      pincel.disco(14, 9, 6, '#2f6b46');
      pincel.disco(8, 7, 5, '#3f8656');
      pincel.disco(13, 6, 3, '#5fa869');
    }
  }
};
