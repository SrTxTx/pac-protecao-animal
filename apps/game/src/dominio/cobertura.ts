import type { Ponto, Retangulo } from './deslocamento';

export interface ObjetoAlto {
  readonly chao: number;
  readonly silhueta: readonly Retangulo[];
}

export const OPACIDADE_AO_REVELAR = 0.4;
const CORPO_EM_PE = { largura: 18, altura: 44 };
const PARTE_ESCONDIDA = { paraRevelar: 0.4, paraContinuar: 0.2 };
const TRANSICAO_MS = 180;

export function medirCorpoEmPe({ x, y }: Ponto): Retangulo {
  return { x: x - CORPO_EM_PE.largura / 2, y: y - CORPO_EM_PE.altura, ...CORPO_EM_PE };
}

export function escondeOCorpo({ chao, silhueta }: ObjetoAlto, corpo: Retangulo, jaEscondia: boolean): boolean {
  if (chao <= corpo.y + corpo.altura) return false;
  const areaEscondida = silhueta.reduce((soma, parte) => soma + medirSobreposicao(parte, corpo), 0);
  const minimo = jaEscondia ? PARTE_ESCONDIDA.paraContinuar : PARTE_ESCONDIDA.paraRevelar;
  return areaEscondida / (corpo.largura * corpo.altura) >= minimo;
}

export function aproximarOpacidade(atual: number, desejada: number, intervalo: number): number {
  const passo = ((1 - OPACIDADE_AO_REVELAR) * intervalo) / TRANSICAO_MS;
  return atual < desejada ? Math.min(desejada, atual + passo) : Math.max(desejada, atual - passo);
}

function medirSobreposicao(a: Retangulo, b: Retangulo): number {
  const largura = Math.min(a.x + a.largura, b.x + b.largura) - Math.max(a.x, b.x);
  const altura = Math.min(a.y + a.altura, b.y + b.altura) - Math.max(a.y, b.y);
  return Math.max(0, largura) * Math.max(0, altura);
}
