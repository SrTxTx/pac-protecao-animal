import type { Animal } from '../conteudo/esquemas';
import type { TonsDaForma } from './tela-indexada';

export const TOM = {
  TRACO: 1, ESCURO: 2, BASE: 3, CLARO: 4, CREME: 5, CREME_SOMBRA: 6, PUPILA: 7,
  BRANCO: 8, LINGUA: 9, LONGE: 10, LONGE_SOMBRA: 11, FOCINHO: 12
} as const;

export const PELO: TonsDaForma = { sombra: TOM.ESCURO, base: TOM.BASE, luz: TOM.CLARO };
export const PELO_LISO: TonsDaForma = { sombra: TOM.ESCURO, base: TOM.BASE, luz: TOM.BASE };
export const PELO_ESCURO: TonsDaForma = { sombra: TOM.ESCURO, base: TOM.ESCURO, luz: TOM.BASE };
export const PELO_LONGE: TonsDaForma = { sombra: TOM.LONGE_SOMBRA, base: TOM.LONGE, luz: TOM.LONGE };

export const PELAGENS: Readonly<Record<Animal['pelagem'], readonly string[]>> = {
  caramelo: ['', '#3b2116', '#a5622d', '#cf8a45', '#e8b06a', '#f6e0b5', '#dcb984', '#24130e', '#ffffff', '#e8788a', '#93562a', '#74421f', '#2a1713'],
  preto: ['', '#14131a', '#2a2a35', '#41424f', '#62647a', '#f1ece0', '#c9c2b4', '#0a0a0f', '#ffffff', '#e8788a', '#2a2a35', '#1f1f28', '#0d0d12'],
  claro: ['', '#4a3f3a', '#b9a996', '#e9dfcf', '#fffaf0', '#fffaf0', '#d5c8b5', '#24130e', '#ffffff', '#e8788a', '#b3a28d', '#94836f', '#2a1713']
};
