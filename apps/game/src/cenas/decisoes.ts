import type { Decisao } from '../conteudo/esquemas';
import type { RespostaJulgada } from '../dominio/estatisticas-da-partida';
import { iniciarJulgamento, jaAcertou, julgar } from '../dominio/julgamento';
import type { ItemDeJulgamento, Julgamento } from '../dominio/julgamento';
import type { Painel } from '../interface/painel';
import { perguntar } from '../interface/painel-de-perguntas';
import { TEXTOS } from '../textos';

export type AnotarResposta = (julgada: RespostaJulgada) => void;

export interface Escolha {
  readonly pergunta: string;
  readonly decisoes: readonly Decisao[];
}

export async function repetirAteAcertar(inicial: Julgamento, item: ItemDeJulgamento, responder: (errou: boolean) => Promise<string>, anotar: AnotarResposta): Promise<Julgamento> {
  let julgamento = inicial;
  while (!jaAcertou(julgamento, item.id)) {
    const inicio = performance.now();
    const escolha = await responder(julgamento.tentativa > inicial.tentativa);
    julgamento = julgar(julgamento, item, escolha);
    anotar({ escolha, acertou: jaAcertou(julgamento, item.id), tempoMs: performance.now() - inicio });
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
