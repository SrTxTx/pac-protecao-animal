import { decodificarTexto } from './base64';

export const REPOSITORIO = 'SrTxTx/pac-protecao-animal';
const RAMO = 'main';
const API = `https://api.github.com/repos/${REPOSITORIO}`;

export interface ArquivoNoGitHub {
  readonly texto: string;
  readonly sha: string;
}

interface RespostaDeConteudo {
  readonly content: string;
  readonly sha: string;
}

export class ClienteDoGitHub {
  constructor(private readonly token: string) {}

  async conferirAcesso(): Promise<boolean> {
    const resposta = await pedirAoGitHub('', 'GET', this.token);
    return resposta.ok;
  }

  ler(caminho: string): Promise<ArquivoNoGitHub | undefined> {
    return lerArquivo(caminho, this.token);
  }

  async gravar(caminho: string, conteudoBase64: string, mensagem: string, sha?: string): Promise<string> {
    const resposta = await pedirAoGitHub(`/contents/${caminho}`, 'PUT', this.token, { message: mensagem, content: conteudoBase64, branch: RAMO, ...(sha ? { sha } : {}) });
    const { content } = (await lerCorpo(resposta)) as { content: RespostaDeConteudo };
    return content.sha;
  }
}

export const lerArquivoPublico = (caminho: string): Promise<ArquivoNoGitHub | undefined> => lerArquivo(caminho);

async function lerArquivo(caminho: string, token?: string): Promise<ArquivoNoGitHub | undefined> {
  const resposta = await pedirAoGitHub(`/contents/${caminho}?ref=${RAMO}`, 'GET', token);
  if (resposta.status === 404) return undefined;
  const { content, sha } = (await lerCorpo(resposta)) as RespostaDeConteudo;
  return { texto: decodificarTexto(content), sha };
}

function pedirAoGitHub(caminho: string, metodo: 'GET' | 'PUT', token?: string, corpo?: object): Promise<Response> {
  return fetch(`${API}${caminho}`, {
    method: metodo,
    headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(corpo ? { body: JSON.stringify(corpo) } : {})
  });
}

async function lerCorpo(resposta: Response): Promise<unknown> {
  if (resposta.ok) return resposta.json();
  const detalhe = (await resposta.json().catch(() => ({}))) as { message?: string };
  throw new Error(`O GitHub recusou (${resposta.status}): ${detalhe.message ?? 'sem detalhe'}`);
}
