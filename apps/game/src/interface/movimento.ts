export const pedeMenosMovimento = (): boolean =>
  document.documentElement.dataset.movimento === 'reduzido' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
