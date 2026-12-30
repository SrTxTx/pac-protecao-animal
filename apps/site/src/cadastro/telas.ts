import { criarElemento } from '../../../game/src/interface/elementos';
import { criarAcao, criarCampo, criarSegredo, criarTexto } from './componentes';

const ENDERECO_DOS_TOKENS = 'https://github.com/settings/personal-access-tokens/new';

export interface AcoesDaEntrada {
  readonly aoEntrarComSenha: (login: string, senha: string) => Promise<void>;
  readonly aoEntrarComChave: (token: string) => Promise<void>;
}

type Modo = 'senha' | 'chave';

export function criarEntrada({ aoEntrarComSenha, aoEntrarComChave }: AcoesDaEntrada): HTMLElement {
  let modo: Modo = 'senha';
  const campos = criarElemento('div', { classe: 'campos' });
  const entrar = criarAcao('Entrar', { tipo: 'submit' });
  const alternar = Object.assign(criarElemento('button', { classe: 'alternativa' }), { type: 'button' });
  const mostrar = (novoModo: Modo): void => {
    modo = novoModo;
    campos.replaceChildren(...(modo === 'senha' ? criarCamposDeSenha() : criarCamposDaChave()));
    alternar.textContent = modo === 'senha' ? 'Primeiro acesso? Entrar com a chave do GitHub' : 'Voltar para login e senha';
  };
  alternar.addEventListener('click', () => mostrar(modo === 'senha' ? 'chave' : 'senha'));
  mostrar('senha');
  const formulario = criarElemento('form', {}, [
    criarElemento('p', { classe: 'marca', texto: 'Adote em Jaraguá' }),
    criarElemento('h1', { texto: 'Área da equipe' }),
    criarElemento('p', { classe: 'ajuda', texto: 'Aqui a equipe cadastra, edita e retira animais do site.' }),
    campos,
    entrar,
    alternar
  ]);
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    const dados = new FormData(formulario);
    const ler = (nome: string): string => String(dados.get(nome) ?? '').trim();
    entrar.disabled = true;
    entrar.textContent = 'Conferindo…';
    const entrada = modo === 'senha' ? aoEntrarComSenha(ler('login'), String(dados.get('senha') ?? '')) : aoEntrarComChave(ler('token'));
    void entrada.finally(() => { entrar.disabled = false; entrar.textContent = 'Entrar'; });
  });
  return criarElemento('div', { classe: 'entrada' }, [formulario]);
}

function criarCamposDeSenha(): readonly HTMLElement[] {
  const login = Object.assign(criarTexto('login', 'seu.nome'), { autocomplete: 'username', autocapitalize: 'none' });
  const senha = Object.assign(criarSegredo('senha', 'Senha'), { autocomplete: 'current-password' });
  return [criarCampo('Login', login), criarCampo('Senha', senha)];
}

function criarCamposDaChave(): readonly HTMLElement[] {
  const campo = Object.assign(criarSegredo('token', 'Chave de acesso do GitHub'), { placeholder: 'github_pat_…' });
  return [criarCampo('Chave de acesso do GitHub', campo), criarAjudaDaChave()];
}

function criarAjudaDaChave(): HTMLElement {
  const ligacao = Object.assign(criarElemento('a', { texto: 'github.com/settings/personal-access-tokens' }), { href: ENDERECO_DOS_TOKENS, target: '_blank', rel: 'noopener' });
  return criarElemento('p', { classe: 'ajuda' }, [
    criarElemento('span', { texto: 'Crie a chave em ' }), ligacao,
    criarElemento('span', { texto: ', só para este repositório, com a permissão "Contents" de leitura e escrita. Depois de entrar, crie logins e senhas para a equipe.' })
  ]);
}

export function criarTopo(aoSair: () => void): HTMLElement {
  const verOSite = Object.assign(criarElemento('a', { classe: 'botao contorno pequeno', texto: 'Ver o site' }), { href: './' });
  const sair = criarAcao('Sair', { variante: 'discreto', pequeno: true }, aoSair);
  return criarElemento('header', { classe: 'topo' }, [
    criarElemento('div', {}, [criarElemento('p', { classe: 'trilha', texto: 'Adote em Jaraguá / Área da equipe' }), criarElemento('h1', { texto: 'Animais para adoção' })]),
    criarElemento('div', { classe: 'acoes' }, [verOSite, sair])
  ]);
}
