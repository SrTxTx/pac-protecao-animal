import { criarElemento } from '../../game/src/interface/elementos';
import type { AnimalParaAdocao } from './acervo';
import { buscarFoto, criarFoto } from './fotos';

export function criarFotosDaFicha(animal: AnimalParaAdocao): readonly HTMLElement[] {
  const principal = criarFoto(animal, 'eager');
  const enderecos = [animal.foto ?? '', ...(animal.outrasFotos ?? [])].flatMap(arquivo => buscarFoto(arquivo) ?? []);
  if (enderecos.length < 2) return [principal];
  const miniaturas = enderecos.map((endereco, posicao) => criarMiniatura(endereco, `Ver foto ${posicao + 1} de ${enderecos.length}`));
  const mostrar = (escolhida: number): void => {
    principal.src = enderecos[escolhida] ?? '';
    miniaturas.forEach((miniatura, posicao) => miniatura.setAttribute('aria-pressed', String(posicao === escolhida)));
  };
  miniaturas.forEach((miniatura, posicao) => miniatura.addEventListener('click', () => mostrar(posicao)));
  mostrar(0);
  return [principal, criarElemento('div', { classe: 'miniaturas' }, miniaturas)];
}

function criarMiniatura(endereco: string, rotulo: string): HTMLButtonElement {
  const miniatura = Object.assign(criarElemento('button', {}, [Object.assign(criarElemento('img'), { src: endereco, alt: '' })]), { type: 'button' });
  miniatura.setAttribute('aria-label', rotulo);
  return miniatura;
}
