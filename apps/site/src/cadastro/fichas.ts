import type { Morador } from '../../../game/src/conteudo/esquemas';
import type { Cadastro, Ficha } from './esquema';

export function buscarFicha({ novos, edicoes }: Cadastro, moradores: readonly Morador[], id: string): Ficha | undefined {
  const daEquipe = edicoes[id] ?? novos.find(novo => novo.id === id);
  const base = daEquipe ?? moradores.find(morador => morador.id === id);
  if (!base) return undefined;
  const { nome, especie, sexo, idade, peso, porte, temperamento, cuidados } = base;
  return { nome, especie, sexo, idade, peso, porte, temperamento, cuidados, descricao: daEquipe?.descricao ?? '' };
}

export function listarFotos({ novos, edicoes }: Cadastro, moradores: readonly Morador[], id: string): readonly string[] {
  const edicao = edicoes[id];
  const novo = novos.find(animal => animal.id === id);
  const capa = edicao?.foto ?? novo?.foto ?? moradores.find(morador => morador.id === id)?.foto;
  return [...(capa ? [capa] : []), ...(edicao ?? novo)?.outrasFotos ?? []];
}
