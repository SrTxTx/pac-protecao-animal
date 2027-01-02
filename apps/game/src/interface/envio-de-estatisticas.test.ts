import { describe, expect, it, vi } from 'vitest';
import type { EventoDeAprendizagem, LoteDeEventos } from '../../../../packages/shared/src/evento-de-aprendizagem';
import { criarEntregaPelaRede, EnvioDeEstatisticas } from './envio-de-estatisticas';
import type { EstadoDaEntrega } from './envio-de-estatisticas';

const criarEvento = (id: string): EventoDeAprendizagem => ({
  id, sessaoId: 's', casoId: 'C01', oa: 1, tema: 'sinais', item: 'encolhido', acaoEscolhida: 'medo', correta: true, tentativa: 1, tempoDecisaoMs: 10, faixa: null, versaoConteudo: '0.7.0', ocorridoEm: ''
});

function abrirEnvio(estado: EstadoDaEntrega = 'entregue') {
  const entregar = vi.fn(async (_lote: LoteDeEventos): Promise<EstadoDaEntrega> => estado);
  const envio = new EnvioDeEstatisticas(entregar);
  envio.permitir(true);
  const responder = (quantas: number, prefixo = 'e') => Array.from({ length: quantas }, (_, indice) => envio.guardar(criarEvento(`${prefixo}${indice}`)));
  const listarEntregas = () => entregar.mock.calls.map(([{ eventos }]) => eventos.length);
  return { envio, entregar, responder, listarEntregas };
}

describe('EnvioDeEstatisticas', () => {
  it('junta dez respostas antes de enviar', () => {
    const { responder, listarEntregas } = abrirEnvio();
    responder(9);
    expect(listarEntregas()).toEqual([]);
    responder(1);
    expect(listarEntregas()).toEqual([10]);
  });

  it('esquece o que já foi entregue', async () => {
    const { envio, responder, listarEntregas } = abrirEnvio();
    responder(3);
    await envio.enviar();
    await envio.enviar();
    expect(listarEntregas()).toEqual([3]);
  });

  it('sem conexão, guarda e tenta de novo com o mesmo lote', async () => {
    const { envio, entregar, responder } = abrirEnvio('semConexao');
    responder(3);
    await envio.enviar();
    await envio.enviar();
    expect(entregar.mock.calls[1]).toEqual(entregar.mock.calls[0]);
  });

  it('não insiste com um lote que o servidor recusou', async () => {
    const { envio, responder, listarEntregas } = abrirEnvio('recusado');
    responder(3);
    await envio.enviar();
    await envio.enviar();
    expect(listarEntregas()).toEqual([3]);
  });

  it('quem escolhe não enviar tem a fila apagada na hora', async () => {
    const { envio, responder, listarEntregas } = abrirEnvio();
    responder(3);
    envio.permitir(false);
    responder(30);
    await envio.enviar();
    envio.permitir(true);
    await envio.enviar();
    expect(listarEntregas()).toEqual([]);
  });

  it('não deixa a fila crescer sem fim e envia no máximo 50 por vez', async () => {
    const { envio, responder, listarEntregas } = abrirEnvio('semConexao');
    responder(500);
    await vi.waitFor(async () => {
      await envio.enviar();
      expect(listarEntregas().at(-1)).toBe(50);
    });
  });
});

describe('criarEntregaPelaRede', () => {
  const lote = { eventos: [criarEvento('e')] };

  it('sem endereço, o jogo não envia nada', () => {
    const envio = new EnvioDeEstatisticas(criarEntregaPelaRede(undefined));
    expect(envio.configurado).toBe(false);
  });

  it.each(['https://dados.exemplo', 'https://dados.exemplo/'])('envia para o mesmo lugar com o endereço %s', async endereco => {
    const buscar = vi.fn(async () => new Response(null, { status: 202 }));
    await criarEntregaPelaRede(endereco, buscar)?.({ eventos: [criarEvento('a')] });
    expect(buscar).toHaveBeenCalledWith('https://dados.exemplo/eventos', expect.anything());
  });

  it.each([[202, 'entregue'], [400, 'recusado'], [429, 'semConexao'], [500, 'semConexao']] as const)('entende a resposta %s como %s', async (status, estado) => {
    const buscar = vi.fn(async () => new Response(null, { status }));
    expect(await criarEntregaPelaRede('http://dados', buscar)?.(lote)).toBe(estado);
  });

  it('não leva cookie nem o endereço da página', async () => {
    const buscar = vi.fn(async (..._pedido: Parameters<typeof fetch>) => new Response(null, { status: 202 }));
    await criarEntregaPelaRede('http://dados', buscar)?.(lote);
    expect(buscar.mock.calls[0]?.[1]).toMatchObject({ credentials: 'omit', referrerPolicy: 'no-referrer' });
  });

  it('servidor desligado não atrapalha o jogo', async () => {
    const buscar = vi.fn(async () => { throw new TypeError('sem rede'); });
    expect(await criarEntregaPelaRede('http://dados', buscar)?.(lote)).toBe('semConexao');
  });
});
