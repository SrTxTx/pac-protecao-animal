import { criarElemento } from '../../../game/src/interface/elementos';
import { criarAcao, criarCampo, criarSelecao } from './componentes';
import type { MotivoDaRetirada } from './esquema';

export interface OpcoesDoDialogo {
  readonly estreito?: boolean;
  readonly podeFechar?: () => boolean | Promise<boolean>;
}

export interface Dialogo {
  readonly janela: HTMLDialogElement;
  readonly fechar: () => void;
  readonly tentarFechar: () => Promise<void>;
}

export function abrirDialogo(titulo: string, corpo: HTMLElement, rodape: readonly HTMLElement[], { estreito = false, podeFechar = () => true }: OpcoesDoDialogo = {}): Dialogo {
  const janela = criarElemento('dialog', { classe: estreito ? 'estreito' : '' });
  const fechar = (): void => { janela.close(); janela.remove(); };
  const tentarFechar = async (): Promise<void> => { if (await podeFechar()) fechar(); };
  const botaoDeFechar = Object.assign(criarElemento('button', { texto: '×' }), { type: 'button' });
  botaoDeFechar.setAttribute('aria-label', 'Fechar');
  botaoDeFechar.addEventListener('click', () => void tentarFechar());
  janela.append(
    criarElemento('header', {}, [criarElemento('h2', { texto: titulo }), botaoDeFechar]),
    criarElemento('div', { classe: 'corpo' }, [corpo]),
    criarElemento('footer', {}, rodape)
  );
  janela.addEventListener('cancel', evento => { evento.preventDefault(); void tentarFechar(); });
  janela.addEventListener('click', ({ target }) => { if (target === janela) void tentarFechar(); });
  document.body.append(janela);
  janela.showModal();
  return { janela, fechar, tentarFechar };
}

export interface Confirmacao {
  readonly pergunta: string;
  readonly corpo: HTMLElement;
  readonly verbo: string;
  readonly recuo?: string;
}

export function confirmar({ pergunta, corpo, verbo, recuo = 'Cancelar' }: Confirmacao): Promise<boolean> {
  return new Promise(resolver => {
    const cancelar = criarAcao(recuo, { variante: 'contorno' });
    const seguir = criarAcao(verbo, { variante: 'solido-perigo' });
    const { janela, fechar } = abrirDialogo(pergunta, corpo, [cancelar, seguir], { estreito: true });
    janela.addEventListener('close', () => resolver(false));
    cancelar.addEventListener('click', () => { fechar(); resolver(false); });
    seguir.addEventListener('click', () => { fechar(); resolver(true); });
    seguir.focus();
  });
}

export function perguntarRetirada(nome: string): Promise<MotivoDaRetirada | undefined> {
  return new Promise(resolver => {
    const motivo = criarSelecao('motivo', ['Foi adotado', 'Outro motivo']);
    const corpo = criarElemento('div', { classe: 'grade' }, [
      criarElemento('p', { classe: 'largo', texto: `${nome} some da lista pública em cerca de dois minutos. Dá para devolver depois, nesta mesma tela.` }),
      criarCampo('Por quê?', motivo, true)
    ]);
    const cancelar = criarAcao('Cancelar', { variante: 'contorno' });
    const seguir = criarAcao('Retirar', { variante: 'solido-perigo' });
    const { fechar } = abrirDialogo(`Retirar ${nome} do site?`, corpo, [cancelar, seguir], { estreito: true });
    cancelar.addEventListener('click', () => { fechar(); resolver(undefined); });
    seguir.addEventListener('click', () => { fechar(); resolver(motivo.value === 'Foi adotado' ? 'adotado' : 'outro'); });
    motivo.focus();
  });
}
