import { describe, expect, it } from 'vitest';
import { Progresso } from '../dominio/progresso';
import type { RegistroDoProgresso } from '../dominio/progresso';
import { moradores } from './biblioteca';
import { escreverPartida, lerPartida } from './partida-guardada';

const [primeiro, segundo] = moradores.animais.map(({ id }) => id) as [string, string];
const REGISTRO: RegistroDoProgresso = {
  zonaAtual: 'bairro', posicaoNoMapa: { x: 300.5, y: 200 }, apresentacaoVista: true,
  conhecidos: [primeiro, segundo], amigos: [primeiro, segundo], resgatados: [primeiro, segundo], comFamilia: [primeiro], convites: ['C01'],
  patinhas: { C01: 6 }, fichas: { C01: 'completa', C02: 'descoberta' }, respostas: { 'calma/C01/cuidado': true }
};

function lerCom(mudanca: Readonly<Record<string, unknown>>): RegistroDoProgresso | undefined {
  return lerPartida(JSON.stringify({ ...JSON.parse(escreverPartida(REGISTRO)), ...mudanca }));
}

describe('partida guardada', () => {
  it('lê de volta exatamente o que escreveu', () => {
    const progresso = new Progresso();
    progresso.retomar(lerPartida(escreverPartida(REGISTRO)) ?? new Progresso().registrar());
    expect(progresso.registrar()).toEqual(REGISTRO);
  });

  it.each(['', 'não é json', '{}', 'null', '[]'])('ignora texto estragado: "%s"', texto => {
    expect(lerPartida(texto)).toBeUndefined();
  });

  it.each([{ versao: 2 }, { zonaAtual: 'praia' }, { posicaoNoMapa: { x: 'a', y: 1 } }, { patinhas: { C01: -1 } }, { fichas: { C01: 'perdida' } }, { resgatados: [7] }])('ignora partida com valor impossível: %o', mudanca => {
    expect(lerCom(mudanca)).toBeUndefined();
  });

  it('aceita a partida guardada antes de existir o resgate', () => {
    const { resgatados: _resgatados, ...antiga } = { versao: 1, ...REGISTRO };
    expect(lerPartida(JSON.stringify({ ...antiga, passeando: [segundo] }))).toMatchObject({ amigos: [primeiro, segundo], resgatados: [primeiro], comFamilia: [primeiro] });
  });

  it('aceita a partida guardada antes de existir o relatório', () => {
    const { respostas: _respostas, ...antiga } = { versao: 1, ...REGISTRO };
    expect(lerPartida(JSON.stringify(antiga))).toMatchObject({ fichas: REGISTRO.fichas, respostas: {} });
  });

  it('esquece o resgate de um animal da rua que passou a viver um caso', () => {
    expect(lerCom({ conhecidos: ['marisa', primeiro], resgatados: ['marisa', primeiro], comFamilia: ['marisa'] })).toMatchObject({ conhecidos: [primeiro], resgatados: [primeiro], comFamilia: [] });
  });

  it('esquece animais e casos que saíram do jogo, sem perder o resto', () => {
    const lida = lerCom({ conhecidos: [primeiro, 'saiu'], comFamilia: ['saiu', primeiro], resgatados: ['saiu', segundo], fichas: { C01: 'completa', C99: 'completa' } });
    expect(lida).toMatchObject({ zonaAtual: 'bairro', conhecidos: [primeiro], comFamilia: [primeiro], resgatados: [primeiro, segundo], fichas: { C01: 'completa' } });
    expect(Object.keys(lida?.fichas ?? {})).toEqual(['C01']);
  });
});
