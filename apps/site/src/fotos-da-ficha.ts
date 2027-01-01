import { criarElemento } from '../../game/src/interface/elementos';
import { descreverFoto } from '../../game/src/textos-dos-moradores';
import type { AnimalParaAdocao } from './acervo';
import { ampliarFotos } from './foto-ampliada';
import { buscarFoto, criarFoto } from './fotos';

export function criarFotosDaFicha(animal: AnimalParaAdocao): readonly HTMLElement[] {
  const foto = criarFoto(animal, 'eager');
  const enderecos = [animal.foto ?? '', ...(animal.outrasFotos ?? [])].flatMap(arquivo => buscarFoto(arquivo) ?? []);
  let escolhida = 0;
  const principal = criarFotoPrincipal(foto, () => ampliarFotos({ enderecos, inicial: escolhida, descricao: descreverFoto(animal) }));
  if (enderecos.length < 2) return [principal];
  const miniaturas = enderecos.map((endereco, posicao) => criarMiniatura(endereco, `Ver foto ${posicao + 1} de ${enderecos.length}`));
  const mostrar = (nova: number): void => {
    escolhida = nova;
    foto.src = enderecos[escolhida] ?? '';
    miniaturas.forEach((miniatura, posicao) => miniatura.setAttribute('aria-pressed', String(posicao === escolhida)));
  };
  miniaturas.forEach((miniatura, posicao) => miniatura.addEventListener('click', () => mostrar(posicao)));
  mostrar(0);
  return [principal, criarElemento('div', { classe: 'miniaturas' }, miniaturas)];
}

function criarFotoPrincipal(foto: HTMLImageElement, ampliar: () => void): HTMLButtonElement {
  const principal = Object.assign(criarElemento('button', { classe: 'foto-principal' }, [foto, criarElemento('span', { texto: 'Ver inteira' })]), { type: 'button' });
  principal.addEventListener('click', ampliar);
  return principal;
}

function criarMiniatura(endereco: string, rotulo: string): HTMLButtonElement {
  const miniatura = Object.assign(criarElemento('button', {}, [Object.assign(criarElemento('img'), { src: endereco, alt: '' })]), { type: 'button' });
  miniatura.setAttribute('aria-label', rotulo);
  return miniatura;
}
