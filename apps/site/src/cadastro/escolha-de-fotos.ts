import { criarElemento } from '../../../game/src/interface/elementos';
import type { FotoEscolhida } from './alteracoes';
import { criarAcao, criarSelo } from './componentes';
import { abrirDialogo } from './dialogos';
import { LIMITE_DE_FOTOS } from './esquema';

const AJUDA = `Até ${LIMITE_DE_FOTOS} fotos. A capa aparece na lista e nos links compartilhados. Toque em uma foto para ver maior.`;
const AVISO_DE_LIMITE = `Só cabem ${LIMITE_DE_FOTOS} fotos. As que passaram disso ficaram de fora.`;

export interface FotoGuardada {
  readonly arquivo: string;
  readonly endereco: string;
}

export interface EscolhaDeFotos {
  readonly elemento: HTMLElement;
  readonly listar: () => readonly FotoEscolhida[];
}

interface FotoNaTela {
  readonly foto: FotoEscolhida;
  readonly endereco: string;
}

interface AcoesDaFoto {
  readonly usarComoCapa: () => void;
  readonly remover: () => void;
}

export function criarEscolhaDeFotos(guardadas: readonly FotoGuardada[]): EscolhaDeFotos {
  let fotos: readonly FotoNaTela[] = guardadas.map(({ arquivo, endereco }) => ({ foto: arquivo, endereco }));
  const lugar = criarElemento('div', { classe: 'fotos' });
  const ajuda = criarElemento('p', { classe: 'ajuda', texto: AJUDA });
  ajuda.setAttribute('aria-live', 'polite');

  const trocar = (novas: readonly FotoNaTela[]): void => {
    fotos = novas.slice(0, LIMITE_DE_FOTOS);
    ajuda.textContent = novas.length > LIMITE_DE_FOTOS ? AVISO_DE_LIMITE : AJUDA;
    desenhar();
    lugar.querySelector<HTMLElement>('button, input')?.focus();
  };
  const adicionar = (arquivos: readonly File[]): void => trocar([...fotos, ...arquivos.map(foto => ({ foto, endereco: URL.createObjectURL(foto) }))]);
  const desenhar = (): void => {
    const cartoes = fotos.map((atual, posicao) => criarCartaoDaFoto(atual.endereco, posicao, {
      usarComoCapa: () => trocar([atual, ...fotos.filter(foto => foto !== atual)]),
      remover: () => trocar(fotos.filter(foto => foto !== atual))
    }));
    lugar.replaceChildren(...cartoes, ...(fotos.length < LIMITE_DE_FOTOS ? [criarBotaoDeAdicionar(adicionar)] : []));
  };

  desenhar();
  return { elemento: criarElemento('fieldset', { classe: 'largo' }, [criarElemento('legend', { texto: 'Fotos' }), lugar, ajuda]), listar: () => fotos.map(({ foto }) => foto) };
}

function criarCartaoDaFoto(endereco: string, posicao: number, { usarComoCapa, remover }: AcoesDaFoto): HTMLElement {
  const nome = `Foto ${posicao + 1}`;
  const ampliar = Object.assign(criarElemento('button', { classe: 'ampliar' }, [Object.assign(criarElemento('img'), { src: endereco, alt: nome })]), { type: 'button' });
  ampliar.setAttribute('aria-label', `Ver ${nome.toLowerCase()} maior`);
  ampliar.addEventListener('click', () => verMaior(nome, endereco));
  const tirar = Object.assign(criarElemento('button', { classe: 'tirar-foto', texto: '×' }), { type: 'button', title: 'Remover' });
  tirar.setAttribute('aria-label', `Remover ${nome.toLowerCase()}`);
  tirar.addEventListener('click', remover);
  const ehCapa = posicao === 0;
  const papel = ehCapa ? criarSelo('Capa', 'destaque') : criarAcao('Usar como capa', { variante: 'contorno', pequeno: true }, usarComoCapa);
  return criarElemento('div', { classe: ehCapa ? 'foto-do-animal capa' : 'foto-do-animal' }, [ampliar, tirar, papel]);
}

function criarBotaoDeAdicionar(aoEscolher: (arquivos: readonly File[]) => void): HTMLElement {
  const entrada = Object.assign(criarElemento('input'), { type: 'file', accept: 'image/*', multiple: true });
  entrada.addEventListener('change', () => aoEscolher(Array.from(entrada.files ?? [])));
  return criarElemento('label', { classe: 'adicionar-foto' }, [entrada, criarElemento('span', { texto: '+' }), criarElemento('strong', { texto: 'Adicionar fotos' })]);
}

function verMaior(nome: string, endereco: string): void {
  const voltar = criarAcao('Voltar', { variante: 'contorno' });
  const { fechar } = abrirDialogo(nome, Object.assign(criarElemento('img', { classe: 'foto-ampliada' }), { src: endereco, alt: nome }), [voltar]);
  voltar.addEventListener('click', fechar);
}
