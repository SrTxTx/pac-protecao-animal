import { ruidoEmCamadas } from '../ruido-suave';
import { escolherNaRampa } from '../tela-colorida';
import type { Regiao, TelaColorida } from '../tela-colorida';
import { pintarFerro } from './alvenaria';
import { MADEIRA, TRACO, VIDRO_ACESO } from './cores';

function pintarTabua(tela: TelaColorida, regiao: Regiao, tom = 0.5): void {
  tela.preencher((x, y) => {
    const borda = y === regiao.y ? 0.4 : y === regiao.y + regiao.altura - 1 ? -0.35 : 0;
    return escolherNaRampa(MADEIRA, tom + borda + (ruidoEmCamadas(x / 12, y / 2, 2) - 0.5) * 0.4, x, y);
  }, regiao);
}

export function pintarBanco(tela: TelaColorida): void {
  [4, 46].forEach(x => pintarFerro(tela, { x, y: 4, largura: 4, altura: 26 }));
  [0, 6].forEach(y => pintarTabua(tela, { x: 0, y, largura: 56, altura: 5 }));
  [14, 18].forEach(y => pintarTabua(tela, { x: 0, y, largura: 56, altura: 4 }, 0.65));
}

export function pintarPoste(tela: TelaColorida): void {
  pintarFerro(tela, { x: 8, y: 20, largura: 4, altura: 68 });
  pintarFerro(tela, { x: 6, y: 78, largura: 8, altura: 10 });
  pintarFerro(tela, { x: 5, y: 34, largura: 10, altura: 3 });
  tela.preencher((x, y) => escolherNaRampa(VIDRO_ACESO, 1 - Math.hypot(x - 9.5, y - 12) / 13, x, y), { x: 4, y: 5, largura: 12, altura: 15 });
  pintarFerro(tela, { x: 2, y: 2, largura: 16, altura: 3 });
  pintarFerro(tela, { x: 7, y: 0, largura: 6, altura: 2 });
  pintarFerro(tela, { x: 3, y: 19, largura: 14, altura: 2 });
}

export function pintarPlaca(tela: TelaColorida): void {
  pintarTabua(tela, { x: 16, y: 20, largura: 4, altura: 24 }, 0.35);
  pintarTabua(tela, { x: 0, y: 0, largura: 36, altura: 25 }, 0.55);
  [6, 11, 16].forEach((y, indice) => tela.retangulo({ x: 6, y, largura: 24 - indice * 5, altura: 2 }, TRACO));
}
