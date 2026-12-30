import { listarCuidados } from '../conteudo/cuidados-de-saude';
import type { Morador } from '../conteudo/esquemas';
import { criarElemento } from './elementos';

export const criarCuidados = (morador: Morador): readonly HTMLElement[] => listarCuidados(morador).map(({ rotulo, texto }) =>
  criarElemento('p', { classe: 'cuidado-de-saude' }, [criarElemento('strong', { texto: rotulo }), criarElemento('span', { texto })]));
