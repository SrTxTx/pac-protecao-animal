import type { SomDoJogo } from './som-do-jogo';

const GESTOS = ['pointerdown', 'touchend', 'keydown', 'click'] as const;
const SEM_SOM_DE_BOTAO = '.segurar, .toque button, .fileira-de-setas button';

export function ligarSomDaPagina(som: SomDoJogo): void {
  GESTOS.forEach(gesto => window.addEventListener(gesto, () => som.liberar(), { capture: true }));
  document.addEventListener('visibilitychange', () => som.mostrarPagina(!document.hidden));
  document.addEventListener('click', ({ target }) => {
    const botao = target instanceof Element ? target.closest('button') : null;
    if (botao && !botao.matches(SEM_SOM_DE_BOTAO)) som.tocar('botao');
  }, { capture: true });
}
