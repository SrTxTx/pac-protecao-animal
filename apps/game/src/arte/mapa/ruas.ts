import type { AreaDaZona, Zona } from '../../conteudo/esquema-da-zona';
import { ruido } from '../pincel';
import { ruidoSuave } from '../ruido-suave';
import { escolherNaRampa } from '../tela-colorida';
import type { Cor, Regiao, TelaColorida } from '../tela-colorida';
import { AGUA, ASFALTO, FERRO, MADEIRA, PEDRA, REBOCO_BRANCO, TILE } from './cores';

type PintarNoTrecho = (aoLongo: number, atravessado: number, x: number, y: number) => Cor | undefined;

const LISTRA_DA_PASSAGEM = 14;
const TRACO_DA_FAIXA = { ciclo: 56, pintado: 30, tom: 0.8 };
const TRILHO = { dormente: 14, espessuraDoDormente: 6, bitola: 20 };
const LINHA_DO_CAMPO = 3;

const emRegiao = ({ x, y, colunas, linhas }: AreaDaZona): Regiao => ({ x: x * TILE, y: y * TILE, largura: colunas * TILE, altura: linhas * TILE });
const contem = ({ x, y, largura, altura }: Regiao, px: number, py: number): boolean => px >= x && py >= y && px < x + largura && py < y + altura;

export function pintarVias(tela: TelaColorida, { chao, faixasDePedestre }: Zona): void {
  const ruas = chao.filter(({ tipo }) => tipo === 'asfalto').map(emRegiao);
  ruas.forEach((rua, indice) => pintarRua(tela, rua, ruas.filter((_, outra) => outra !== indice)));
  faixasDePedestre.map(emRegiao).forEach(faixa => pintarPassagem(tela, faixa, ruas.find(rua => contem(rua, faixa.x, faixa.y))));
  chao.filter(({ tipo }) => tipo === 'brita').map(emRegiao).forEach(trecho => pintarTrilhos(tela, trecho));
  chao.filter(({ tipo }) => tipo === 'campo').map(emRegiao).forEach(campo => pintarLinhasDoCampo(tela, campo));
}

function percorrer(tela: TelaColorida, regiao: Regiao, pintar: PintarNoTrecho): void {
  const deitado = regiao.largura >= regiao.altura;
  tela.preencher((x, y) => (deitado ? pintar(x - regiao.x, y - regiao.y, x, y) : pintar(y - regiao.y, x - regiao.x, x, y)), regiao);
}

function pintarRua(tela: TelaColorida, rua: Regiao, outras: readonly Regiao[]): void {
  const espessura = Math.min(rua.largura, rua.altura);
  const { ciclo, pintado, tom } = TRACO_DA_FAIXA;
  percorrer(tela, rua, (aoLongo, atravessado, x, y) => {
    const daBorda = Math.min(atravessado, espessura - 1 - atravessado);
    const naFaixa = Math.abs(atravessado - espessura / 2) < 2 && aoLongo % ciclo < pintado;
    if ((daBorda >= 6 && !naFaixa) || outras.some(outra => contem(outra, x, y))) return undefined;
    if (daBorda < 4) return escolherNaRampa(PEDRA, 0.72 + ruido(x >> 5, y >> 5) * 0.08 - (aoLongo % TILE === 0 ? 0.3 : 0), x, y);
    if (daBorda < 6) return escolherNaRampa(PEDRA, 0.02, x, y);
    return ruidoSuave(x / 4, y / 3) > 0.24 ? escolherNaRampa(AGUA, tom, x, y) : undefined;
  });
  pintarRachaduras(tela, rua);
}

function pintarPassagem(tela: TelaColorida, faixa: Regiao, rua: Regiao | undefined): void {
  const ruaDeitada = !rua || rua.largura >= rua.altura;
  tela.preencher((x, y) => {
    const atravessado = ruaDeitada ? y - faixa.y : x - faixa.x;
    const espessura = ruaDeitada ? faixa.altura : faixa.largura;
    if (atravessado < 10 || atravessado > espessura - 10) return undefined;
    if (Math.floor((atravessado - 10) / LISTRA_DA_PASSAGEM) % 2 !== 0) return escolherNaRampa(ASFALTO, 0.34 + ruido(x, y) * 0.16, x, y);
    return ruidoSuave(x / 4, y / 3) > 0.16 ? escolherNaRampa(PEDRA, 0.86 + ruido(x, y) * 0.14, x, y) : undefined;
  }, faixa);
}

function pintarRachaduras(tela: TelaColorida, { x, y, largura, altura }: Regiao): void {
  for (let rachadura = 0; rachadura < (largura * altura) / 14000; rachadura++) {
    let coluna = x + 12 + ruido(rachadura, 51) * (largura - 50);
    let linha = y + 14 + ruido(rachadura, 52) * (altura - 40);
    for (let passo = 0; passo < 26; passo++) {
      tela.pintar(coluna, linha, ASFALTO[0] ?? [0, 0, 0], 0.8);
      coluna += ruido(rachadura, passo) > 0.3 ? 1 : 0;
      linha += Math.round(ruido(passo, rachadura) * 2.4 - 1);
    }
  }
}

function pintarTrilhos(tela: TelaColorida, trecho: Regiao): void {
  const meio = Math.min(trecho.largura, trecho.altura) / 2;
  percorrer(tela, trecho, (aoLongo, atravessado, x, y) => {
    const doMeio = Math.abs(atravessado - meio);
    const doTrilho = Math.abs(doMeio - TRILHO.bitola / 2);
    if (doTrilho < 2) return escolherNaRampa(FERRO, atravessado % 2 === 0 ? 1 : 0.55, x, y);
    if (doMeio < TRILHO.bitola && aoLongo % TRILHO.dormente < TRILHO.espessuraDoDormente) return escolherNaRampa(MADEIRA, 0.35 + ruido(aoLongo >> 2, atravessado) * 0.2, x, y);
    return undefined;
  });
}

function pintarLinhasDoCampo(tela: TelaColorida, campo: Regiao): void {
  const centro = { x: campo.x + campo.largura / 2, y: campo.y + campo.altura / 2 };
  tela.preencher((x, y) => {
    const daBorda = Math.min(x - campo.x, y - campo.y, campo.x + campo.largura - 1 - x, campo.y + campo.altura - 1 - y);
    const naBorda = daBorda >= 8 && daBorda < 8 + LINHA_DO_CAMPO;
    const noMeio = daBorda >= 8 && Math.abs(x - centro.x) < LINHA_DO_CAMPO / 2;
    const noCirculo = Math.abs(Math.hypot(x - centro.x, y - centro.y) - 40) < LINHA_DO_CAMPO / 2;
    return (naBorda || noMeio || noCirculo) && ruidoSuave(x / 3, y / 3) > 0.2 ? escolherNaRampa(REBOCO_BRANCO, 0.8, x, y) : undefined;
  }, campo);
}
