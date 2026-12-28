export const RESOLUCAO = { largura: 320, altura: 180 };

export function manterEscalaInteira(canvas: HTMLCanvasElement, area: HTMLElement): void {
  const ajustar = (): void => {
    const densidade = window.devicePixelRatio || 1;
    const encaixe = Math.min((area.clientWidth * densidade) / RESOLUCAO.largura, (area.clientHeight * densidade) / RESOLUCAO.altura);
    const escala = Math.max(1, Math.floor(encaixe)) / densidade;
    canvas.style.width = `${RESOLUCAO.largura * escala}px`;
    canvas.style.height = `${RESOLUCAO.altura * escala}px`;
  };
  new ResizeObserver(ajustar).observe(area);
  ajustar();
}
