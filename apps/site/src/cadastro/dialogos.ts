import { criarElemento } from '../../../game/src/interface/elementos';
import { criarAcao } from './componentes';

export interface Dialogo {
  readonly janela: HTMLDialogElement;
  readonly fechar: () => void;
}

export function abrirDialogo(titulo: string, corpo: HTMLElement, rodape: readonly HTMLElement[], estreito = false): Dialogo {
  const janela = criarElemento('dialog', { classe: estreito ? 'estreito' : '' });
  const fechar = (): void => { janela.close(); janela.remove(); };
  const botaoDeFechar = Object.assign(criarElemento('button', { texto: '×' }), { type: 'button' });
  botaoDeFechar.setAttribute('aria-label', 'Fechar');
  botaoDeFechar.addEventListener('click', fechar);
  janela.append(
    criarElemento('header', {}, [criarElemento('h2', { texto: titulo }), botaoDeFechar]),
    criarElemento('div', { classe: 'corpo' }, [corpo]),
    criarElemento('footer', {}, rodape)
  );
  janela.addEventListener('cancel', evento => { evento.preventDefault(); fechar(); });
  janela.addEventListener('click', ({ target }) => { if (target === janela) fechar(); });
  document.body.append(janela);
  janela.showModal();
  return { janela, fechar };
}

export interface Confirmacao {
  readonly pergunta: string;
  readonly detalhe: string;
  readonly verbo: string;
}

export function confirmar({ pergunta, detalhe, verbo }: Confirmacao): Promise<boolean> {
  return new Promise(resolver => {
    const cancelar = criarAcao('Cancelar', { variante: 'contorno' });
    const seguir = criarAcao(verbo, { variante: 'solido-perigo' });
    const { fechar } = abrirDialogo(pergunta, criarElemento('p', { texto: detalhe }), [cancelar, seguir], true);
    cancelar.addEventListener('click', () => { fechar(); resolver(false); });
    seguir.addEventListener('click', () => { fechar(); resolver(true); });
    seguir.focus();
  });
}
