import type { CorpoDoAnimal } from '../arte/animal-fisico';
import type { Morador } from '../conteudo/esquemas';
import { descreverFoto, TEXTOS_DOS_MORADORES } from '../textos-dos-moradores';
import { criarElemento } from './elementos';
import { criarRetratoVivo } from './retrato';

interface DesenhoDoMorador {
  readonly animal: CorpoDoAnimal;
  readonly legenda: string;
}

const { naVidaRealCurto, noJogo, creditoDaFoto } = TEXTOS_DOS_MORADORES;

export function criarImagensDoMorador(morador: Morador, { animal, legenda }: DesenhoDoMorador = { animal: morador, legenda: noJogo }): HTMLElement {
  const desenho = criarElemento('figure', { classe: 'desenho-do-morador' }, [criarRetratoVivo(animal), criarElemento('figcaption', { texto: legenda })]);
  return criarElemento('div', { classe: 'imagens-do-morador' }, morador.foto ? [criarFoto(morador, morador.foto), desenho] : [desenho]);
}

function criarFoto(morador: Morador, arquivo: string): HTMLElement {
  const imagem = criarElemento('img');
  const legenda = criarElemento('figcaption', { texto: naVidaRealCurto }, [criarElemento('small', { texto: creditoDaFoto })]);
  const foto = criarElemento('figure', { classe: 'foto-do-morador' }, [imagem, legenda]);
  imagem.addEventListener('error', () => foto.remove());
  Object.assign(imagem, { alt: descreverFoto(morador), loading: 'eager', decoding: 'async', src: `${import.meta.env.BASE_URL}fotos/${arquivo}` });
  return foto;
}
