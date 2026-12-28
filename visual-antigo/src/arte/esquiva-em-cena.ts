import type { Ponto } from '../dominio/deslocamento';
import { ARENA } from '../dominio/esquiva';
import type { DesafioDeEsquiva, Susto, TipoDeSusto } from '../dominio/esquiva';
import type { Pincel } from './pincel';

const COR = { traco: '#2b1d1a', moldura: '#fbf3dd', fundo: '#1f3a34', apagado: '#2f5d50', verde: '#7fd18f', coracao: '#f7c65b', coracaoClaro: '#fff0b8' };
const CAIXA = { x: 34, y: 5 };
const BORDA = 5;
const ORIGEM: Ponto = { x: CAIXA.x + BORDA, y: CAIXA.y + BORDA };
const PISCADA_MS = 90;

const CORACAO = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
const SUSTOS: Readonly<Record<TipoDeSusto, { cor: string; desenho: readonly string[] }>> = {
  trovao: { cor: '#ffe27a', desenho: ['...###..', '..###...', '.###....', '.#####..', '...###..', '..##....', '.##.....', '.#......'] },
  latido: { cor: '#f0a878', desenho: ['###.....', '..###...', '....##..', '....###.', '....###.', '....##..', '..###...', '###.....'] },
  buzina: { cor: '#f08a7a', desenho: ['......##', '....####', '########', '########', '########', '########', '....####', '......##'] }
};

export function desenharEsquiva(pincel: Pincel, desafio: DesafioDeEsquiva, tempo: number): void {
  const { retangulo } = pincel;
  retangulo(CAIXA.x, CAIXA.y, ARENA.largura + BORDA * 2, ARENA.altura + BORDA * 2 + 5, COR.traco);
  retangulo(CAIXA.x + 2, CAIXA.y + 2, ARENA.largura + 6, ARENA.altura + 11, COR.moldura);
  retangulo(ORIGEM.x - 1, ORIGEM.y - 1, ARENA.largura + 2, ARENA.altura + 2, COR.traco);
  retangulo(ORIGEM.x, ORIGEM.y, ARENA.largura, ARENA.altura, COR.fundo);
  retangulo(ORIGEM.x, ORIGEM.y + ARENA.altura + 2, ARENA.largura, 4, COR.apagado);
  retangulo(ORIGEM.x, ORIGEM.y + ARENA.altura + 2, ARENA.largura * desafio.progresso, 4, COR.verde);
  desafio.sustos.forEach(susto => desenharSusto(pincel, susto));
  const escondido = desafio.protegido && Math.floor(tempo / PISCADA_MS) % 2 === 0;
  if (!escondido) desenharCoracao(pincel, desafio.coracao);
}

function desenharSusto(pincel: Pincel, { tipo, x, y, velocidade }: Susto): void {
  const { cor, desenho } = SUSTOS[tipo];
  const virado = tipo === 'buzina' && velocidade.x < 0;
  carimbar(pincel, virado ? desenho.map(linha => [...linha].reverse().join('')) : desenho, { x: x - 4, y: y - 4 }, cor);
}

function desenharCoracao(pincel: Pincel, { x, y }: Ponto): void {
  carimbar(pincel, CORACAO, { x: x - 3, y: y - 3 }, COR.coracao);
  pincel.retangulo(ORIGEM.x + Math.round(x) - 2, ORIGEM.y + Math.round(y) - 2, 1, 1, COR.coracaoClaro);
}

function carimbar({ retangulo }: Pincel, desenho: readonly string[], canto: Ponto, cor: string): void {
  desenho.forEach((linha, dy) =>
    [...linha].forEach((ponto, dx) => {
      const x = Math.round(canto.x) + dx;
      const y = Math.round(canto.y) + dy;
      const visivel = ponto === '#' && x >= 0 && y >= 0 && x < ARENA.largura && y < ARENA.altura;
      if (visivel) retangulo(ORIGEM.x + x, ORIGEM.y + y, 1, 1, cor);
    })
  );
}
