import { listarCuidados, listarTodosOsCuidados } from '../conteudo/cuidados-de-saude';
import type { Morador } from '../conteudo/esquemas';
import { TEXTOS_DOS_MORADORES } from '../textos-dos-moradores';
import { criarElemento } from './elementos';

export function criarCuidados(morador: Morador): readonly HTMLElement[] {
  const cuidados = listarCuidados(morador);
  if (cuidados.length === 0) return [];
  return [criarElemento('p', { classe: 'cuidado-de-saude' }, [
    criarElemento('span', { texto: TEXTOS_DOS_MORADORES.cuidadoDeSaude }),
    criarElemento('strong', { texto: cuidados.map(({ rotulo }) => rotulo).join(' · ') })
  ])];
}

export function explicarCuidados(): HTMLElement {
  const explicacoes = listarTodosOsCuidados().flatMap(({ rotulo, texto }) => [criarElemento('dt', { texto: rotulo }), criarElemento('dd', { texto })]);
  return criarElemento('section', { classe: 'explicacoes-de-saude' }, [criarElemento('h3', { texto: TEXTOS_DOS_MORADORES.explicacoesDeSaude }), criarElemento('dl', {}, explicacoes)]);
}
