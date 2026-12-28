import type { Gesto } from '../conteudo/esquemas';
import type { Ponto } from '../dominio/deslocamento';
import type { CoresDaPessoa } from './pessoas';
import { capsula, circulo, TelaIndexada } from './tela-indexada';
import type { TonsDaForma } from './tela-indexada';

interface PoseDaPessoa {
  readonly cabeca: Ponto;
  readonly ombro: Ponto;
  readonly quadril: Ponto;
  readonly joelhos: readonly [Ponto, Ponto];
  readonly pes: readonly [Ponto, Ponto];
  readonly mao: Ponto;
}

const ESCALA = 1.85;
const DESENHO = { largura: 56, altura: 72 };
export const TAMANHO_EM_CENA = { largura: Math.ceil(DESENHO.largura * ESCALA), altura: Math.ceil(DESENHO.altura * ESCALA) };
export const PASSOS_DA_CAMINHADA = 4;

const TOM = { TRACO: 1, EMENDA: 2, CALCA: 3, CAMISA: 4, CAMISA_SOMBRA: 5, PELE: 6, CABELO: 7, COLETE: 8, BOTA: 9 };
const TRACO = '#2b1d1a';
const COLETE = '#f7e3a1';
const BOTA = '#4a3323';
const ABERTURA_DO_PASSO = [0, 5, 0, -5];

const p = (x: number, y: number): Ponto => ({ x, y });
const liso = (tom: number): TonsDaForma => ({ sombra: tom, base: tom, luz: tom });

const EM_PE: PoseDaPessoa = {
  cabeca: p(31, 11), ombro: p(32, 24), quadril: p(32, 38),
  joelhos: [p(33, 52), p(31, 52)], pes: [p(34, 67), p(30, 67)], mao: p(29, 38)
};

const POSES: Readonly<Record<Exclude<Gesto, 'andando'>, PoseDaPessoa>> = {
  parado: EM_PE,
  falando: { ...EM_PE, mao: p(18, 31) },
  gritando: { ...EM_PE, cabeca: p(30, 11), mao: p(21, 15) },
  abaixando: {
    cabeca: p(29, 21), ombro: p(31, 33), quadril: p(34, 46),
    joelhos: [p(29, 56), p(26, 54)], pes: [p(36, 67), p(26, 67)], mao: p(24, 46)
  },
  agachado: {
    cabeca: p(28, 31), ombro: p(31, 43), quadril: p(35, 55),
    joelhos: [p(27, 61), p(23, 54)], pes: [p(37, 67), p(23, 67)], mao: p(20, 53)
  },
  oferecendo: {
    cabeca: p(21, 29), ombro: p(26, 38), quadril: p(35, 46),
    joelhos: [p(33, 56), p(28, 56)], pes: [p(38, 67), p(30, 67)], mao: p(13, 60)
  },
  alcancando: {
    cabeca: p(21, 17), ombro: p(26, 28), quadril: p(33, 40),
    joelhos: [p(39, 53), p(25, 52)], pes: [p(45, 67), p(23, 67)], mao: p(7, 36)
  }
};

export function desenharPessoaEmCena(contexto: CanvasRenderingContext2D, origemX: number, gesto: Gesto, passo: number, cores: CoresDaPessoa): void {
  const tela = new TelaIndexada(DESENHO.largura, DESENHO.altura, ESCALA);
  const pose = gesto === 'andando' ? criarPasso(ABERTURA_DO_PASSO[passo] ?? 0) : POSES[gesto];
  pintarPernas(tela, pose);
  pintarTronco(tela, pose);
  pintarCabeca(tela, pose.cabeca);
  pintarBraco(tela, pose);
  tela.desenharEm(contexto, ['', TRACO, TRACO, cores.calca, cores.camisa, cores.camisaSombra, cores.pele, cores.cabelo, COLETE, BOTA], origemX);
}

function criarPasso(abertura: number): PoseDaPessoa {
  return {
    ...EM_PE,
    joelhos: [p(33 + abertura / 2, 52), p(31 - abertura / 2, 52)],
    pes: [p(34 + abertura, 67), p(30 - abertura, 67)],
    mao: p(29 - abertura, 38)
  };
}

function pintarPernas(tela: TelaIndexada, { quadril, joelhos, pes }: PoseDaPessoa): void {
  pes.forEach((pe, lado) => {
    const joelho = joelhos[lado] ?? quadril;
    tela.pintar([capsula(p(pe.x, pe.y), 2.4, p(pe.x - 4, pe.y + 1), 2)], liso(TOM.BOTA));
    tela.pintar([capsula(quadril, 4.2, joelho, 3.6), capsula(joelho, 3.6, p(pe.x, pe.y - 3), 2.8)], liso(TOM.CALCA), () => true);
  });
}

function pintarTronco(tela: TelaIndexada, { ombro, quadril }: PoseDaPessoa): void {
  const tronco = tela.pintar([capsula(ombro, 7, quadril, 6)], { sombra: TOM.CAMISA_SOMBRA, base: TOM.CAMISA, luz: TOM.CAMISA });
  const meio = p((ombro.x + quadril.x) / 2, (ombro.y + quadril.y) / 2);
  tela.manchar(tronco, [capsula(p(meio.x - 9, meio.y), 1.2, p(meio.x + 9, meio.y), 1.2)], TOM.COLETE);
}

function pintarBraco(tela: TelaIndexada, { ombro, mao }: PoseDaPessoa): void {
  tela.pintar([capsula(ombro, 3, mao, 2.3)], liso(TOM.CAMISA_SOMBRA), () => true);
  tela.pintar([circulo(mao, 2.3)], liso(TOM.PELE), () => true);
}

function pintarCabeca(tela: TelaIndexada, { x, y }: Ponto): void {
  const cabeca = tela.pintar([circulo(p(x, y), 7)], liso(TOM.PELE), () => true);
  tela.manchar(cabeca, [capsula(p(x - 3, y - 6), 4, p(x + 5, y - 2), 4.5), circulo(p(x + 6, y + 3), 3)], TOM.CABELO);
  tela.manchar(cabeca, [circulo(p(x + 1, y + 1), 1.4)], TOM.PELE);
  tela.bloco(x - 5, y, 1, 2, TOM.TRACO);
  tela.bloco(x - 6, y + 4, 2, 0.5, TOM.EMENDA);
}
