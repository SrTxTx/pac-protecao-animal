import type { Ponto } from '../dominio/deslocamento';
import { lerCor } from './tela-colorida';
import type { Cor, TelaColorida } from './tela-colorida';

type Faixa = readonly [x: number, y: number, largura: number, altura: number, cor: Cor];

export interface TigelaDesenhada extends Ponto {
  readonly nivel: number;
}

export interface JarraDesenhada extends Ponto {
  readonly inclinacao: number;
  readonly fimDoJato: number | undefined;
  readonly tempo: number;
}

const AGUA = lerCor('#9fe0f5');
const BRILHO = lerCor('#ffffff');
const FUNDO_DA_TIGELA = lerCor('#5a2a1e');
const BARRO: readonly Faixa[] = [[0, 0, 32, 3, lerCor('#7a3a26')], [2, 3, 28, 7, lerCor('#c2683d')], [2, 3, 28, 2, lerCor('#f0a060')], [4, 10, 24, 2, lerCor('#6a3222')]];
export const TAMANHO_DA_TIGELA = { largura: 32, altura: 12 };

const JARRA = { largura: 13, altura: 19, bico: 4, traco: lerCor('#23303f'), corpo: lerCor('#4f93bd'), luz: lerCor('#8cc7e2'), tampa: lerCor('#f1e3c6') };
const JATO = { largura: 2, brilhoACada: 7 };

export function desenharTigela(tela: TelaColorida, { x, y, nivel }: TigelaDesenhada): void {
  const pintar = ([dx, dy, largura, altura, cor]: Faixa): void => tela.retangulo({ x: Math.round(x) + dx, y: Math.round(y) + dy, largura, altura }, cor);
  BARRO.forEach(pintar);
  pintar([3, 0, 26, 3, FUNDO_DA_TIGELA]);
  const largura = Math.round(26 * Math.min(1, nivel * 1.4));
  if (largura < 4) return;
  pintar([16 - Math.floor(largura / 2), 0, largura, 3, AGUA]);
  pintar([17 - Math.floor(largura / 2), 1, Math.ceil(largura * 0.45), 1, BRILHO]);
}

export function desenharJarra(tela: TelaColorida, jarra: JarraDesenhada): void {
  const [cosseno, seno] = [Math.cos(jarra.inclinacao), Math.sin(jarra.inclinacao)];
  const alcance = JARRA.altura;
  if (jarra.fimDoJato !== undefined) desenharJato(tela, jarra, localizarBico(jarra), jarra.fimDoJato);
  for (let dy = -alcance; dy <= alcance; dy++)
    for (let dx = -alcance; dx <= alcance; dx++) {
      const cor = colorirJarra(dx * cosseno + dy * seno, dy * cosseno - dx * seno);
      if (cor) tela.pintar(jarra.x + dx, jarra.y + dy, cor);
    }
}

function colorirJarra(x: number, y: number): Cor | undefined {
  const [meiaLargura, meiaAltura] = [JARRA.largura / 2, JARRA.altura / 2];
  if (y < -meiaAltura - JARRA.bico || y > meiaAltura || Math.abs(x) > (y < -meiaAltura ? 3 : meiaLargura)) return undefined;
  if (y < -meiaAltura) return JARRA.tampa;
  if (Math.abs(x) > meiaLargura - 1 || y > meiaAltura - 1 || y < 1 - meiaAltura) return JARRA.traco;
  return x < 1.5 - meiaLargura / 3 && x > -meiaLargura + 1.5 ? JARRA.luz : JARRA.corpo;
}

function localizarBico({ x, y, inclinacao }: JarraDesenhada): Ponto {
  const distancia = JARRA.altura / 2 + JARRA.bico;
  return { x: x + Math.sin(inclinacao) * distancia, y: y - Math.cos(inclinacao) * distancia };
}

function desenharJato(tela: TelaColorida, { tempo }: JarraDesenhada, bico: Ponto, fim: number): void {
  for (let y = Math.round(bico.y); y < fim; y++) {
    const brilha = (y - Math.floor(tempo / 18)) % JATO.brilhoACada === 0;
    tela.retangulo({ x: Math.round(bico.x - Math.min(2, (y - bico.y) * 0.12)), y, largura: JATO.largura, altura: 1 }, brilha ? BRILHO : AGUA);
  }
}
