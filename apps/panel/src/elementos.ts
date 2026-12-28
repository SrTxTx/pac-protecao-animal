export interface OpcoesDoElemento {
  readonly classe?: string;
  readonly texto?: string;
}

export function criarElemento<Tag extends keyof HTMLElementTagNameMap>(tag: Tag, { classe, texto }: OpcoesDoElemento = {}, filhos: readonly Node[] = []): HTMLElementTagNameMap[Tag] {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto !== undefined) elemento.textContent = texto;
  elemento.append(...filhos);
  return elemento;
}
