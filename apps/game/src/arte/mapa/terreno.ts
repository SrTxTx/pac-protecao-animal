import { mapearChao } from '../../conteudo/chao-da-zona';
import type { TipoDeChao, Zona } from '../../conteudo/esquema-da-zona';
import { ruido } from '../pincel';
import { ruidoEmCamadas, ruidoSuave } from '../ruido-suave';
import { criarRampa, escolherNaRampa, TelaColorida } from '../tela-colorida';
import type { Cor, Rampa } from '../tela-colorida';
import { AGUA, AREIA, ASFALTO, BARRO, BRITA, CONCRETO, FERRO, MADEIRA, PEDRA, PEDRA_ESCURA, RELVA, TILE } from './cores';
import { pintarVias } from './ruas';

type LerChao = (x: number, y: number) => TipoDeChao;
type Tingir = (x: number, y: number, luz: number) => Cor;

const NATURAIS: readonly TipoDeChao[] = ['grama', 'mata', 'agua', 'terra', 'areia'];
const COM_RELVA: readonly TipoDeChao[] = ['grama', 'mata'];
const SEM_BARRANCO: readonly TipoDeChao[] = ['calcada', 'madeira'];
const MARGEM = { ondulacao: 26, espuma: 5, sombra: 13 };
const LAJE = 16;
const CELULA_DE_LUZ = 4;
const CELULA_DE_BORDA = 2;
const PLACA_DE_CONCRETO = 64;
const TABUA = 9;
const LISTRA_DO_CAMPO = 48;
const FLORES = criarRampa('#ffe573', '#fff3d6', '#ff9aa8', '#c9a4e8');
const TUFOS_POR_TILE = 5;

const TINTAS: Readonly<Record<TipoDeChao, Tingir>> = {
  grama: (x, y, luz) => escolherNaRampa(RELVA, 0.1 + luz * 0.62 + ruidoSuave(x / 3, y / 2) * 0.16, x, y, 0.8),
  agua: (x, y) => escolherNaRampa(AGUA, ruidoEmCamadas(x / 46, y / 5, 3) * 0.62 + 0.06, x, y),
  mata: (x, y, luz) => escolherNaRampa(RELVA, luz * 0.36 + ruidoSuave(x / 3, y / 2) * 0.2, x, y, 0.8),
  campo: (x, y, luz) => escolherNaRampa(RELVA, 0.3 + (Math.floor(x / LISTRA_DO_CAMPO) % 2) * 0.12 + luz * 0.3 + ruido(x, y) * 0.08, x, y, 0.8),
  areia: (x, y, luz) => escolherNaRampa(AREIA, 0.32 + luz * 0.42 + ruidoSuave(x / 9, y / 3) * 0.22, x, y),
  concreto: tingirConcreto,
  madeira: tingirTabuas,
  brita: (x, y, luz) => escolherNaRampa(BRITA, 0.1 + luz * 0.3 + ruido(x >> 1, y >> 1) * 0.5, x, y),
  terra: (x, y, luz) => escolherNaRampa(BARRO, 0.18 + luz * 0.5 + ruidoSuave(x / 4, y / 3) * 0.2, x, y),
  calcada: (x, y, luz) => escolherNaRampa(PEDRA, assentarLaje(x, y) + luz * 0.42, x, y, 0.7),
  praca: tingirMosaico,
  asfalto: (x, y, luz) => escolherNaRampa(ASFALTO, 0.12 + luz * 0.44 + ruido(x, y) * 0.16, x, y)
};

export function pintarTerreno(zona: Zona): TelaColorida {
  const tela = new TelaColorida(zona.colunas * TILE, zona.linhas * TILE);
  const lerQuadra = mapearChao(zona);
  const lerChao = pintarBordasNaturais((x, y) => lerQuadra(x / TILE, y / TILE), tela.largura, tela.altura);
  const lerLuz = calcularLuz(tela.largura, tela.altura);
  tela.preencher((x, y) => {
    const tipo = lerChao(x, y);
    if (tipo === 'agua') return tingirMargem(lerChao, x, y) ?? TINTAS.agua(x, y, 0);
    return TINTAS[tipo](x, y, lerLuz(x, y));
  });
  pintarVias(tela, zona);
  plantarRelva(tela, zona, lerChao);
  pintarGuardaCorpo(tela, zona, lerChao);
  return tela;
}

function pintarBordasNaturais(lerQuadra: LerChao, largura: number, altura: number): LerChao {
  const colunas = Math.ceil(largura / CELULA_DE_BORDA);
  const tipos = Array.from({ length: colunas * Math.ceil(altura / CELULA_DE_BORDA) }, (_, indice): TipoDeChao => {
    const [x, y] = [(indice % colunas) * CELULA_DE_BORDA, Math.floor(indice / colunas) * CELULA_DE_BORDA];
    const proprio = lerQuadra(x, y);
    if (!NATURAIS.includes(proprio)) return proprio;
    const desvio = (ruidoSuave(x / 11, y / 11) - 0.5) * MARGEM.ondulacao;
    const vizinho = lerQuadra(x + desvio, y + desvio);
    return NATURAIS.includes(vizinho) ? vizinho : proprio;
  });
  const prender = (valor: number, limite: number): number => Math.floor(Math.max(0, Math.min(limite - 1, valor)) / CELULA_DE_BORDA);
  return (x, y) => tipos[prender(y, altura) * colunas + prender(x, largura)] ?? 'grama';
}

function tingirMargem(lerChao: LerChao, x: number, y: number): Cor | undefined {
  const { espuma, sombra } = MARGEM;
  const seco = (dx: number, dy: number): boolean => lerChao(x + dx, y + dy) !== 'agua';
  if (seco(0, espuma) || seco(espuma, 0) || seco(-espuma, 0)) return ruidoSuave(x / 5, y / 3) > 0.35 ? escolherNaRampa(AGUA, 0.95, x, y) : undefined;
  return seco(0, -sombra) ? escolherNaRampa(AGUA, 0.1 + ruidoSuave(x / 12, y / 3) * 0.16, x, y) : undefined;
}

function tingirConcreto(x: number, y: number, luz: number): Cor {
  const junta = x % PLACA_DE_CONCRETO === 0 || y % PLACA_DE_CONCRETO === 0;
  const mancha = ruidoEmCamadas(x / 40, y / 26, 2) > 0.66 ? -0.16 : 0;
  return escolherNaRampa(CONCRETO, junta ? 0.12 : 0.34 + luz * 0.42 + mancha + ruido(x, y) * 0.08, x, y, 0.8);
}

function tingirTabuas(x: number, y: number, luz: number): Cor {
  const tabua = Math.floor(y / TABUA);
  const emenda = y % TABUA === TABUA - 1 || (x + tabua * 37) % 90 === 0;
  return escolherNaRampa(MADEIRA, emenda ? 0.1 : 0.48 + luz * 0.24 + ruido(tabua, Math.floor((x + tabua * 37) / 90)) * 0.18 + (y % TABUA === 0 ? 0.15 : 0), x, y, 0.7);
}

function calcularLuz(largura: number, altura: number): (x: number, y: number) => number {
  const colunas = Math.ceil(largura / CELULA_DE_LUZ);
  const luzes = Float32Array.from({ length: colunas * Math.ceil(altura / CELULA_DE_LUZ) }, (_, indice) =>
    ruidoEmCamadas(((indice % colunas) * CELULA_DE_LUZ) / 130, (Math.floor(indice / colunas) * CELULA_DE_LUZ) / 90, 3)
  );
  return (x, y) => luzes[Math.floor(y / CELULA_DE_LUZ) * colunas + Math.floor(x / CELULA_DE_LUZ)] ?? 0;
}

function assentarLaje(x: number, y: number): number {
  const [dx, dy] = [x % LAJE, y % LAJE];
  if (dx === LAJE - 1 || dy === LAJE - 1) return 0.02;
  const relevo = dx === 0 || dy === 0 ? 0.14 : 0;
  return 0.3 + relevo + ruido(Math.floor(x / LAJE), Math.floor(y / LAJE)) * 0.15 + ruido(x, y) * 0.05;
}

function tingirMosaico(x: number, y: number, luz: number): Cor {
  const linha = Math.floor(y / 4);
  const coluna = Math.floor((x + (linha % 2) * 2) / 4);
  const rejunte = y % 4 === 3 || (x + (linha % 2) * 2) % 4 === 3 ? -0.14 : 0;
  const onda = Math.floor((linha * 4 + Math.sin((coluna * 4) / 20) * 9) / 22) % 2 === 0;
  const rampa: Rampa = onda ? PEDRA : PEDRA_ESCURA;
  return escolherNaRampa(rampa, 0.3 + rejunte + luz * 0.42 + ruido(coluna, linha) * 0.2, x, y, 0.6);
}

function plantarRelva(tela: TelaColorida, { colunas, linhas }: Zona, lerChao: LerChao): void {
  for (let tufo = 0; tufo < colunas * linhas * TUFOS_POR_TILE; tufo++) {
    const x = Math.floor(ruido(tufo, 61) * tela.largura);
    const y = Math.floor(ruido(tufo, 62) * tela.altura);
    if (!COM_RELVA.includes(lerChao(x, y)) || !COM_RELVA.includes(lerChao(x, y - 8))) continue;
    const luz = ruidoEmCamadas(x / 130, y / 90, 3);
    if (ruido(tufo, 63) > 0.955) pintarFlor(tela, x, y, tufo);
    else pintarTufo(tela, x, y, luz, tufo);
  }
}

function pintarTufo(tela: TelaColorida, x: number, y: number, luz: number, semente: number): void {
  for (let lamina = -2; lamina <= 2; lamina++) {
    const altura = 3 + Math.round(ruido(semente, lamina + 9) * 5) - Math.abs(lamina);
    for (let passo = 0; passo < altura; passo++) tela.pintar(x + lamina * 1.5 + (lamina * passo) / 6, y - passo, escolherNaRampa(RELVA, luz * 0.55 + (passo / altura) * 0.42, x + lamina, y - passo));
  }
}

function pintarFlor(tela: TelaColorida, x: number, y: number, semente: number): void {
  const cor = FLORES[semente % FLORES.length] ?? [255, 255, 255];
  const talo = RELVA[1] ?? cor;
  [1, 2, 3].forEach(passo => tela.pintar(x, y + passo, talo));
  [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx = 0, dy = 0]) => tela.pintar(x + dx, y + dy, cor));
}

function pintarGuardaCorpo(tela: TelaColorida, { colunas, linhas }: Zona, lerChao: LerChao): void {
  for (let linha = 0; linha < linhas; linha++)
    for (let coluna = 0; coluna < colunas; coluna++) {
      const [x, y] = [coluna * TILE, linha * TILE];
      if (!SEM_BARRANCO.includes(lerChao(x, y))) continue;
      if (coluna > 0 && lerChao(x - 1, y) === 'agua') pintarGrade(tela, x, y);
      if (lerChao(x + TILE, y) === 'agua') pintarGrade(tela, x + TILE - 4, y);
    }
}

function pintarGrade(tela: TelaColorida, x: number, y: number): void {
  tela.preencher((px, py) => escolherNaRampa(FERRO, px === x ? 0.95 : (py - y) % 8 < 2 ? 0.6 : 0.25, px, py), { x, y, largura: 4, altura: TILE });
}
