import { describe, expect, it } from 'vitest';
import { PASSOS_DO_CICLO, PIXELS_DO_CICLO } from '../../dominio/passo-da-pessoa';
import { CorpoDaPessoaEmCena } from '../corpo-da-pessoa-em-cena';
import { lerInstante, moverBracoDeFrente, moverPernaDeFrente, posarDePerfil, QUADRO_DA_PESSOA, quadroDaCorrida } from './gestos-da-pessoa-no-mapa';
import { TAMANHO_NO_MAPA } from './pessoa-no-mapa';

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
      const [maoEsquerda, maoDireita] = LADOS.map(lado => moverBracoDeFrente(28, lado, 0, balanco * lado, {}).mao.y);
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

describe('pé no chão, de perfil', () => {
  const medirDeslize = (inicio: number, marcha: keyof typeof PIXELS_DO_CICLO): number => {
    const pes = Array.from({ length: PASSOS_DO_CICLO }, (_, quadro) => posarDePerfil(lerInstante(inicio + quadro)).pes[1]);
    const apoiado = [pes[1], pes[2]] as const;
    const recuo = ((apoiado[1]?.x ?? 0) - (apoiado[0]?.x ?? 0)) * (TAMANHO_NO_MAPA.altura / 72);
    return recuo / (PIXELS_DO_CICLO[marcha] / PASSOS_DO_CICLO);
  };

  it.each([['andando', QUADRO_DA_PESSOA.passo], ['correndo', quadroDaCorrida(0)]] as const)('recua o mesmo que o corpo avança: %s', (marcha, inicio) => {
    expect(medirDeslize(inicio, marcha)).toBeGreaterThan(0.85);
    expect(medirDeslize(inicio, marcha)).toBeLessThan(1.15);
  });
});
