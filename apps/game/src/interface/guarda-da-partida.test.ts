import { describe, expect, it, vi } from 'vitest';
import { Progresso } from '../dominio/progresso';
import { CHAVE_DA_PARTIDA, GuardaDaPartida } from './guarda-da-partida';

function criarArmario(gavetas = new Map<string, string>()) {
  return {
    getItem: (chave: string) => gavetas.get(chave) ?? null,
    setItem: vi.fn((chave: string, texto: string) => void gavetas.set(chave, texto)),
    removeItem: vi.fn((chave: string) => void gavetas.delete(chave))
  };
}

function abrirJogo(armario: ReturnType<typeof criarArmario>) {
  const progresso = new Progresso();
  const guarda = new GuardaDaPartida(progresso, () => armario);
  guarda.recuperar();
  return { progresso, guarda };
}

function jogarEGuardar(armario: ReturnType<typeof criarArmario>) {
  const jogo = abrirJogo(armario);
  jogo.progresso.apresentacaoVista = true;
  jogo.progresso.completar('C01');
  jogo.guarda.guardar();
  return jogo;
}

describe('GuardaDaPartida', () => {
  it('não grava nada antes de a pessoa terminar a apresentação', () => {
    const armario = criarArmario();
    abrirJogo(armario).guarda.guardar();
    expect(armario.setItem).not.toHaveBeenCalled();
  });

  it('retoma a partida ao abrir o jogo de novo', () => {
    const armario = criarArmario();
    jogarEGuardar(armario);
    const { progresso } = abrirJogo(armario);
    expect([progresso.apresentacaoVista, progresso.estadoDaFicha('C01')]).toEqual([true, 'completa']);
  });

  it('só grava quando algo mudou', () => {
    const armario = criarArmario();
    const { guarda, progresso } = jogarEGuardar(armario);
    guarda.guardar();
    expect(armario.setItem).toHaveBeenCalledTimes(1);
    progresso.descobrir('C02');
    guarda.guardar();
    expect(armario.setItem).toHaveBeenCalledTimes(2);
  });

  it('apaga a partida guardada ao recomeçar', () => {
    const armario = criarArmario();
    const { guarda, progresso } = jogarEGuardar(armario);
    progresso.recomecar();
    guarda.guardar();
    expect(armario.getItem(CHAVE_DA_PARTIDA)).toBeNull();
  });

  it('abre uma partida nova quando a guardada está estragada', () => {
    const { progresso } = abrirJogo(criarArmario(new Map([[CHAVE_DA_PARTIDA, '{"versao":1']])));
    expect(progresso.apresentacaoVista).toBe(false);
  });

  it('continua funcionando quando o navegador não deixa guardar', () => {
    const progresso = new Progresso();
    const guarda = new GuardaDaPartida(progresso, () => { throw new Error('bloqueado'); });
    guarda.recuperar();
    progresso.apresentacaoVista = true;
    expect(() => guarda.guardar()).not.toThrow();
    expect(guarda.disponivel).toBe(false);
  });
});
