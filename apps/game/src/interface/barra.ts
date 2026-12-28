import { criarElemento } from './elementos';
import { criarIcone } from './icones';

export interface Barra {
  readonly elemento: HTMLElement;
  atualizar(valor: number, nivel?: string): void;
}

export function criarBarra(rotulo: string, classe: 'medo' | 'confianca'): Barra {
  const valorVisivel = criarElemento('span');
  const preenchimento = criarElemento('div', { classe });
  const trilho = criarElemento('div', { classe: 'trilho' }, [preenchimento]);
  trilho.setAttribute('role', 'progressbar');
  trilho.setAttribute('aria-label', rotulo);
  const legenda = criarElemento('div', { classe: 'legenda' }, [criarIcone(classe), criarElemento('span', { texto: rotulo }), valorVisivel]);
  return {
    elemento: criarElemento('div', { classe: `barra barra-${classe}` }, [legenda, trilho]),
    atualizar(valor, nivel = '') {
      valorVisivel.textContent = `${nivel} ${valor}`.trim();
      preenchimento.style.width = `${valor}%`;
      trilho.setAttribute('aria-valuenow', String(valor));
    }
  };
}
