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
    const resposta = await this.pedir('', 'GET');
    return resposta.ok;
  }

  async ler(caminho: string): Promise<ArquivoNoGitHub | undefined> {
    const resposta = await this.pedir(`/contents/${caminho}?ref=${RAMO}`, 'GET');
    if (resposta.status === 404) return undefined;
    const { content, sha } = (await lerCorpo(resposta)) as RespostaDeConteudo;
    return { texto: decodificarTexto(content), sha };
  }

  async gravar(caminho: string, conteudoBase64: string, mensagem: string, sha?: string): Promise<string> {
    const resposta = await this.pedir(`/contents/${caminho}`, 'PUT', { message: mensagem, content: conteudoBase64, branch: RAMO, ...(sha ? { sha } : {}) });
    const { content } = (await lerCorpo(resposta)) as { content: RespostaDeConteudo };
    return content.sha;
  }

  private pedir(caminho: string, metodo: 'GET' | 'PUT', corpo?: object): Promise<Response> {
    return fetch(`${API}${caminho}`, {
      method: metodo,
      headers: { Authorization: `Bearer ${this.token}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      ...(corpo ? { body: JSON.stringify(corpo) } : {})
    });
  }
}

async function lerCorpo(resposta: Response): Promise<unknown> {
  if (resposta.ok) return resposta.json();
  const detalhe = (await resposta.json().catch(() => ({}))) as { message?: string };
  throw new Error(`O GitHub recusou (${resposta.status}): ${detalhe.message ?? 'sem detalhe'}`);
}
