import type { ParteDoCorpo, Sentimento, Sinal } from '../conteudo/esquemas';
import { PARTES, SENTIMENTOS, TEXTOS } from '../textos';
import { criarBotao, criarElemento } from './elementos';

const PISTAS_NECESSARIAS = 2;

interface EventosDaObservacao {
  aoResponder(sentimento: Sentimento): boolean;
  aoVoltar(): void;
}

export class PainelDeObservacao {
  readonly elemento: HTMLElement;
  private readonly examinadas = new Set<ParteDoCorpo>();
  private readonly orientacao = criarElemento('p', { classe: 'mensagem', texto: TEXTOS.examine });
  private readonly pistas = criarElemento('ul', { classe: 'pistas' });
  private readonly respostas: HTMLElement;

  constructor(private readonly sinal: Sinal, eventos: EventosDaObservacao) {
    const sentimentos = Object.keys(SENTIMENTOS) as Sentimento[];
    this.respostas = criarElemento('div', { classe: 'respostas' }, sentimentos.map(sentimento => this.criarResposta(sentimento, eventos)));
    this.respostas.hidden = true;
    const voltar = criarBotao(TEXTOS.voltar, eventos.aoVoltar);
    voltar.className = 'voltar';
    voltar.dataset.cancelar = '';
    this.elemento = criarElemento('div', { classe: 'caso' }, [this.pistas, this.orientacao, this.respostas, voltar]);
  }

  revelar(parte: ParteDoCorpo): void {
    if (this.examinadas.has(parte)) return;
    this.examinadas.add(parte);
    this.pistas.append(criarElemento('li', {}, [criarElemento('strong', { texto: `${PARTES[parte]}: ` }), this.sinal.pistas[parte]].map(paraNo)));
    if (this.examinadas.size < PISTAS_NECESSARIAS || !this.respostas.hidden) return;
    this.respostas.hidden = false;
    this.orientacao.textContent = TEXTOS.oQueSente;
  }

  private criarResposta(sentimento: Sentimento, { aoResponder }: EventosDaObservacao): HTMLButtonElement {
    const botao = criarBotao(SENTIMENTOS[sentimento], () => {
      if (aoResponder(sentimento)) return;
      botao.disabled = true;
      this.orientacao.textContent = TEXTOS.olheDeNovo;
    });
    return botao;
  }
}

const paraNo = (conteudo: Node | string): Node => (typeof conteudo === 'string' ? document.createTextNode(conteudo) : conteudo);
