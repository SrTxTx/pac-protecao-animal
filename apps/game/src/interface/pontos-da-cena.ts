import type { PontoDaCena } from '../conteudo/esquemas';
import type { Ponto } from '../dominio/deslocamento';
import { criarBotao } from './elementos';

interface PontoNaTela {
  readonly botao: HTMLButtonElement;
  readonly posicao: Ponto;
}

export class PontosDaCena {
  private pontos: ReadonlyMap<string, PontoNaTela> = new Map();

  constructor(private readonly container: HTMLElement) {}

  abrir(pontos: readonly PontoDaCena[]): void {
    this.pontos = new Map(pontos.map(ponto => [ponto.id, { botao: criarPonto(ponto), posicao: ponto }]));
    this.container.replaceChildren(...[...this.pontos.values()].map(({ botao }) => botao));
    this.container.hidden = false;
    this.container.inert = true;
  }

  escolher(): Promise<string> {
    this.container.inert = false;
    [...this.pontos.values()].find(({ botao }) => !botao.disabled)?.botao.focus({ preventScroll: true });
    return new Promise(resolver => {
      this.pontos.forEach(({ botao }, id) => {
        botao.onclick = () => {
          this.container.inert = true;
          botao.classList.add('em-foco');
          resolver(id);
        };
      });
    });
  }

  concluir(id: string, resposta: PontoDaCena['respostaCerta']): void {
    const botao = this.pontos.get(id)?.botao;
    if (!botao) return;
    botao.disabled = true;
    botao.textContent = resposta === 'sinal' ? '!' : '✓';
    botao.classList.add(resposta);
  }

  tirarFoco(id: string): void {
    this.pontos.get(id)?.botao.classList.remove('em-foco');
  }

  acompanhar(origem: Ponto): void {
    this.pontos.forEach(({ botao, posicao }) => {
      botao.style.left = `calc(${(posicao.x - origem.x).toFixed(1)}px * var(--ponto, 2))`;
      botao.style.top = `calc(${(posicao.y - origem.y).toFixed(1)}px * var(--ponto, 2))`;
    });
  }

  fechar(): void {
    this.container.hidden = true;
    this.container.replaceChildren();
    this.pontos = new Map();
  }
}

function criarPonto({ rotulo }: PontoDaCena): HTMLButtonElement {
  const botao = criarBotao('?', () => undefined);
  botao.className = 'ponto';
  botao.setAttribute('aria-label', rotulo);
  return botao;
}
