import type { Morador } from '../../game/src/conteudo/esquemas';
import { esquemaMoradores } from '../../game/src/conteudo/esquemas';
import moradoresJson from '../../game/src/conteudo/moradores.json';
import saude from './saude.json';

export type Fase = 'filhote' | 'adulto' | 'idoso';

export interface Cuidado {
  readonly rotulo: string;
  readonly texto: string;
}

export interface AnimalParaAdocao extends Morador {
  readonly fase: Fase;
  readonly cuidados: readonly Cuidado[];
}

export interface Filtro {
  readonly especie: Morador['especie'] | 'todas';
  readonly porte: Morador['porte'] | 'todos';
  readonly fase: Fase | 'todas';
  readonly soCuidados: boolean;
}

const IDADE_DO_IDOSO = 8;
const PASSO_DA_RODA = 23;
const MS_POR_DIA = 86_400_000;
const cuidadosPorAnimal: Readonly<Record<string, readonly string[]>> = saude.animais;
const explicacoes: Readonly<Record<string, Cuidado>> = saude.explicacoes;

export const conferidoEm = saude.conferidoEm;
export const SEM_FILTRO: Filtro = { especie: 'todas', porte: 'todos', fase: 'todas', soCuidados: false };
export const animais: readonly AnimalParaAdocao[] = esquemaMoradores.parse(moradoresJson).animais.map(morador => ({
  ...morador, fase: descobrirFase(morador.idade), cuidados: listarCuidados(morador.id)
}));

export function descobrirFase(idade: string): Fase {
  if (idade.includes('mes')) return 'filhote';
  return Number.parseInt(idade, 10) >= IDADE_DO_IDOSO ? 'idoso' : 'adulto';
}

export const buscarAnimal = (id: string): AnimalParaAdocao | undefined => animais.find(animal => animal.id === id);

export function passaNoFiltro({ especie, porte, fase, cuidados }: AnimalParaAdocao, filtro: Filtro): boolean {
  return (filtro.especie === 'todas' || filtro.especie === especie)
    && (filtro.porte === 'todos' || filtro.porte === porte)
    && (filtro.fase === 'todas' || filtro.fase === fase)
    && (!filtro.soCuidados || cuidados.length > 0);
}

export function ordenarParaODia(hoje: Date): readonly AnimalParaAdocao[] {
  const dia = Math.floor(hoje.getTime() / MS_POR_DIA);
  return animais.map((_, posicao) => animais[(dia * PASSO_DA_RODA + posicao * PASSO_DA_RODA) % animais.length]).filter(animal => animal !== undefined);
}

function listarCuidados(id: string): readonly Cuidado[] {
  return (cuidadosPorAnimal[id] ?? []).flatMap(codigo => explicacoes[codigo] ?? []);
}
