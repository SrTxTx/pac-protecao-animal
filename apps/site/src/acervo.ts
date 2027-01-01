import type { CorpoDoAnimal } from '../../game/src/arte/animal-fisico';
import type { Morador } from '../../game/src/conteudo/esquemas';
import { esquemaMoradores } from '../../game/src/conteudo/esquemas';
import moradoresJson from '../../game/src/conteudo/moradores.json';
import cadastroJson from '../cadastro.json';
import { contarAdotados } from './cadastro/alteracoes';
import { esquemaCadastro } from './cadastro/esquema';
import type { Cadastro, MotivoDaRetirada } from './cadastro/esquema';

export type Fase = 'filhote' | 'adulto' | 'idoso';

type DadosDaFicha = Pick<Morador, 'id' | 'nome' | 'especie' | 'sexo' | 'idade' | 'peso' | 'porte' | 'temperamento' | 'cuidados' | 'foto'>;

export interface AnimalParaAdocao extends DadosDaFicha {
  readonly fase: Fase;
  readonly corpo?: CorpoDoAnimal;
  readonly cadastradoEm?: string;
  readonly descricao?: string;
  readonly outrasFotos?: readonly string[];
}

export interface AnimalForaDoSite {
  readonly id: string;
  readonly nome: string;
  readonly motivo: MotivoDaRetirada;
}

export interface Filtro {
  readonly especie: Morador['especie'] | 'todas';
  readonly porte: Morador['porte'] | 'todos';
  readonly fase: Fase | 'todas';
  readonly soCuidados: boolean;
}

const IDADE_DO_IDOSO = 8;
const PASSO_DA_RODA = 7919;
const MS_POR_DIA = 86_400_000;
const acervo = esquemaMoradores.parse(moradoresJson);
const cadastroDaEquipe = esquemaCadastro.parse(cadastroJson);

export const conferidoEm = acervo.consultadaEm;
export const moradoresDaFujama: readonly Morador[] = acervo.animais;
export const SEM_FILTRO: Filtro = { especie: 'todas', porte: 'todos', fase: 'todas', soCuidados: false };
export const animais: readonly AnimalParaAdocao[] = montarAcervo(moradoresDaFujama, cadastroDaEquipe);
export const foraDoSite: readonly AnimalForaDoSite[] = listarForaDoSite(moradoresDaFujama, cadastroDaEquipe);
export const totalDeAdotados = contarAdotados(cadastroDaEquipe);

export function montarAcervo(moradores: readonly Morador[], { retirados, novos, edicoes }: Cadastro): readonly AnimalParaAdocao[] {
  const idsRetirados = new Set(retirados.map(({ id }) => id));
  const daFujama = moradores.filter(({ id }) => !idsRetirados.has(id)).map(morador => ({ ...morador, ...edicoes[morador.id], corpo: morador }));
  const daEquipe = novos.filter(({ id }) => !idsRetirados.has(id)).map(novo => ({ ...novo, ...edicoes[novo.id] }));
  return [...daFujama, ...daEquipe].map(animal => ({ ...animal, fase: descobrirFase(animal.idade) }));
}

export function listarForaDoSite(moradores: readonly Morador[], { retirados, novos, edicoes }: Cadastro): readonly AnimalForaDoSite[] {
  return retirados.flatMap(({ id, motivo }) => {
    const conhecido = edicoes[id] ?? [...novos, ...moradores].find(animal => animal.id === id);
    return conhecido ? [{ id, nome: conhecido.nome, motivo }] : [];
  });
}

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
