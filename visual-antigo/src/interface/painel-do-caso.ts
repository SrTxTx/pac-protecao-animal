import type { ZonaDeDistancia } from '../dominio/distancia';
import type { EstadoDoCaso } from '../dominio/cuidado-a-distancia';
import { descreverMedo, DISTANCIAS, TEXTOS } from '../textos';
import { criarBotao, criarElemento } from './elementos';

export interface BotaoDoCaso {
  readonly id: string;
  readonly rotulo: string;
  readonly tecla: string;
  acionar(): void;
}

interface Barra {
  readonly elemento: HTMLElement;
  atualizar(valor: number, nivel?: string): void;
}

export class PainelDoCaso {
  readonly elemento: HTMLElement;
  private readonly medo = criarBarra(TEXTOS.medo, '!', 'medo');
  private readonly confianca = criarBarra(TEXTOS.confianca, '♥', 'confianca');
  private readonly distancia = criarElemento('span', { classe: 'distancia' });
  private readonly mensagem = criarElemento('p', { classe: 'mensagem' });
  private readonly botoes: ReadonlyMap<string, HTMLButtonElement>;

  constructor(acoes: readonly BotaoDoCaso[], botoesDeAndar: readonly [HTMLButtonElement, HTMLButtonElement]) {
    const [aproximar, recuar] = botoesDeAndar;
    this.botoes = new Map(acoes.map(acao => [acao.id, criarBotaoComTecla(acao)]));
    this.elemento = criarElemento('div', { classe: 'caso' }, [
      criarElemento('div', { classe: 'barras' }, [this.medo.elemento, this.confianca.elemento]),
      this.mensagem,
      criarElemento('div', { classe: 'andar' }, [aproximar, this.distancia, recuar]),
      criarElemento('div', { classe: 'acoes' }, [...this.botoes.values()])
    ]);
  }

  atualizar({ medo, confianca }: EstadoDoCaso, mensagem: string): void {
    this.medo.atualizar(medo, descreverMedo(medo));
    this.confianca.atualizar(confianca);
    this.mensagem.textContent = mensagem;
  }

  mostrarDistancia(zona: ZonaDeDistancia): void {
    this.distancia.textContent = DISTANCIAS[zona];
    this.distancia.dataset.zona = zona;
  }

  renomear(id: string, rotulo: string): void {
    const texto = this.botoes.get(id)?.firstChild;
    if (texto) texto.textContent = rotulo;
  }

  habilitar(id: string, habilitado: boolean): void {
    const botao = this.botoes.get(id);
    if (botao) botao.disabled = !habilitado;
  }

  destacar(id: string | undefined): void {
    this.botoes.forEach((botao, botaoId) => botao.classList.toggle('destaque', botaoId === id));
  }

  bloquear(bloqueado: boolean): void {
    this.elemento.inert = bloqueado;
  }
}

function criarBotaoComTecla({ rotulo, tecla, acionar }: BotaoDoCaso): HTMLButtonElement {
  const botao = criarBotao(rotulo, acionar);
  botao.tabIndex = -1;
  botao.append(criarElemento('kbd', { texto: tecla }));
  botao.addEventListener('mousedown', evento => evento.preventDefault());
  return botao;
}

function criarBarra(rotulo: string, icone: string, classe: string): Barra {
  const valorVisivel = criarElemento('span');
  const preenchimento = criarElemento('div', { classe });
  const trilho = criarElemento('div', { classe: 'trilho' }, [preenchimento]);
  trilho.setAttribute('role', 'progressbar');
  trilho.setAttribute('aria-label', rotulo);
  const legenda = criarElemento('div', { classe: 'legenda' }, [criarElemento('span', { texto: `${icone} ${rotulo}` }), valorVisivel]);
  return {
    elemento: criarElemento('div', {}, [legenda, trilho]),
    atualizar(valor, nivel = '') {
      valorVisivel.textContent = `${nivel} ${valor}`.trim();
      preenchimento.style.width = `${valor}%`;
      trilho.setAttribute('aria-valuenow', String(valor));
    }
  };
}
