import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Readable } from 'node:stream';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BancoDeEventos } from './banco-de-eventos.ts';
import { guardarCopia, montarComandoDeAcesso } from './copia-do-servidor.ts';
import { criarPartidasDeTeste } from './evento-de-teste.ts';

const AGORA = new Date('2027-03-01T12:30:00.000Z');
let servidor: string;
let computador: string;

const receber = (conteudo: Buffer, codigo = 0) => ({ conteudo: Readable.from([conteudo]), codigoDeSaida: Promise.resolve(codigo) });
const copiarDoServidor = (): Buffer =>
  execFileSync(process.execPath, [join(import.meta.dirname, 'copiar-partidas.ts')], { env: { ...process.env, PASTA_DOS_DADOS: servidor }, stdio: ['ignore', 'pipe', 'ignore'] });

beforeEach(() => {
  servidor = mkdtempSync(join(tmpdir(), 'pac-servidor-'));
  computador = mkdtempSync(join(tmpdir(), 'pac-computador-'));
});

afterEach(() => [servidor, computador].forEach(pasta => rmSync(pasta, { recursive: true, force: true })));

describe('cópia das respostas do servidor', () => {
  it('traz as respostas com o servidor ainda ligado e guarda uma cópia com a data', async () => {
    const ligado = new BancoDeEventos(join(servidor, 'partidas.sqlite'));
    const eventos = criarPartidasDeTeste(4);
    ligado.guardar(eventos);
    expect(await guardarCopia(receber(copiarDoServidor()), computador, AGORA)).toBe(eventos.length);
    ligado.fechar();
    const baixado = new BancoDeEventos(join(computador, 'partidas.sqlite'));
    expect(baixado.listar()).toEqual(eventos);
    baixado.fechar();
    expect(readdirSync(join(computador, 'copias'))).toEqual(['partidas-2027-03-01T12-30-00-000Z.sqlite']);
  });

  it.each([
    ['a conexão cai', Buffer.alloc(0), 255],
    ['chega outra coisa no lugar das respostas', Buffer.from('sudo: pac-copiar: command not found'.repeat(40)), 0]
  ])('mantém o que já estava no computador quando %s', async (_motivo, conteudo, codigo) => {
    const guardado = join(computador, 'partidas.sqlite');
    writeFileSync(guardado, 'anterior');
    await expect(guardarCopia(receber(conteudo, codigo), computador, AGORA)).rejects.toThrow('Nada foi trocado');
    expect(readFileSync(guardado, 'utf8')).toBe('anterior');
    expect(existsSync(join(computador, 'copias', 'incompleta.sqlite'))).toBe(false);
  });
});

describe('montarComandoDeAcesso', () => {
  it('entra como ubuntu e pede a cópia', () => {
    expect(montarComandoDeAcesso({ endereco: '203.0.113.10', chave: 'minha.key' }).slice(-3)).toEqual(['ubuntu@203.0.113.10', 'sudo', 'pac-copiar']);
  });

  it.each(['-oProxyCommand=calc', '203.0.113.10; rm', ''])('recusa o endereço "%s"', endereco => {
    expect(() => montarComandoDeAcesso({ endereco, chave: 'minha.key' })).toThrow('endereço');
  });
});
