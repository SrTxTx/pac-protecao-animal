import type { Ponto } from '../../dominio/deslocamento';
import { escolherNaRampa } from '../tela-colorida';
import type { Rampa, Regiao, TelaColorida } from '../tela-colorida';

export function pintarBloco(tela: TelaColorida, regiao: Regiao, rampa: Rampa, tom = 0.55): void {
  tela.preencher((x, y) => {
    const relevo = y === regiao.y || x === regiao.x ? 0.3 : y === regiao.y + regiao.altura - 1 ? -0.3 : 0;
    return escolherNaRampa(rampa, tom + relevo - ((x - regiao.x) / regiao.largura) * 0.16, x, y, 0.7);
  }, regiao);
}

export function pintarElipse(tela: TelaColorida, centro: Ponto, raioX: number, raioY: number, rampa: Rampa, tom = 0.55): void {
  tela.preencher((x, y) => {
    const [dx, dy] = [(x - centro.x) / raioX, (y - centro.y) / raioY];
    return dx * dx + dy * dy <= 1 ? escolherNaRampa(rampa, tom - (dx + dy) * 0.24, x, y, 0.7) : undefined;
  }, { x: Math.floor(centro.x - raioX), y: Math.floor(centro.y - raioY), largura: Math.ceil(raioX * 2) + 1, altura: Math.ceil(raioY * 2) + 1 });
}

export function pintarBarra(tela: TelaColorida, de: Ponto, ate: Ponto, espessura: number, rampa: Rampa, tom = 0.55): void {
  const passos = Math.ceil(Math.hypot(ate.x - de.x, ate.y - de.y));
  for (let passo = 0; passo <= passos; passo++) {
    const x = Math.round(de.x + ((ate.x - de.x) * passo) / passos);
    const y = Math.round(de.y + ((ate.y - de.y) * passo) / passos);
    for (let largura = 0; largura < espessura; largura++) tela.pintar(x + largura, y, escolherNaRampa(rampa, tom + (largura === 0 ? 0.25 : -0.1), x + largura, y, 0.6));
  }
}

export function pintarChapaOndulada(tela: TelaColorida, regiao: Regiao, rampa: Rampa, tom = 0.5): void {
  tela.preencher((x, y) => {
    const onda = Math.cos((((x - regiao.x) % 6) / 6) * Math.PI * 2) * 0.16;
    const sujeira = y > regiao.y + regiao.altura - 8 ? -0.18 : 0;
    return escolherNaRampa(rampa, tom + onda + sujeira - ((x - regiao.x) / regiao.largura) * 0.2, x, y, 0.8);
  }, regiao);
}
