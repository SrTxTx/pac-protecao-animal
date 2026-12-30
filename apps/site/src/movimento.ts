const REVELAVEIS = '.cabecalho, .garantias li, #filtros, #galeria > li, #explicacoes > div, .adotar li, .perigo dl > div, .ajudar li, .jogo img, .nota';
const ATRASO_ENTRE_IRMAOS = 40;
const ATRASO_MAXIMO = 240;

export function revelarAoRolar(): void {
  document.documentElement.classList.add('com-movimento');
  const observador = new IntersectionObserver(entradas => {
    entradas.filter(({ isIntersecting }) => isIntersecting).forEach(({ target }) => { target.classList.add('visivel'); observador.unobserve(target); });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll<HTMLElement>(REVELAVEIS).forEach(elemento => {
    elemento.dataset.revelar = '';
    elemento.style.setProperty('--atraso', `${Math.min(posicaoEntreIrmaos(elemento) * ATRASO_ENTRE_IRMAOS, ATRASO_MAXIMO)}ms`);
    observador.observe(elemento);
  });
}

const posicaoEntreIrmaos = (elemento: HTMLElement): number => Array.from(elemento.parentElement?.children ?? []).indexOf(elemento);

export function marcarQuandoCarregar(foto: HTMLImageElement): HTMLImageElement {
  const marcar = (): void => foto.classList.add('carregada');
  if (foto.complete && foto.naturalWidth > 0) marcar();
  else foto.addEventListener('load', marcar, { once: true });
  foto.addEventListener('error', marcar, { once: true });
  return foto;
}

export function pulsar(elemento: HTMLElement): void {
  elemento.classList.remove('pulsar');
  void elemento.offsetWidth;
  elemento.classList.add('pulsar');
}
