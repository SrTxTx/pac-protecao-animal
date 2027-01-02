import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BancoDeEventos } from './banco-de-eventos.ts';
import { criarPartidasDeExemplo } from './partidas-de-exemplo.ts';
import { ARQUIVO_DAS_PARTIDAS, PASTA_BAIXADA_DO_SERVIDOR, PASTA_DESTE_COMPUTADOR } from './pastas-dos-dados.ts';
import { criarServidor } from './servidor.ts';
import type { RegistroDoServidor } from './servidor.ts';

type Modo = 'partidas' | 'exemplo' | 'resultados';

const SO_NESTE_COMPUTADOR = '127.0.0.1';
const PORTA = Number(process.env.PORTA_DOS_DADOS ?? 3333);
const PEDIDOS_POR_MINUTO = process.env.PEDIDOS_POR_MINUTO ? Number(process.env.PEDIDOS_POR_MINUTO) : undefined;
const ENDERECOS_DO_JOGO = (process.env.ENDERECOS_DO_JOGO ?? 'http://localhost:5173,http://localhost:4173').split(',');

const anotar = (registro: RegistroDoServidor): void => console.log(JSON.stringify({ quando: new Date().toISOString(), ...registro }));

function escolherModo([pedido]: readonly string[]): Modo {
  return pedido === 'exemplo' || pedido === 'resultados' ? pedido : 'partidas';
}

function abrirBanco(modo: Modo): BancoDeEventos {
  if (modo === 'exemplo') return abrirExemplo();
  const pasta = modo === 'resultados' ? PASTA_BAIXADA_DO_SERVIDOR : PASTA_DESTE_COMPUTADOR;
  const arquivo = `${pasta}/${ARQUIVO_DAS_PARTIDAS}`;
  if (modo === 'resultados' && !existsSync(arquivo)) throw new Error('Nenhum resultado baixado. Rode antes o comando baixar.');
  mkdirSync(pasta, { recursive: true });
  return new BancoDeEventos(arquivo);
}

function abrirExemplo(): BancoDeEventos {
  const banco = new BancoDeEventos(':memory:');
  banco.guardar(criarPartidasDeExemplo());
  return banco;
}

const modo = escolherModo(process.argv.slice(2));
const servidor = criarServidor({
  eventos: abrirBanco(modo),
  origemDosDados: modo === 'exemplo' ? 'exemplo' : 'partidas',
  enderecosDoJogo: modo === 'resultados' ? [] : ENDERECOS_DO_JOGO,
  pastaDoPainel: fileURLToPath(new URL('../../panel/dist', import.meta.url)),
  pedidosPorMinuto: PEDIDOS_POR_MINUTO,
  atrasDoCaddy: process.env.ATRAS_DO_CADDY === 'sim',
  anotar
});
servidor.listen(PORTA, SO_NESTE_COMPUTADOR, () => anotar({ nivel: 'info', evento: 'servidor-aberto', endereco: `http://localhost:${PORTA}` }));
