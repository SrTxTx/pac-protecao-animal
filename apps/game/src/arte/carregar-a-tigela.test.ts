import { describe, expect, it } from 'vitest';
import type { Ponto } from '../dominio/deslocamento';
import { CorpoDaPessoaEmCena, TIGELA_NO_CHAO } from './corpo-da-pessoa-em-cena';
import { TAMANHO_EM_CENA } from './pessoa-em-cena';
import type { PoseDaPessoa } from './pessoa-poses';

const QUADRO = 16;
const ANDAMENTO = { progresso: 0.5, nota: 1, acertou: false, errou: false, bem: true };
const COXA = 13.3;
const BRACO = 9.6;
const ENTREGAS = [0, 0.25, 0.5, 0.75, 1];

const medir = (de: Ponto, ate: Ponto): number => Math.hypot(ate.x - de.x, ate.y - de.y);
const medirTronco = ({ ombro, quadril }: PoseDaPessoa): number => medir(ombro, quadril);

function levarTigela(entrega: number, caminhando = false, fase = 0): PoseDaPessoa {
  const corpo = new CorpoDaPessoaEmCena(3, true);
  corpo.assentar('carregando');
  for (let quadro = 0; quadro < 120; quadro++) {
    corpo.acompanharDesafio({ gesto: 'carregando', corpo: { objeto: { tipo: 'tigela', nivel: 1, despejando: false, entrega } }, andamento: ANDAMENTO, susto: false }, QUADRO);
    corpo.avancar(QUADRO, { fase, caminhando });
  }
  return corpo.pose;
}

describe('carregar a tigela', () => {
  it.each(ENTREGAS)('não estica nem encolhe pernas e braços com a entrega em %s', entrega => {
    const pose = levarTigela(entrega);
    pose.joelhos.forEach(joelho => expect(Math.abs(medir(pose.quadril, joelho) - COXA)).toBeLessThan(0.8));
    expect(Math.abs(medir(pose.ombro, pose.cotovelo) - BRACO)).toBeLessThan(0.8);
  });

  it.each(ENTREGAS)('mantém o tronco do mesmo tamanho andando ou parado com a entrega em %s', entrega => {
    const parado = medirTronco(levarTigela(entrega));
    expect(parado).toBeGreaterThan(12.5);
    [0, 1.05, 2.1, 3.14, 4.2, 5.2].forEach(fase => expect(Math.abs(medirTronco(levarTigela(entrega, true, fase)) - parado)).toBeLessThan(1));
  });

  it('desce com a tigela até o chão, com os joelhos à frente do quadril', () => {
    const alturas = ENTREGAS.map(entrega => levarTigela(entrega).mao.y);
    expect([...alturas].sort((a, b) => a - b)).toEqual(alturas);
    const { joelhos, quadril } = levarTigela(1);
    joelhos.forEach(joelho => expect(joelho.x).toBeLessThan(quadril.x));
  });

  it('deixa a tigela dentro do desenho e à frente da pessoa', () => {
    expect(TIGELA_NO_CHAO.x).toBeGreaterThan(0);
    expect(TIGELA_NO_CHAO.x).toBeLessThan(TAMANHO_EM_CENA.largura / 2);
  });
});
