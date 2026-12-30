import { describe, expect, it } from 'vitest';
import { EQUIPE_VAZIA, buscarAcesso, escreverEquipe, incluirAcesso, lerEquipe, removerAcesso, validarNovoAcesso } from './equipe';
import type { Acesso } from './equipe';

const montarCampos = (valores: Record<string, string>): FormData => {
  const campos = new FormData();
  Object.entries(valores).forEach(([nome, valor]) => campos.set(nome, valor));
  return campos;
};

const ACESSO_DA_ANA: Acesso = { login: 'ana', cofre: { sal: 'c2Fs', iv: 'aXY=', conteudo: 'Y29udGV1ZG8=' }, criadoEm: '30/12/2026' };
const SENHA_BOA = 'gatos-e-caes-2026';

describe('acessos da equipe', () => {
  it('inclui, encontra sem diferenciar maiúsculas e remove', () => {
    const equipe = incluirAcesso(EQUIPE_VAZIA, ACESSO_DA_ANA);
    expect(buscarAcesso(equipe, ' Ana ')).toEqual(ACESSO_DA_ANA);
    expect(removerAcesso(equipe, 'ana')).toEqual(EQUIPE_VAZIA);
  });

  it('substitui um acesso de mesmo login em vez de duplicar', () => {
    const equipe = incluirAcesso(incluirAcesso(EQUIPE_VAZIA, ACESSO_DA_ANA), { ...ACESSO_DA_ANA, criadoEm: '31/12/2026' });
    expect(equipe.acessos).toHaveLength(1);
    expect(equipe.acessos[0]?.criadoEm).toBe('31/12/2026');
  });

  it('vai e volta do arquivo sem perder nada', () => {
    const equipe = incluirAcesso(EQUIPE_VAZIA, ACESSO_DA_ANA);
    expect(lerEquipe(escreverEquipe(equipe))).toEqual(equipe);
    expect(lerEquipe('{}')).toEqual(EQUIPE_VAZIA);
  });
});

describe('validação de um acesso novo', () => {
  it('aceita login normalizado e senha confirmada', () => {
    const resultado = validarNovoAcesso(montarCampos({ login: ' Bia.Souza ', senha: SENHA_BOA, confirmacao: SENHA_BOA }), EQUIPE_VAZIA);
    expect(resultado).toEqual({ ok: true, valor: { login: 'bia.souza', senha: SENHA_BOA } });
  });

  it('explica cada problema', () => {
    const equipe = incluirAcesso(EQUIPE_VAZIA, ACESSO_DA_ANA);
    const erroDe = (valores: Record<string, string>): string | undefined => { const r = validarNovoAcesso(montarCampos(valores), equipe); return r.ok ? undefined : r.erro; };
    expect(erroDe({ login: 'a b', senha: SENHA_BOA, confirmacao: SENHA_BOA })).toContain('sem espaço');
    expect(erroDe({ login: 'ana', senha: SENHA_BOA, confirmacao: SENHA_BOA })).toContain('já existe');
    expect(erroDe({ login: 'bia', senha: 'curta', confirmacao: 'curta' })).toContain('12 caracteres');
    expect(erroDe({ login: 'bia', senha: SENHA_BOA, confirmacao: 'outra senha comprida' })).toContain('não são iguais');
  });
});
