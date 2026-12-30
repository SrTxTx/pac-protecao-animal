import { criarElemento, obterElemento } from '../../game/src/interface/elementos';
import { criarRetrato, criarRetratoVivo } from '../../game/src/interface/retrato';
import { buscarAnimal } from './acervo';

interface LugarNaCapa {
  readonly id: string;
  readonly esquerda: number;
  readonly chao: number;
  readonly viradoParaEsquerda?: boolean;
}

export const LUGARES_NA_CAPA: readonly LugarNaCapa[] = [
  { id: 'bernardo', esquerda: 5, chao: 9 }, { id: 'fritz', esquerda: 21, chao: 4 }, { id: 'loirinho', esquerda: 34, chao: 9 },
  { id: 'emilia', esquerda: 50, chao: 3, viradoParaEsquerda: true }, { id: 'marisa', esquerda: 63, chao: 8, viradoParaEsquerda: true }, { id: 'pingo', esquerda: 81, chao: 5, viradoParaEsquerda: true }
];

export function porAnimaisDePe(): void {
  document.querySelectorAll<HTMLElement>('[data-animais]').forEach(lugar => {
    const reunidos = (lugar.dataset.animais ?? '').split(' ').flatMap(id => buscarAnimal(id)?.corpo ?? []);
    lugar.append(...reunidos.map(criarRetrato));
    lugar.setAttribute('aria-hidden', 'true');
  });
}

export function reunirAnimaisNaCapa(): void {
  obterElemento('na-calcada').append(...LUGARES_NA_CAPA.flatMap(criarAnimalNaCapa));
}

function criarAnimalNaCapa({ id, esquerda, chao, viradoParaEsquerda }: LugarNaCapa): readonly HTMLElement[] {
  const animal = buscarAnimal(id);
  if (!animal?.corpo) return [];
  const ligacao = criarElemento('a', {}, [criarRetratoVivo(animal.corpo), criarElemento('span', { texto: animal.nome })]);
  ligacao.classList.toggle('virado', viradoParaEsquerda === true);
  ligacao.classList.toggle('gato', animal.especie === 'Gato');
  ligacao.href = `#animal/${id}`;
  ligacao.style.cssText = `left:${esquerda}%;bottom:${chao}%`;
  return [ligacao];
}
