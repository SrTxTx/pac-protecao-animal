import { createServer } from 'node:http';
import type { IncomingMessage, Server, ServerResponse } from 'node:http';
import type { OrigemDosDados } from '../../../packages/shared/src/indicadores.ts';
import { lerArquivoDoPainel } from './arquivos-do-painel.ts';
import type { GuardaDeEventos } from './banco-de-eventos.ts';
import { calcularIndicadores } from './calcular-indicadores.ts';
import { lerLote } from './esquema-do-lote.ts';
import { LimiteDePedidos } from './limite-de-pedidos.ts';

export interface ConfiguracaoDoServidor {
  readonly eventos: GuardaDeEventos;
  readonly origemDosDados: OrigemDosDados;
  readonly enderecosDoJogo: readonly string[];
  readonly pastaDoPainel: string;
  readonly pedidosPorMinuto?: number;
  readonly maximoDeEventos?: number;
  readonly atrasDoCaddy?: boolean;
  readonly anotar?: (registro: RegistroDoServidor) => void;
}

export interface RegistroDoServidor {
  readonly nivel: 'info' | 'erro';
  readonly evento: string;
  readonly [campo: string]: string | number;
}

interface Resposta {
  readonly estado: number;
  readonly corpo?: unknown;
}

const TAMANHO_MAXIMO_DO_CORPO = 64 * 1024;
const PEDIDOS_POR_MINUTO = 120;
const MAXIMO_DE_EVENTOS = 500_000;
const COMPUTADOR_LOCAL = /^(localhost|127\.0\.0\.1)(:\d+)?$/;
const PROTECOES = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'"
};

export function criarServidor(configuracao: ConfiguracaoDoServidor): Server {
  const limite = new LimiteDePedidos(configuracao.pedidosPorMinuto ?? PEDIDOS_POR_MINUTO);
  return createServer((pedido, saida) => {
    atender(configuracao, limite, pedido, saida).catch((erro: unknown) => {
      configuracao.anotar?.({ nivel: 'erro', evento: 'pedido-falhou', motivo: erro instanceof Error ? erro.message : 'desconhecido' });
      if (!saida.headersSent) responder(saida, { estado: 500, corpo: { erro: 'Falha no servidor' } });
    });
  });
}

async function atender(configuracao: ConfiguracaoDoServidor, limite: LimiteDePedidos, pedido: IncomingMessage, saida: ServerResponse): Promise<void> {
  Object.entries(PROTECOES).forEach(([nome, valor]) => saida.setHeader(nome, valor));
  const { pathname } = new URL(pedido.url ?? '/', 'http://localhost');
  if (!COMPUTADOR_LOCAL.test(pedido.headers.host ?? '')) return responder(saida, { estado: 403, corpo: { erro: 'Endereço não permitido' } });
  if (pathname === '/eventos') return responder(saida, await receberEventos(configuracao, limite, pedido, saida));
  if (pedido.method !== 'GET') return responder(saida, { estado: 405, corpo: { erro: 'Método não permitido' } });
  if (pathname === '/analytics/agregados') return responder(saida, { estado: 200, corpo: calcularIndicadores(configuracao.eventos.listar(), configuracao.origemDosDados) });
  return entregarPainel(configuracao.pastaDoPainel, pathname, saida);
}

async function receberEventos(configuracao: ConfiguracaoDoServidor, limite: LimiteDePedidos, pedido: IncomingMessage, saida: ServerResponse): Promise<Resposta> {
  const { origin } = pedido.headers;
  if (origin && !configuracao.enderecosDoJogo.includes(origin)) return { estado: 403, corpo: { erro: 'Origem não permitida' } };
  if (origin) liberarParaOJogo(saida, origin);
  if (pedido.method === 'OPTIONS') return { estado: 204 };
  if (pedido.method !== 'POST') return { estado: 405, corpo: { erro: 'Método não permitido' } };
  if (!limite.permitir(identificarQuemEnviou(pedido, configuracao.atrasDoCaddy))) return { estado: 429, corpo: { erro: 'Muitos pedidos' } };
  return guardarLote(configuracao, await lerCorpo(pedido));
}

function identificarQuemEnviou({ headers, socket }: IncomingMessage, atrasDoCaddy = false): string {
  const informadoPeloCaddy = atrasDoCaddy ? headers['x-forwarded-for'] : undefined;
  return String(informadoPeloCaddy ?? socket.remoteAddress ?? '');
}

function guardarLote({ eventos, maximoDeEventos = MAXIMO_DE_EVENTOS, anotar }: ConfiguracaoDoServidor, texto: string | undefined): Resposta {
  if (texto === undefined) return { estado: 413, corpo: { erro: 'Lote grande demais' } };
  const lote = lerLote(texto);
  if (!lote) return { estado: 400, corpo: { erro: 'Lote inválido' } };
  if (eventos.contar() + lote.eventos.length > maximoDeEventos) return { estado: 507, corpo: { erro: 'Sem espaço para mais respostas' } };
  const novos = eventos.guardar(lote.eventos);
  anotar?.({ nivel: 'info', evento: 'lote-guardado', recebidos: lote.eventos.length, novos });
  return { estado: 202, corpo: { novos } };
}

function liberarParaOJogo(saida: ServerResponse, origem: string): void {
  saida.setHeader('Access-Control-Allow-Origin', origem);
  saida.setHeader('Access-Control-Allow-Methods', 'POST');
  saida.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  saida.setHeader('Vary', 'Origin');
}

async function lerCorpo(pedido: IncomingMessage): Promise<string | undefined> {
  const partes: Buffer[] = [];
  let tamanho = 0;
  for await (const parte of pedido) {
    const recebida = Buffer.from(parte);
    tamanho += recebida.length;
    if (tamanho <= TAMANHO_MAXIMO_DO_CORPO) partes.push(recebida);
  }
  return tamanho > TAMANHO_MAXIMO_DO_CORPO ? undefined : Buffer.concat(partes).toString('utf8');
}

async function entregarPainel(pasta: string, caminho: string, saida: ServerResponse): Promise<void> {
  const arquivo = await lerArquivoDoPainel(pasta, caminho);
  if (!arquivo) return responder(saida, { estado: 404, corpo: { erro: 'Não encontrado' } });
  saida.writeHead(200, { 'Content-Type': arquivo.tipo }).end(arquivo.conteudo);
}

function responder(saida: ServerResponse, { estado, corpo }: Resposta): void {
  if (corpo === undefined) return void saida.writeHead(estado).end();
  saida.writeHead(estado, { 'Content-Type': 'application/json; charset=utf-8' }).end(JSON.stringify(corpo));
}
