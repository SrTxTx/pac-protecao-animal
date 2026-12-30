import { z } from 'zod';
import type { Resultado } from './alteracoes';

const esquemaCofre = z.object({ sal: z.string(), iv: z.string(), conteudo: z.string() });
const esquemaAcesso = z.object({ login: z.string(), cofre: esquemaCofre, criadoEm: z.string() });
export const esquemaEquipe = z.object({ acessos: z.array(esquemaAcesso).default([]) });

export type Acesso = z.infer<typeof esquemaAcesso>;
export type Equipe = z.infer<typeof esquemaEquipe>;

export interface NovoAcesso {
  readonly login: string;
  readonly senha: string;
}

const FORMATO_DO_LOGIN = /^[a-z0-9._@-]{3,40}$/;
const TAMANHO_MINIMO_DA_SENHA = 12;

export const EQUIPE_VAZIA: Equipe = { acessos: [] };
export const lerEquipe = (texto: string): Equipe => esquemaEquipe.parse(JSON.parse(texto));
export const escreverEquipe = (equipe: Equipe): string => `${JSON.stringify(equipe, null, 2)}\n`;

export const normalizarLogin = (login: string): string => login.trim().toLowerCase();

export const buscarAcesso = ({ acessos }: Equipe, login: string): Acesso | undefined => acessos.find(acesso => acesso.login === normalizarLogin(login));

export const incluirAcesso = (equipe: Equipe, acesso: Acesso): Equipe => ({ acessos: [...equipe.acessos.filter(({ login }) => login !== acesso.login), acesso] });

export const removerAcesso = (equipe: Equipe, login: string): Equipe => ({ acessos: equipe.acessos.filter(acesso => acesso.login !== login) });

export function validarNovoAcesso(campos: FormData, equipe: Equipe): Resultado<NovoAcesso> {
  const login = normalizarLogin(String(campos.get('login') ?? ''));
  const senha = String(campos.get('senha') ?? '');
  const confirmacao = String(campos.get('confirmacao') ?? '');
  if (!FORMATO_DO_LOGIN.test(login)) return { ok: false, erro: 'O login tem de 3 a 40 letras minúsculas, números, ponto, hífen ou @, sem espaço' };
  if (buscarAcesso(equipe, login)) return { ok: false, erro: 'Esse login já existe. Remova o antigo para criar de novo.' };
  if (senha.length < TAMANHO_MINIMO_DA_SENHA) return { ok: false, erro: `A senha precisa ter pelo menos ${TAMANHO_MINIMO_DA_SENHA} caracteres` };
  if (senha !== confirmacao) return { ok: false, erro: 'As duas senhas não são iguais' };
  return { ok: true, valor: { login, senha } };
}
