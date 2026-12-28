import { TAMANHO_DO_ANIMAL } from '../arte/animal';
import type { TelaColorida } from '../arte/tela-colorida';
import type { ParteDoCorpo } from '../conteudo/esquemas';
import type { Ponto } from '../dominio/deslocamento';
import { PARTES } from '../textos';
import { criarBotao, criarElemento } from './elementos';

const { largura, altura } = TAMANHO_DO_ANIMAL;

export class Binoculo {
  private readonly imagem = criarElemento('canvas');
  private readonly lente = criarElemento('div', { classe: 'lente' });

  constructor(private readonly container: HTMLElement) {
    container.append(this.lente);
  }

  get aberto(): boolean {
    return !this.container.hidden;
  }

  abrir(partes: Readonly<Record<ParteDoCorpo, Ponto>>, aoExaminar: (parte: ParteDoCorpo) => void): void {
    const pontos = (Object.keys(PARTES) as ParteDoCorpo[]).map(parte => criarPonto(parte, partes[parte], aoExaminar));
    this.lente.replaceChildren(this.imagem, ...pontos);
    this.container.hidden = false;
    pontos[0]?.focus();
  }

  fechar(): void {
    this.container.hidden = true;
  }

  mostrar(animal: TelaColorida): void {
    if (this.imagem.width !== animal.largura) Object.assign(this.imagem, { width: animal.largura, height: animal.altura });
    const contexto = this.imagem.getContext('2d');
    if (contexto) animal.desenharEm(contexto);
  }
}

function criarPonto(parte: ParteDoCorpo, { x, y }: Ponto, aoExaminar: (parte: ParteDoCorpo) => void): HTMLButtonElement {
  const botao = criarBotao('?', () => {
    botao.textContent = '✓';
    botao.classList.add('examinado');
    aoExaminar(parte);
  });
  botao.className = 'ponto';
  botao.setAttribute('aria-label', PARTES[parte]);
  Object.assign(botao.style, { left: `${(x / largura) * 100}%`, top: `${(y / altura) * 100}%` });
  return botao;
}
