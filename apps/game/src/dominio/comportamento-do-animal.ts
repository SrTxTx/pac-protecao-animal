import { medirDuracao } from './atitudes-do-animal';
import type { PosturaDoAnimal } from './atitudes-do-animal';

export type JeitoDoAnimal = 'sociavel' | 'timido' | 'dorminhoco' | 'quieto' | 'acolhido';
export type EspecieNoMapa = 'Cão' | 'Gato';
export type Comportamento = PosturaDoAnimal | 'passear' | 'correrAToa';
type Pesos = Readonly<Partial<Record<Comportamento, number>>>;

const PREFERENCIAS: Readonly<Record<JeitoDoAnimal, Readonly<Record<EspecieNoMapa, Pesos>>>> = {
  sociavel: {
    Cão: { passear: 30, correrAToa: 14, farejando: 18, olhando: 10, sentado: 9, cuidandoDeSi: 8, emPe: 5, espreguicando: 6 },
    Gato: { passear: 24, correrAToa: 5, farejando: 8, olhando: 12, sentado: 16, cuidandoDeSi: 22, emPe: 4, espreguicando: 9 }
  },
  timido: {
    Cão: { passear: 18, farejando: 14, olhando: 28, sentado: 20, emPe: 16, cuidandoDeSi: 4 },
    Gato: { passear: 14, farejando: 8, olhando: 30, sentado: 28, emPe: 12, cuidandoDeSi: 8 }
  },
  dorminhoco: { Cão: { deitado: 92, espiando: 8 }, Gato: { deitado: 94, espiando: 6 } },
  quieto: { Cão: { sentado: 50, olhando: 20, emPe: 16, espiando: 14 }, Gato: { sentado: 58, olhando: 16, cuidandoDeSi: 10, espiando: 16 } },
  acolhido: {
    Cão: { passear: 28, farejando: 13, olhando: 8, sentado: 16, espiando: 14, cuidandoDeSi: 10, espreguicando: 7, emPe: 4 },
    Gato: { passear: 18, farejando: 6, olhando: 10, sentado: 20, espiando: 16, cuidandoDeSi: 22, espreguicando: 8 }
  }
};
const SAUDACOES: Readonly<Record<EspecieNoMapa, Pesos>> = {
  Cão: { alegre: 46, convidando: 26, sentado: 18, emPe: 10 },
  Gato: { alegre: 40, convidando: 34, sentado: 26 }
};
const PERMANENCIA: Readonly<Partial<Record<Comportamento, readonly [minima: number, variacao: number]>>> = {
  emPe: [1300, 2200], sentado: [3200, 5200], deitado: [7000, 9000], espiando: [3000, 4200], farejando: [1500, 2300], cuidandoDeSi: [1400, 1700], alegre: [1300, 1500], convidando: [1000, 900]
};
const PESO_DE_ROTINA = 50;
const CICLOS_INTEIROS: readonly Comportamento[] = ['olhando', 'espreguicando'];

export function escolherComportamento(jeito: JeitoDoAnimal, especie: EspecieNoMapa, sorteio: number, anterior?: Comportamento): Comportamento {
  return sortearPorPeso(PREFERENCIAS[jeito][especie], sorteio, anterior);
}

export function escolherSaudacao(especie: EspecieNoMapa, sorteio: number, anterior?: Comportamento): PosturaDoAnimal {
  const saudacao = sortearPorPeso(SAUDACOES[especie], sorteio, anterior);
  return ehPasseio(saudacao) ? 'emPe' : saudacao;
}

export const ehPasseio = (comportamento: Comportamento): comportamento is 'passear' | 'correrAToa' => comportamento === 'passear' || comportamento === 'correrAToa';

export function sortearPermanencia(comportamento: Comportamento, sorteio: number): number {
  if (!ehPasseio(comportamento) && CICLOS_INTEIROS.includes(comportamento)) return medirDuracao(comportamento);
  const [minima, variacao] = PERMANENCIA[comportamento] ?? [0, 0];
  return minima + sorteio * variacao;
}

function sortearPorPeso(pesos: Pesos, sorteio: number, anterior: Comportamento | undefined): Comportamento {
  const opcoes = (Object.entries(pesos) as [Comportamento, number][]).filter(([opcao, peso]) => opcao !== anterior || ehPasseio(opcao) || peso > PESO_DE_ROTINA);
  let resto = sorteio * opcoes.reduce((total, [, peso]) => total + peso, 0);
  const escolhida = opcoes.find(([, peso]) => (resto -= peso) < 0);
  return escolhida?.[0] ?? opcoes.at(-1)?.[0] ?? 'emPe';
}
