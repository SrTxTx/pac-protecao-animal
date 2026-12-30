import { criarElemento } from '../../../game/src/interface/elementos';
import { criarAcao } from './componentes';

const ENDERECO_DOS_TOKENS = 'https://github.com/settings/personal-access-tokens/new';

export function criarEntrada(aoEntrar: (token: string) => void): HTMLElement {
  const campo = Object.assign(criarElemento('input'), { type: 'password', name: 'token', required: true, autocomplete: 'off', placeholder: 'github_pat_…' });
  campo.setAttribute('aria-label', 'Chave de acesso do GitHub');
  const entrar = criarAcao('Entrar', { tipo: 'submit' });
  const formulario = criarElemento('form', {}, [
    criarElemento('p', { classe: 'marca', texto: 'Adote em Jaraguá' }),
    criarElemento('h1', { texto: 'Área da equipe' }),
    criarElemento('p', { classe: 'ajuda', texto: 'Aqui a equipe cadastra animais novos e retira do site os que já foram adotados.' }),
    criarElemento('label', { classe: 'campo' }, [criarElemento('span', { texto: 'Chave de acesso do GitHub' }), campo]),
    entrar,
    criarAjudaDaChave()
  ]);
  formulario.addEventListener('submit', evento => {
    evento.preventDefault();
    entrar.disabled = true;
    entrar.textContent = 'Conferindo…';
    aoEntrar(campo.value.trim());
    window.setTimeout(() => { entrar.disabled = false; entrar.textContent = 'Entrar'; }, 1500);
  });
  return criarElemento('div', { classe: 'entrada' }, [formulario]);
}

function criarAjudaDaChave(): HTMLElement {
  const ligacao = Object.assign(criarElemento('a', { texto: 'github.com/settings/personal-access-tokens' }), { href: ENDERECO_DOS_TOKENS, target: '_blank', rel: 'noopener' });
  return criarElemento('p', { classe: 'ajuda' }, [
    criarElemento('span', { texto: 'Crie a chave em ' }), ligacao,
    criarElemento('span', { texto: ', só para este repositório, com a permissão "Contents" de leitura e escrita. Ela fica apenas nesta aba e some ao fechar.' })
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
