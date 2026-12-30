import type { Morador } from '../../game/src/conteudo/esquemas';
import { descreverFoto } from '../../game/src/textos-dos-moradores';
import { criarElemento } from '../../game/src/interface/elementos';
import { marcarQuandoCarregar } from './movimento';

type AnimalComFoto = Pick<Morador, 'nome' | 'especie' | 'sexo' | 'foto'>;

const daFujama = import.meta.glob<string>('../../game/public/fotos/*.jpg', { eager: true, query: '?url', import: 'default' });
const daEquipe = import.meta.glob<string>('../fotos/*.jpg', { eager: true, query: '?url', import: 'default' });

export const buscarFoto = (arquivo: string): string | undefined => daEquipe[`../fotos/${arquivo}`] ?? daFujama[`../../game/public/fotos/${arquivo}`];

export function criarFoto(animal: AnimalComFoto, carregamento: 'lazy' | 'eager'): HTMLImageElement {
  const foto = criarElemento('img');
  return marcarQuandoCarregar(Object.assign(foto, { alt: descreverFoto(animal), loading: carregamento, decoding: 'async', src: buscarFoto(animal.foto ?? '') ?? '' }));
}
