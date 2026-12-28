import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BancoDeEventos } from './banco-de-eventos.ts';
import { criarPartidasDeExemplo } from './partidas-de-exemplo.ts';
import { criarServidor } from './servidor.ts';
import type { RegistroDoServidor } from './servidor.ts';

const SO_NESTE_COMPUTADOR = '127.0.0.1';
const PORTA = Number(process.env.PORTA_DOS_DADOS ?? 3333);
const ENDERECOS_DO_JOGO = (process.env.ENDERECOS_DO_JOGO ?? 'http://localhost:5173,http://localhost:4173').split(',');

const anotar = (registro: RegistroDoServidor): void => console.log(JSON.stringify({ quando: new Date().toISOString(), ...registro }));

function abrirBanco(comExemplo: boolean): BancoDeEventos {
  const pasta = process.env.PASTA_DOS_DADOS ?? fileURLToPath(new URL('../dados/', import.meta.url));
  mkdirSync(pasta, { recursive: true });
  const banco = new BancoDeEventos(comExemplo ? ':memory:' : `${pasta}/partidas.sqlite`);
  if (comExemplo) banco.guardar(criarPartidasDeExemplo());
  return banco;
}

const comExemplo = process.argv.includes('exemplo');
const servidor = criarServidor({
  eventos: abrirBanco(comExemplo),
  origemDosDados: comExemplo ? 'exemplo' : 'partidas',
  enderecosDoJogo: ENDERECOS_DO_JOGO,
  pastaDoPainel: fileURLToPath(new URL('../../panel/dist', import.meta.url)),
  anotar
});
servidor.listen(PORTA, SO_NESTE_COMPUTADOR, () => anotar({ nivel: 'info', evento: 'painel-aberto', endereco: `http://localhost:${PORTA}` }));
