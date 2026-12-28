export interface OpcoesDoElemento {
  readonly classe?: string;
  readonly texto?: string;
}

export function criarElemento<Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  { classe, texto }: OpcoesDoElemento = {},
  filhos: readonly Node[] = []
): HTMLElementTagNameMap[Tag] {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto) elemento.textContent = texto;
  elemento.append(...filhos);
  return elemento;
}

export function criarBotao(texto: string, aoClicar: () => void): HTMLButtonElement {
  const botao = criarElemento('button', { texto });
  botao.type = 'button';
  botao.addEventListener('click', aoClicar);
  return botao;
}

export function obterElemento(id: string): HTMLElement {
  const elemento = document.getElementById(id);
  if (!elemento) throw new Error(`Elemento #${id} não existe em index.html`);
  return elemento;
}
