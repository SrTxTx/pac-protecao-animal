import { ruido } from '../pincel';
import { ruidoEmCamadas } from '../ruido-suave';
import { escolherNaRampa } from '../tela-colorida';
import type { Cor, Rampa, Regiao, TelaColorida } from '../tela-colorida';
import { FERRO, MADEIRA, PEDRA, REBOCO, TRACO, VIDRO_ACESO, VIDRO_FRIO } from './cores';

export interface Vao extends Regiao {
  readonly arco?: boolean;
}

export interface Telhado extends Regiao {
  readonly recuo: number;
}

const TELHA = { largura: 7, altura: 8 };
const SOMBRA_DO_BEIRAL = 11;
const BARRADO = 9;

export function pintarParede(tela: TelaColorida, regiao: Regiao, rampa: Rampa): void {
  const { x, y, largura, altura } = regiao;
  tela.preencher((px, py) => {
    const descida = py - y;
    if (altura - descida <= BARRADO) return escolherNaRampa(PEDRA, 0.22 + (altura - descida === BARRADO ? 0.35 : 0) + ruido(px >> 2, py >> 2) * 0.12, px, py);
    const lado = (1 - (px - x) / largura) * 0.24;
    const beiral = descida < SOMBRA_DO_BEIRAL ? -0.34 * (1 - descida / SOMBRA_DO_BEIRAL) - 0.08 : 0;
    return escolherNaRampa(rampa, 0.5 + lado + beiral + (ruidoEmCamadas(px / 24, py / 18, 3) - 0.5) * 0.34, px, py, 0.8);
  }, regiao);
}

export function pintarTelhado(tela: TelaColorida, { x, y, largura, altura, recuo }: Telhado, rampa: Rampa): void {
  tela.preencher((px, py) => {
    const descida = (py - y) / altura;
    const margem = recuo * (1 - descida);
    if (px < x + margem || px >= x + largura - margem) return undefined;
    if (py - y < 2) return escolherNaRampa(rampa, 0.95, px, py);
    if (altura - (py - y) <= 2) return escolherNaRampa(rampa, 0.04, px, py);
    return escolherNaRampa(rampa, assentarTelha(px, py - y) + (1 - (px - x) / largura) * 0.3 - descida * 0.1, px, py, 0.7);
  }, { x, y, largura, altura });
}

function assentarTelha(x: number, descida: number): number {
  const fileira = Math.floor(descida / TELHA.altura);
  const curva = Math.cos((((x % TELHA.largura) - 2) / TELHA.largura) * Math.PI * 2) * 0.15;
  const borda = descida % TELHA.altura;
  const emenda = borda === 0 ? -0.2 : borda === TELHA.altura - 1 ? 0.12 : 0;
  return 0.34 + curva + emenda + ruido(Math.floor(x / TELHA.largura), fileira) * 0.16;
}

function dentroDoVao({ x, y, largura, arco }: Vao, px: number, py: number): boolean {
  if (!arco) return true;
  const raio = largura / 2;
  return py - y >= raio || Math.hypot(px + 0.5 - x - raio, py + 0.5 - y - raio) <= raio;
}

const alargar = ({ x, y, largura, altura, arco = false }: Vao, folga: number): Vao => ({ x: x - folga, y: y - folga, largura: largura + folga * 2, altura: altura + folga * 2, arco });
const preencherVao = (tela: TelaColorida, vao: Vao, escolher: (x: number, y: number) => Cor): void => tela.preencher((x, y) => (dentroDoVao(vao, x, y) ? escolher(x, y) : undefined), vao);

export function pintarJanela(tela: TelaColorida, vao: Vao, acesa: boolean): void {
  const { x, y, largura, altura } = vao;
  preencherVao(tela, alargar(vao, 3), (px, py) => escolherNaRampa(REBOCO, px < x || py < y ? 0.95 : 0.4, px, py));
  preencherVao(tela, alargar(vao, 1), () => TRACO);
  preencherVao(tela, vao, (px, py) => {
    const divisao = Math.abs(px - x - largura / 2) < 1 || (py - y) % 14 === 12;
    if (divisao) return escolherNaRampa(REBOCO, 0.75, px, py);
    if (acesa) return escolherNaRampa(VIDRO_ACESO, 0.9 - Math.hypot(px - x - largura / 2, py - y - altura * 0.6) / altura, px, py);
    return escolherNaRampa(VIDRO_FRIO, 0.25 + ((px - x + py - y) % 18 < 6 ? 0.45 : 0) + (1 - (py - y) / altura) * 0.2, px, py);
  });
  tela.preencher((px, py) => escolherNaRampa(REBOCO, py === y + altura + 1 ? 1 : 0.3, px, py), { x: x - 4, y: y + altura + 1, largura: largura + 8, altura: 4 });
}

export function pintarPorta(tela: TelaColorida, vao: Vao, folhas = 1): void {
  const { x, y, largura, altura } = vao;
  preencherVao(tela, { ...alargar(vao, 4), altura: altura + 4 }, (px, py) => escolherNaRampa(REBOCO, px < x || py < y ? 0.98 : 0.42, px, py));
  preencherVao(tela, { ...alargar(vao, 1), altura: altura + 1 }, () => TRACO);
  preencherVao(tela, vao, (px, py) => {
    const tabua = (px - x) % 6 === 5;
    const meio = folhas > 1 && Math.abs(px - x - largura / 2) < 1;
    return escolherNaRampa(MADEIRA, meio ? 0 : tabua ? 0.2 : 0.5 + (1 - (px - x) / largura) * 0.2 + (ruidoEmCamadas(px / 2, py / 14, 2) - 0.5) * 0.4, px, py);
  });
  tela.retangulo({ x: x + largura / 2 + (folhas > 1 ? 3 : largura / 2 - 6), y: y + altura * 0.56, largura: 3, altura: 3 }, VIDRO_ACESO[3] ?? TRACO);
  tela.preencher((px, py) => escolherNaRampa(PEDRA, py % 4 === 0 ? 0.95 : 0.5, px, py), { x: x - 7, y: y + altura - 4, largura: largura + 14, altura: 4 });
}

export function pintarVeneziana(tela: TelaColorida, regiao: Regiao, rampa: Rampa): void {
  tela.preencher((x, y) => escolherNaRampa(rampa, (y - regiao.y) % 3 === 0 ? 0.15 : 0.5 + (x === regiao.x ? 0.35 : 0), x, y), regiao);
}

export function pintarColuna(tela: TelaColorida, { x, y, largura, altura }: Regiao, rampa: Rampa): void {
  tela.preencher((px, py) => escolherNaRampa(rampa, 0.98 - ((px - x) / largura) * 0.75, px, py), { x, y, largura, altura });
}

export function pintarFerro(tela: TelaColorida, regiao: Regiao): void {
  tela.preencher((x, y) => escolherNaRampa(FERRO, x === regiao.x || y === regiao.y ? 0.95 : 0.3, x, y), regiao);
}
