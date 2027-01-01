import { criarBotao, criarElemento } from '../../game/src/interface/elementos';

export interface FotosParaAmpliar {
  readonly enderecos: readonly string[];
  readonly inicial: number;
  readonly descricao: string;
}

export function ampliarFotos({ enderecos, inicial, descricao }: FotosParaAmpliar): void {
  const foto = Object.assign(criarElemento('img'), { alt: descricao });
  const contador = criarElemento('p', { classe: 'contador' });
  contador.setAttribute('aria-live', 'polite');
  let atual = inicial;
  const andar = (passo: number): void => {
    atual = (atual + passo + enderecos.length) % enderecos.length;
    foto.src = enderecos[atual] ?? '';
    contador.textContent = `${atual + 1} de ${enderecos.length}`;
  };
  andar(0);
  const passagem = enderecos.length > 1 ? [criarSeta('‹', 'Foto anterior', () => andar(-1)), criarSeta('›', 'Próxima foto', () => andar(1)), contador] : [];
  abrirTelaCheia(descricao, [foto, ...passagem], andar);
}

function abrirTelaCheia(descricao: string, conteudo: readonly HTMLElement[], andar: (passo: number) => void): void {
  const janela = criarElemento('dialog', { classe: 'tela-cheia' });
  const fechar = (): void => janela.close();
  janela.setAttribute('aria-label', descricao);
  janela.append(...conteudo, Object.assign(criarBotao('Fechar', fechar), { className: 'fechar' }));
  janela.addEventListener('click', ({ target }) => { if (!(target instanceof HTMLButtonElement)) fechar(); });
  janela.addEventListener('keydown', ({ key }) => {
    if (key === 'ArrowLeft') andar(-1);
    if (key === 'ArrowRight') andar(1);
  });
  janela.addEventListener('close', () => { window.removeEventListener('hashchange', fechar); janela.remove(); });
  window.addEventListener('hashchange', fechar);
  document.body.append(janela);
  janela.showModal();
}

function criarSeta(simbolo: string, rotulo: string, aoClicar: () => void): HTMLButtonElement {
  const seta = Object.assign(criarBotao(simbolo, aoClicar), { className: 'seta' });
  seta.setAttribute('aria-label', rotulo);
  return seta;
}
