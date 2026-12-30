import { describe, expect, it } from 'vitest';
import { destrancar, trancar } from './cofre';

describe('cofre da chave', () => {
  it('abre com a senha certa e devolve o mesmo texto', async () => {
    const cofre = await trancar('github_pat_exemplo', 'uma senha bem comprida');
    expect(cofre.conteudo).not.toContain('github_pat');
    expect(await destrancar(cofre, 'uma senha bem comprida')).toBe('github_pat_exemplo');
  });

  it('não abre com a senha errada', async () => {
    const cofre = await trancar('github_pat_exemplo', 'uma senha bem comprida');
    expect(await destrancar(cofre, 'outra senha comprida')).toBeUndefined();
  });

  it('gera um cofre diferente a cada vez, mesmo com a mesma senha', async () => {
    const primeiro = await trancar('segredo', 'uma senha bem comprida');
    const segundo = await trancar('segredo', 'uma senha bem comprida');
    expect(primeiro.conteudo).not.toBe(segundo.conteudo);
  });
});
