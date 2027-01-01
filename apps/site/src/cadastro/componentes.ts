import { criarElemento } from '../../../game/src/interface/elementos';

export type Variante = 'principal' | 'contorno' | 'discreto' | 'solido-perigo';

export interface OpcoesDoBotao {
  readonly variante?: Variante;
  readonly pequeno?: boolean;
  readonly perigo?: boolean;
  readonly tipo?: 'button' | 'submit';
}

export function criarAcao(texto: string, { variante = 'principal', pequeno = false, perigo = false, tipo = 'button' }: OpcoesDoBotao, aoClicar?: () => void): HTMLButtonElement {
  const botao = criarElemento('button', { classe: ['botao', variante, pequeno ? 'pequeno' : '', perigo ? 'perigo' : ''].filter(Boolean).join(' '), texto });
  botao.type = tipo;
  if (aoClicar) botao.addEventListener('click', aoClicar);
  return botao;
}

export const criarSelo = (texto: string, tom: 'neutro' | 'sucesso' | 'destaque' = 'neutro'): HTMLElement => criarElemento('span', { classe: `selo ${tom}`, texto });

export const criarChips = (textos: readonly string[]): HTMLElement => criarElemento('span', { classe: 'chips' }, textos.map(texto => criarElemento('span', { classe: 'chip', texto })));

export function criarAlerta(texto: string, tom: 'info' | 'sucesso' | 'perigo'): HTMLElement {
  const alerta = criarElemento('div', { classe: `alerta ${tom}` }, [criarElemento('p', { texto })]);
  alerta.setAttribute('role', tom === 'perigo' ? 'alert' : 'status');
  const fechar = Object.assign(criarElemento('button', { texto: '×' }), { type: 'button' });
  fechar.setAttribute('aria-label', 'Fechar aviso');
  fechar.addEventListener('click', () => alerta.remove());
  alerta.append(fechar);
  return alerta;
}

export function criarEstado(titulo: string, detalhe: string, acao?: HTMLElement): HTMLElement {
  return criarElemento('div', { classe: 'estado' }, [criarElemento('strong', { texto: titulo }), criarElemento('p', { texto: detalhe }), ...(acao ? [acao] : [])]);
}

export const criarCampo = (rotulo: string, controle: HTMLElement, largo = false): HTMLElement =>
  criarElemento('label', { classe: largo ? 'campo largo' : 'campo' }, [criarElemento('span', { texto: rotulo }), controle]);

export const criarTexto = (nome: string, exemplo: string): HTMLInputElement => Object.assign(criarElemento('input'), { type: 'text', name: nome, placeholder: exemplo, required: true });

export const criarTextoLongo = (nome: string, exemplo: string, limite: number): HTMLTextAreaElement =>
  Object.assign(criarElemento('textarea'), { name: nome, placeholder: exemplo, maxLength: limite, rows: 4 });

export function criarSelecao(nome: string, opcoes: readonly string[]): HTMLSelectElement {
  const selecao = Object.assign(criarElemento('select'), { name: nome, required: true });
  selecao.append(...opcoes.map(opcao => Object.assign(criarElemento('option', { texto: opcao }), { value: opcao })));
  return selecao;
}

export function criarCaixas(legenda: string, nome: string, opcoes: readonly { readonly valor: string; readonly rotulo: string }[]): HTMLElement {
  const caixas = opcoes.map(({ valor, rotulo }) => criarElemento('label', { classe: 'opcao' }, [
    Object.assign(criarElemento('input'), { type: 'checkbox', name: nome, value: valor }), criarElemento('span', { texto: rotulo })
  ]));
  return criarElemento('fieldset', { classe: 'largo' }, [criarElemento('legend', { texto: legenda }), ...caixas]);
}

export function criarBusca(aoMudar: (termo: string) => void): HTMLElement {
  const campo = Object.assign(criarElemento('input'), { type: 'search', placeholder: 'Buscar pelo nome', autocomplete: 'off' });
  campo.setAttribute('aria-label', 'Buscar pelo nome');
  campo.addEventListener('input', () => aoMudar(campo.value));
  const lupa = criarElemento('span');
  lupa.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  return criarElemento('div', { classe: 'busca' }, [lupa.firstElementChild as SVGElement, campo]);
}

export const criarSegredo = (nome: string, rotuloAcessivel: string): HTMLInputElement => {
  const campo = Object.assign(criarElemento('input'), { type: 'password', name: nome, required: true, autocomplete: 'off' });
  campo.setAttribute('aria-label', rotuloAcessivel);
  return campo;
};
