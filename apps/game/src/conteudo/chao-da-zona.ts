import type { TipoDeChao, Zona } from './esquema-da-zona';

export type LerQuadra = (coluna: number, linha: number) => TipoDeChao;

export function mapearChao({ chao, colunas, linhas }: Zona): LerQuadra {
  const tipos: TipoDeChao[] = new Array<TipoDeChao>(colunas * linhas).fill('grama');
  chao.forEach(({ tipo, x, y, colunas: largura, linhas: altura }) => {
    for (let linha = y; linha < y + altura; linha++) tipos.fill(tipo, linha * colunas + x, linha * colunas + x + largura);
  });
  const prender = (valor: number, limite: number): number => Math.max(0, Math.min(limite - 1, Math.floor(valor)));
  return (coluna, linha) => tipos[prender(linha, linhas) * colunas + prender(coluna, colunas)] ?? 'grama';
}
