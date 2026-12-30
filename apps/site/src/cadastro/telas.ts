import { criarElemento } from '../../../game/src/interface/elementos';
import { criarAcao, criarSegredo, criarTexto } from './componentes';

const ENDERECO_DOS_TOKENS = 'https://github.com/settings/personal-access-tokens/new';

export type ModoDeEntrada = 'senha' | 'chave';

export interface OpcoesDaEntrada {
  readonly modo?: ModoDeEntrada;
  readonly erro?: string;
  readonly aoEntrarComSenha: (login: string, senha: string) => Promise<void>;
  readonly aoEntrarComChave: (token: string) => Promise<void>;
}

export function criarEntrada({ modo: modoInicial = 'senha', erro, aoEntrarComSenha, aoEntrarComChave }: OpcoesDaEntrada): HTMLElement {
  let modo = modoInicial;
  const campos = criarElemento('div', { classe: 'campos' });
  const entrar = criarAcao('Entrar na Área da equipe', { tipo: 'submit' });
  const alternar = Object.assign(criarElemento('button', { classe: 'alternativa' }), { type: 'button' });
  const mostrar = (novoModo: ModoDeEntrada, mensagem?: string): void => {
    modo = novoModo;
    campos.replaceChildren(...(modo === 'senha' ? criarCamposDeSenha(mensagem) : criarCamposDaChave(mensagem)));
    alternar.textContent = modo === 'senha' ? 'Primeiro acesso? Entrar com a chave do GitHub' : '← Voltar para login e senha';
  };
  alternar.addEventListener('click', () => mostrar(modo === 'senha' ? 'chave' : 'senha'));
  mostrar(modo, erro);
  const formulario = criarElemento('form', {}, [campos, entrar, criarElemento('div', { classe: 'enfeite-do-rodape' }), alternar]);
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    const dados = new FormData(formulario);
    const ler = (nome: string): string => String(dados.get(nome) ?? '').trim();
    entrar.disabled = true;
    entrar.textContent = 'Conferindo…';
    const entrada = modo === 'senha' ? aoEntrarComSenha(ler('login'), String(dados.get('senha') ?? '')) : aoEntrarComChave(ler('token'));
    void entrada.finally(() => { entrar.disabled = false; entrar.textContent = 'Entrar na Área da equipe'; });
  });
  return criarElemento('div', { classe: 'entrada' }, [
    criarElemento('div', { classe: 'mancha alta' }),
    criarElemento('div', { classe: 'mancha baixa' }),
    criarElemento('div', { classe: 'coluna' }, [criarCabecalhoDaEntrada(), formulario, criarElemento('p', { classe: 'assinatura', texto: `© ${new Date().getFullYear()} Adote em Jaraguá · PAC III · Católica de Santa Catarina` })])
  ]);
}

function criarCabecalhoDaEntrada(): HTMLElement {
  const filete = criarElemento('div', { classe: 'filete' }, [criarElemento('span'), criarElemento('i'), criarElemento('span')]);
  return criarElemento('div', { classe: 'cabecalho' }, [
    criarElemento('p', { classe: 'marca', texto: 'Área da equipe' }),
    criarElemento('h1', { texto: 'Adote em Jaraguá' }),
    filete
  ]);
}

function criarCampoDaEntrada(rotulo: string, controle: HTMLElement, mensagem?: string): HTMLElement {
  const linha = criarElemento('p', { classe: mensagem ? 'linha-de-ajuda erro' : 'linha-de-ajuda', texto: mensagem ?? '' });
  if (mensagem) { linha.setAttribute('role', 'alert'); controle.setAttribute('aria-invalid', 'true'); }
  return criarElemento('label', { classe: 'campo' }, [criarElemento('span', { texto: rotulo }), controle, linha]);
}

function criarCamposDeSenha(mensagem?: string): readonly HTMLElement[] {
  const login = Object.assign(criarTexto('login', 'nome.sobrenome'), { autocomplete: 'username', autocapitalize: 'none', spellcheck: false });
  const senha = Object.assign(criarSegredo('senha', 'Senha'), { autocomplete: 'current-password', placeholder: '••••••••' });
  return [criarCampoDaEntrada('Usuário', login), criarCampoDaEntrada('Senha', senha, mensagem)];
}

function criarCamposDaChave(mensagem?: string): readonly HTMLElement[] {
  const campo = Object.assign(criarSegredo('token', 'Chave de acesso do GitHub'), { placeholder: 'github_pat_…' });
  return [criarCampoDaEntrada('Chave de acesso do GitHub', campo, mensagem), criarAjudaDaChave()];
}

function criarAjudaDaChave(): HTMLElement {
  const ligacao = Object.assign(criarElemento('a', { texto: 'github.com/settings/personal-access-tokens' }), { href: ENDERECO_DOS_TOKENS, target: '_blank', rel: 'noopener' });
  return criarElemento('p', { classe: 'ajuda' }, [
    criarElemento('span', { texto: 'Crie a chave em ' }), ligacao,
    criarElemento('span', { texto: ', só para este repositório, com a permissão "Contents" de leitura e escrita. Depois de entrar, crie logins e senhas para a equipe.' })
  ]);
}

export function criarTopo(usuario: string | undefined, aoSair: () => void): HTMLElement {
  const verOSite = Object.assign(criarElemento('a', { classe: 'botao discreto pequeno', texto: 'Ver o site' }), { href: './', target: '_blank', rel: 'noopener' });
  const sair = criarAcao('Sair', { variante: 'discreto', pequeno: true }, aoSair);
  return criarElemento('header', { classe: 'topo' }, [
    criarElemento('div', { classe: 'titulo' }, [criarElemento('p', { classe: 'trilha', texto: 'Adote em Jaraguá' }), criarElemento('h1', { texto: 'Área da equipe' })]),
    criarElemento('div', { classe: 'pilula' }, [verOSite, criarUsuario(usuario), sair])
  ]);
}

function criarUsuario(usuario: string | undefined): HTMLElement {
  const nome = usuario ?? 'Chave do GitHub';
  const inicial = criarElemento('span', { classe: 'avatar', texto: (usuario ?? 'G').charAt(0).toUpperCase() });
  inicial.setAttribute('aria-hidden', 'true');
  return criarElemento('span', { classe: 'usuario' }, [inicial, criarElemento('span', { texto: nome })]);
}
