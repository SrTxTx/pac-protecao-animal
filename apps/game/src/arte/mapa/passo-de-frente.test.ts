import { describe, expect, it } from 'vitest';
import { PASSOS_DO_CICLO } from '../../dominio/passo-da-pessoa';
import { CorpoDaPessoaEmCena } from '../corpo-da-pessoa-em-cena';
import { lerInstante, moverBracoDeFrente, moverPernaDeFrente, QUADRO_DA_PESSOA } from './gestos-da-pessoa-no-mapa';

const LADOS = [-1, 1] as const;
const PASSO_ABERTO = 0.95;
const quadrosDoPasso = Array.from({ length: PASSOS_DO_CICLO }, (_, quadro) => lerInstante(QUADRO_DA_PESSOA.passo + quadro));

describe('pessoa andando de frente', () => {
  it('ergue um pé de cada vez', () => {
    const [chao, ...alturas] = [lerInstante(QUADRO_DA_PESSOA.parado), ...quadrosDoPasso].map(instante => LADOS.map(lado => moverPernaDeFrente(lado, instante, false).pe.y));
    alturas.forEach(([esquerdo = 0, direito = 0]) => expect(Math.max(esquerdo, direito)).toBeGreaterThan(Math.min(...(chao ?? [])) - 2.3));
    LADOS.forEach((_, indice) => expect(Math.min(...alturas.map(pes => pes[indice] ?? 0))).toBeLessThan((chao?.[indice] ?? 0) - 5));
  });

  it('leva à frente a mão do lado contrário ao do pé', () => {
    quadrosDoPasso.forEach(instante => {
      const balanco = Math.cos(instante.fase);
      if (Math.abs(balanco) < PASSO_ABERTO) return;
      const [peEsquerdo, peDireito] = LADOS.map(lado => moverPernaDeFrente(lado, instante, false).pe.y);
      const [maoEsquerda, maoDireita] = LADOS.map(lado => moverBracoDeFrente(28, lado, 0, balanco * lado, undefined).mao.y);
      expect(Math.sign((peEsquerdo ?? 0) - (peDireito ?? 0))).toBe(Math.sign((maoEsquerda ?? 0) - (maoDireita ?? 0)));
    });
  });
});

it('quem está agachado se levanta aos poucos ao sair andando', () => {
  const corpo = new CorpoDaPessoaEmCena(3, false);
  corpo.assentar('agachado');
  corpo.avancar(16, { fase: 0 });
  corpo.gesto = 'andando';
  for (let quadro = 1; quadro < 60; quadro++) {
    const { y } = corpo.pose.cabeca;
    corpo.avancar(16, { fase: quadro * 0.13 });
    expect(Math.abs(corpo.pose.cabeca.y - y)).toBeLessThan(2.6);
  }
});
