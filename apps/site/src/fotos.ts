import type { Morador } from '../../game/src/conteudo/esquemas';
import { descreverFoto } from '../../game/src/textos-dos-moradores';
import { criarElemento } from '../../game/src/interface/elementos';

const enderecos = import.meta.glob<string>('../../game/public/fotos/*.jpg', { eager: true, query: '?url', import: 'default' });

export const buscarFoto = (arquivo: string): string | undefined => enderecos[`../../game/public/fotos/${arquivo}`];

export function criarFoto(morador: Morador, carregamento: 'lazy' | 'eager'): HTMLImageElement {
  const foto = criarElemento('img');
  return Object.assign(foto, { alt: descreverFoto(morador), loading: carregamento, decoding: 'async', src: buscarFoto(morador.foto ?? '') ?? '' });
}
