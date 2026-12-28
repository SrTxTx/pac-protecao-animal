import { describe, expect, it, vi } from 'vitest';
import { PREFERENCIAS_INICIAIS } from '../dominio/preferencias';
import { CHAVE_DAS_PREFERENCIAS, GuardaDasPreferencias } from './guarda-das-preferencias';

function criarArmario(guardado?: string) {
  const gavetas = new Map(guardado === undefined ? [] : [[CHAVE_DAS_PREFERENCIAS, guardado]]);
  return { getItem: (chave: string) => gavetas.get(chave) ?? null, setItem: (chave: string, texto: string) => void gavetas.set(chave, texto) };
}

function abrirJogo(armario: ReturnType<typeof criarArmario>) {
  const aplicar = vi.fn();
  const preferencias = new GuardaDasPreferencias(() => armario, aplicar);
  preferencias.recuperar();
  return { aplicar, preferencias };
}

describe('GuardaDasPreferencias', () => {
  it('começa com as opções iniciais', () => {
    const { aplicar, preferencias } = abrirJogo(criarArmario());
    expect(preferencias.atuais).toEqual(PREFERENCIAS_INICIAIS);
    expect(aplicar).toHaveBeenCalledWith(PREFERENCIAS_INICIAIS);
  });

  it('mantém as escolhas ao abrir o jogo de novo', () => {
    const armario = criarArmario();
    const { preferencias } = abrirJogo(armario);
    preferencias.mudar({ tamanhoDoTexto: 'grande' });
    preferencias.mudar({ velocidadeDoTexto: 'naHora' });
    expect(abrirJogo(armario).preferencias.atuais).toEqual({ ...PREFERENCIAS_INICIAIS, tamanhoDoTexto: 'grande', velocidadeDoTexto: 'naHora' });
  });

  it('aplica cada mudança na hora', () => {
    const { aplicar, preferencias } = abrirJogo(criarArmario());
    preferencias.mudar({ movimento: 'reduzido' });
    expect(aplicar).toHaveBeenLastCalledWith({ ...PREFERENCIAS_INICIAIS, movimento: 'reduzido' });
  });

  it.each(['{"tamanhoDoTexto":', 'null', '[]', '"texto"'])('volta às iniciais quando o guardado está estragado: %s', guardado => {
    expect(abrirJogo(criarArmario(guardado)).preferencias.atuais).toEqual(PREFERENCIAS_INICIAIS);
  });

  it('aproveita o que é válido e ignora o que não conhece', () => {
    const { preferencias } = abrirJogo(criarArmario('{"tamanhoDoTexto":"enorme","velocidadeDoTexto":"voando"}'));
    expect(preferencias.atuais).toEqual({ ...PREFERENCIAS_INICIAIS, tamanhoDoTexto: 'enorme' });
  });

  it('guarda a escolha de jogar sem som', () => {
    const armario = criarArmario();
    abrirJogo(armario).preferencias.mudar({ som: 'desligado' });
    expect(abrirJogo(armario).preferencias.atuais.som).toBe('desligado');
  });

  it('quem já tinha preferências antes do som começa com ele ligado', () => {
    const { preferencias } = abrirJogo(criarArmario('{"tamanhoDoTexto":"grande","velocidadeDoTexto":"normal","movimento":"aparelho"}'));
    expect(preferencias.atuais).toEqual({ ...PREFERENCIAS_INICIAIS, tamanhoDoTexto: 'grande' });
  });

  it('continua funcionando quando o navegador não deixa guardar', () => {
    const aplicar = vi.fn();
    const preferencias = new GuardaDasPreferencias(() => { throw new Error('bloqueado'); }, aplicar);
    preferencias.recuperar();
    preferencias.mudar({ tamanhoDoTexto: 'enorme' });
    expect(preferencias.atuais.tamanhoDoTexto).toBe('enorme');
  });
});
