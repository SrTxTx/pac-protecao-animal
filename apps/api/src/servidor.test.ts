import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { EventoDeAprendizagem } from '../../../packages/shared/src/evento-de-aprendizagem.ts';
import { BancoDeEventos } from './banco-de-eventos.ts';
import { criarEventoDeTeste, criarPartidasDeTeste } from './evento-de-teste.ts';
import { criarPartidasDeExemplo } from './partidas-de-exemplo.ts';
import { criarServidor } from './servidor.ts';
import { lerLote } from './esquema-do-lote.ts';

const JOGO = 'http://localhost:5173';
const PEDIDOS_POR_MINUTO = 10;
let banco: BancoDeEventos;
let servidor: Server;
let endereco: string;
const anotar = vi.fn();

const enviar = (corpo: unknown, origem = JOGO): Promise<Response> =>
  fetch(`${endereco}/eventos`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origem }, body: typeof corpo === 'string' ? corpo : JSON.stringify(corpo) });

beforeEach(async () => {
  anotar.mockClear();
  banco = new BancoDeEventos(':memory:');
  servidor = criarServidor({ eventos: banco, origemDosDados: 'partidas', enderecosDoJogo: [JOGO], pastaDoPainel: import.meta.dirname, pedidosPorMinuto: PEDIDOS_POR_MINUTO, anotar });
  await new Promise<void>(resolver => servidor.listen(0, '127.0.0.1', resolver));
  endereco = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
});

afterEach(async () => {
  await new Promise(resolver => servidor.close(resolver));
  banco.fechar();
});

describe('POST /eventos', () => {
  it('guarda o lote exatamente como chegou', async () => {
    const eventos = [criarEventoDeTeste({ faixa: 'de12a14' }), criarEventoDeTeste({ correta: false, tentativa: 2 })];
    const resposta = await enviar({ eventos });
    expect([resposta.status, await resposta.json()]).toEqual([202, { novos: 2 }]);
    expect(banco.listar()).toEqual(eventos);
  });

  it('não conta duas vezes o lote reenviado', async () => {
    const lote = { eventos: [criarEventoDeTeste()] };
    await enviar(lote);
    expect(await (await enviar(lote)).json()).toEqual({ novos: 0 });
    expect(banco.listar()).toHaveLength(1);
  });

  it.each([
    ['campo a mais, como um nome', { ...criarEventoDeTeste(), nome: 'Maria' }],
    ['e-mail no lugar da resposta', criarEventoDeTeste({ acaoEscolhida: 'maria@exemplo.com' })],
    ['telefone no lugar do item', criarEventoDeTeste({ item: '47999990000' })],
    ['caso que não existe', criarEventoDeTeste({ casoId: 'qualquer' })],
    ['tentativa zero', criarEventoDeTeste({ tentativa: 0 })]
  ])('recusa %s', async (_motivo, evento) => {
    expect((await enviar({ eventos: [evento] })).status).toBe(400);
    expect(banco.listar()).toEqual([]);
  });

  it.each([['texto quebrado', '{"eventos":'], ['lote vazio', { eventos: [] }], ['lote maior que 50', { eventos: criarPartidasDeTeste(51) }]])('recusa %s', async (_motivo, corpo) => {
    expect((await enviar(corpo)).status).toBe(400);
  });

  it('recusa corpo grande demais e outro site', async () => {
    expect((await enviar('x'.repeat(70_000))).status).toBe(413);
    expect((await enviar({ eventos: [criarEventoDeTeste()] }, 'https://outro.example')).status).toBe(403);
  });

  it('limita os pedidos por minuto', async () => {
    const lote = { eventos: [criarEventoDeTeste()] };
    for (let pedido = 0; pedido < PEDIDOS_POR_MINUTO; pedido++) await enviar(lote);
    expect((await enviar(lote)).status).toBe(429);
  });

  it('não anota o endereço de quem enviou', async () => {
    await enviar({ eventos: [criarEventoDeTeste()] });
    expect(anotar.mock.calls).toEqual([[{ nivel: 'info', evento: 'lote-guardado', recebidos: 1, novos: 1 }]]);
  });
});

describe('servidor na internet', () => {
  const abrirNaInternet = async (opcoes: { maximoDeEventos?: number }): Promise<void> => {
    await new Promise(resolver => servidor.close(resolver));
    servidor = criarServidor({ eventos: banco, origemDosDados: 'partidas', enderecosDoJogo: [JOGO], pastaDoPainel: import.meta.dirname, pedidosPorMinuto: 1, atrasDoCaddy: true, ...opcoes });
    await new Promise<void>(resolver => servidor.listen(0, '127.0.0.1', resolver));
    endereco = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  };
  const enviarDe = async (aparelho: string): Promise<number> =>
    (await fetch(`${endereco}/eventos`, { method: 'POST', headers: { Origin: JOGO, 'X-Forwarded-For': aparelho }, body: JSON.stringify({ eventos: [criarEventoDeTeste()] }) })).status;

  it('conta os pedidos de cada endereço informado pelo Caddy', async () => {
    await abrirNaInternet({});
    expect([await enviarDe('203.0.113.1'), await enviarDe('203.0.113.1'), await enviarDe('203.0.113.2')]).toEqual([202, 429, 202]);
  });

  it('para de guardar quando o banco chega ao limite', async () => {
    await abrirNaInternet({ maximoDeEventos: 1 });
    expect([await enviarDe('203.0.113.1'), await enviarDe('203.0.113.2')]).toEqual([202, 507]);
    expect(banco.contar()).toBe(1);
  });
});

it('sem o Caddy, não acredita no endereço informado por quem envia', async () => {
  const enviarComo = (aparelho: number): Promise<Response> =>
    fetch(`${endereco}/eventos`, { method: 'POST', headers: { 'X-Forwarded-For': `203.0.113.${aparelho}` }, body: JSON.stringify({ eventos: [criarEventoDeTeste()] }) });
  for (let pedido = 0; pedido < PEDIDOS_POR_MINUTO; pedido++) await enviarComo(pedido);
  expect((await enviarComo(99)).status).toBe(429);
});

describe('painel', () => {
  it('entrega só os números agrupados, sem o código de nenhuma partida', async () => {
    const eventos: readonly EventoDeAprendizagem[] = criarPartidasDeTeste(6);
    banco.guardar(eventos);
    const texto = await (await fetch(`${endereco}/analytics/agregados`)).text();
    expect(JSON.parse(texto)).toMatchObject({ partidas: 6, geral: { acertosDePrimeira: 6 } });
    eventos.forEach(({ sessaoId, id }) => expect(texto).not.toMatch(new RegExp(`${sessaoId}|${id}`)));
  });

  it.each(['/../package.json', '/%2e%2e/package.json', '/nada.html', '/servidor.ts'])('não entrega %s', async caminho => {
    expect((await fetch(endereco + caminho)).status).toBe(404);
  });
});

describe('partidas de exemplo', () => {
  it('passam pela mesma conferência das partidas de verdade e são sempre iguais', () => {
    const exemplo = criarPartidasDeExemplo();
    for (let inicio = 0; inicio < exemplo.length; inicio += 50) expect(lerLote(JSON.stringify({ eventos: exemplo.slice(inicio, inicio + 50) }))).toBeDefined();
    expect(criarPartidasDeExemplo()).toEqual(exemplo);
    expect(new Set(exemplo.map(({ id }) => id)).size).toBe(exemplo.length);
  });
});
