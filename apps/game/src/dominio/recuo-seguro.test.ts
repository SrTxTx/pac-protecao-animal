import { describe, expect, it } from 'vitest';
import { buscarCasoDeRisco } from '../conteudo/biblioteca';
import { RecuoSeguro } from './recuo-seguro';

const QUADRO = 20;
const LIMITE = 60000;

function jogar(recuo: RecuoSeguro, escolherDirecao: (recuo: RecuoSeguro) => number, duracao = LIMITE): RecuoSeguro {
  for (let tempo = 0; tempo < duracao && !recuo.concluido && !recuo.provocado; tempo += QUADRO) recuo.avancar(QUADRO, escolherDirecao(recuo));
  return recuo;
}

const comCalma = ({ atencao }: RecuoSeguro): number => (atencao === 'distraido' ? 1 : 0);

describe('recuar de um cão que ameaça', () => {
  it('quem para quando ele encara e recua quando ele desvia chega em segurança', () => {
    const recuo = jogar(new RecuoSeguro(), comCalma);
    expect([recuo.concluido, recuo.provocado, recuo.patinhas]).toEqual([true, false, 3]);
  });

  it('andar sem parar provoca o cão', () => {
    expect(jogar(new RecuoSeguro(), () => 1).provocado).toBe(true);
  });

  it.each([0, 1000, 2000, 3000, 4000, 5000])('esperar %i ms e depois segurar o botão até o fim também provoca', espera => {
    const recuo = jogar(new RecuoSeguro(), () => 0, espera);
    expect(jogar(recuo, () => 1).provocado).toBe(true);
  });

  it('chegar perto provoca, mesmo com ele distraído', () => {
    expect(jogar(new RecuoSeguro(), ({ atencao }) => (atencao === 'distraido' ? -1 : 0)).provocado).toBe(true);
  });

  it('esperar parado nunca faz perder', () => {
    const recuo = jogar(new RecuoSeguro(), () => 0);
    expect([recuo.provocado, recuo.alerta]).toEqual([false, 0]);
  });

  it('dá tempo de reagir quando ele volta a encarar', () => {
    const recuo = jogar(new RecuoSeguro(), comCalma, 3000);
    while (recuo.atencao !== 'encarando') recuo.avancar(QUADRO, 1);
    jogar(recuo, () => 1, 600);
    expect(recuo.provocado).toBe(false);
  });

  it('recomeçar volta ao início e ainda dá patinhas', () => {
    const recuo = jogar(new RecuoSeguro(), () => 1);
    recuo.recomecar();
    expect([recuo.afastamento, recuo.provocado, recuo.patinhas]).toEqual([0, false, 2]);
    recuo.recomecar();
    recuo.recomecar();
    expect(recuo.patinhas).toBe(1);
  });
});

describe.each(['C08', 'C12'])('recuar de um cão com olhar sem ritmo certo no caso %s', casoId => {
  const { distracoes } = buscarCasoDeRisco(casoId);

  it('quem confere o olhar antes de cada passo chega em segurança', () => {
    const recuo = jogar(new RecuoSeguro(distracoes), comCalma);
    expect([recuo.concluido, recuo.provocado]).toEqual([true, false]);
  });

  it.each([0, 2000, 4000, 6000, 8000, 10000, 12000, 14000])('esperar %i ms e depois segurar o botão até o fim provoca', espera => {
    expect(jogar(jogar(new RecuoSeguro(distracoes), () => 0, espera), () => 1).provocado).toBe(true);
  });

  it('as distrações têm durações diferentes', () => {
    expect(new Set(distracoes).size).toBeGreaterThan(1);
  });
});
