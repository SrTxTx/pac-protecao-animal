export interface Medidas {
  readonly largura: number;
  readonly altura: number;
}

export interface LimitesDaVista {
  readonly minima: Medidas;
  readonly maxima: Medidas;
}

export function escolherEscala(area: Medidas, { minima, maxima }: LimitesDaVista): number {
  const paraCaber = Math.floor(Math.min(area.largura / minima.largura, area.altura / minima.altura));
  const cobertura = Math.max(area.largura / maxima.largura, area.altura / maxima.altura);
  const escondeOsLados = area.largura / Math.ceil(cobertura) < minima.largura;
  return Math.max(1, paraCaber, escondeOsLados ? cobertura : Math.ceil(cobertura));
}
