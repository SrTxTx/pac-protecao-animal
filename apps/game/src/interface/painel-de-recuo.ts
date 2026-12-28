import type { RecuoSeguro } from '../dominio/recuo-seguro';
import { ORIENTACOES_DO_RECUO, TEXTOS } from '../textos';
import { criarBarra } from './barra';
import { criarElemento } from './elementos';

export class PainelDeRecuo {
  readonly elemento: HTMLElement;
  private readonly alerta = criarBarra(TEXTOS.alerta, 'medo');
  private readonly afastamento = criarBarra(TEXTOS.afastamento, 'confianca');
  private readonly orientacao = criarElemento('span', { classe: 'distancia' });

  constructor([aproximar, recuar]: readonly [HTMLButtonElement, HTMLButtonElement]) {
    this.elemento = criarElemento('div', { classe: 'caso recuo' }, [
      criarElemento('div', { classe: 'barras' }, [this.alerta.elemento, this.afastamento.elemento]),
      criarElemento('p', { classe: 'mensagem', texto: TEXTOS.comoRecuar }),
      criarElemento('div', { classe: 'andar' }, [aproximar, this.orientacao, recuar])
    ]);
  }

  atualizar({ alerta, afastamento, atencao }: RecuoSeguro): void {
    this.alerta.atualizar(Math.round(alerta));
    this.afastamento.atualizar(Math.round(afastamento));
    this.orientacao.textContent = ORIENTACOES_DO_RECUO[atencao];
    this.orientacao.dataset.zona = atencao === 'distraido' ? 'boa' : 'perto';
  }
}
