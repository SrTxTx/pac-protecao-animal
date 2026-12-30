import { criarElemento } from '../../../game/src/interface/elementos';
import type { AnimalListado } from './tabela';

interface Indicador {
  readonly titulo: string;
  readonly animais: readonly AnimalListado[];
}

export function criarIndicadores(animais: readonly AnimalListado[]): HTMLElement {
  const indicadores: readonly Indicador[] = [
    { titulo: 'No site', animais: animais.filter(({ retirada }) => !retirada) },
    { titulo: 'Adotados', animais: animais.filter(({ retirada }) => retirada?.motivo === 'adotado') },
    { titulo: 'Retirados por outro motivo', animais: animais.filter(({ retirada }) => retirada?.motivo === 'outro') },
    { titulo: 'Cadastrados pela equipe', animais: animais.filter(({ daEquipe }) => daEquipe) }
  ];
  return criarElemento('div', { classe: 'indicadores' }, indicadores.map(criarIndicador));
}

function criarIndicador({ titulo, animais }: Indicador): HTMLElement {
  const caes = animais.filter(({ especie }) => especie === 'Cão').length;
  const gatos = animais.length - caes;
  return criarElemento('div', { classe: 'indicador' }, [
    criarElemento('p', { classe: 'titulo', texto: titulo }),
    criarElemento('p', { classe: 'valor', texto: String(animais.length) }),
    criarElemento('p', { classe: 'detalhe', texto: animais.length ? `${contar(caes, 'cão', 'cães')} · ${contar(gatos, 'gato', 'gatos')}` : 'nenhum por enquanto' })
  ]);
}

const contar = (quantos: number, singular: string, plural: string): string => `${quantos} ${quantos === 1 ? singular : plural}`;
