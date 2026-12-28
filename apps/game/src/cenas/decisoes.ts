import type { Decisao } from '../conteudo/esquemas';
import { iniciarJulgamento, jaAcertou, julgar } from '../dominio/julgamento';
import type { ItemDeJulgamento, Julgamento } from '../dominio/julgamento';
import type { Painel } from '../interface/painel';
import { perguntar } from '../interface/painel-de-perguntas';
import { TEXTOS } from '../textos';

export type AnotarResposta = (acertou: boolean) => void;

export interface Escolha {
  readonly pergunta: string;
  readonly decisoes: readonly Decisao[];
}

export async function repetirAteAcertar(inicial: Julgamento, item: ItemDeJulgamento, responder: (errou: boolean) => Promise<string>, anotar: AnotarResposta): Promise<Julgamento> {
  let julgamento = inicial;
  while (!jaAcertou(julgamento, item.id)) {
    julgamento = julgar(julgamento, item, await responder(julgamento.tentativa > inicial.tentativa));
    anotar(jaAcertou(julgamento, item.id));
  }
  return julgamento;
}

export async function decidir(painel: Painel, { pergunta, decisoes }: Escolha, anotar: AnotarResposta): Promise<Decisao | undefined> {
  const certa = decisoes.find(decisao => decisao.certa);
  const descartadas = new Set<string>();
  let mensagem: string = TEXTOS.escolhaOQueFazer;
  if (!certa) return undefined;
  await repetirAteAcertar(iniciarJulgamento(), { id: pergunta, respostaCerta: certa.id }, async () => {
    const escolhida = await perguntar(painel, { titulo: pergunta, mensagem, opcoes: decisoes, descartadas });
    descartadas.add(escolhida);
    mensagem = decisoes.find(({ id }) => id === escolhida)?.mensagem ?? mensagem;
    return escolhida;
  }, anotar);
  return certa;
}
