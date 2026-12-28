import { describe, expect, it } from 'vitest';
import { DesafioDeCarinho } from './carinho';
import { SEM_DIRECAO, VETORES } from './comando';
import type { ComandoDoJogador } from './comando';
import { converterEmPatinhas, criarDesafio } from './desafios';
import type { Desafio } from './desafios';
import type { Ponto } from './deslocamento';
import { DesafioDeEquilibrio } from './equilibrio';
import { DesafioDeEscudo } from './escudo';
import { DesafioDeFolhas, QUINTAL } from './folhas';
import { DesafioDeMelodia } from './melodia';
import { DesafioDeRitmo } from './ritmo';
import { RodizioDeDesafios } from './rodizio-de-desafios';

const QUADRO = 16;
const LIMITE_DE_QUADROS = 6000;
const RODADAS = [0, 1, 2, 3, 4, 5];
const PARADO: ComandoDoJogador = { segurando: false, direcao: SEM_DIRECAO };
const SEGURANDO: ComandoDoJogador = { segurando: true, direcao: SEM_DIRECAO };
const ir = (direcao: Ponto): ComandoDoJogador => ({ segurando: false, direcao });

function jogar<Tipo extends Desafio>(desafio: Tipo, decidir: (desafio: Tipo, quadro: number) => ComandoDoJogador): Tipo {
  for (let quadro = 0; quadro < LIMITE_DE_QUADROS && !desafio.concluido; quadro++) desafio.avancar(QUADRO, decidir(desafio, quadro));
  expect(desafio.concluido).toBe(true);
  return desafio;
}

const patinhas = (desafio: Desafio): number => converterEmPatinhas(desafio.nota);

function baterNoRitmo({ esperandoComecar, batidas, tempo }: DesafioDeRitmo, quadro: number): ComandoDoJogador {
  if (esperandoComecar) return quadro % 2 ? SEGURANDO : PARADO;
  return batidas.some(({ situacao, instante }) => situacao === 'chegando' && Math.abs(instante - tempo) < 60) ? SEGURANDO : PARADO;
}

function repetirMelodia({ ouvindo, notas, respondidas }: DesafioDeMelodia, quadro: number): ComandoDoJogador {
  const nota = notas[respondidas];
  return ouvindo || !nota || quadro % 12 > 5 ? PARADO : ir(VETORES[nota]);
}

function seguirBarulhos({ barulhos }: DesafioDeEscudo): ComandoDoJogador {
  const proximo = barulhos.find(({ situacao }) => situacao === 'vindo');
  return ir(VETORES[proximo?.origem ?? 'cima']);
}

function contrabalancar({ inclinacao, vento, esperandoComecar }: DesafioDeEquilibrio): ComandoDoJogador {
  const tendencia = inclinacao + vento * 0.15;
  if (esperandoComecar) return ir(VETORES.direita);
  return Math.abs(tendencia) < 0.06 ? PARADO : ir({ x: -Math.sign(tendencia), y: 0 });
}

function respeitarAnimal({ humor }: DesafioDeCarinho): ComandoDoJogador {
  if (humor === 'pausa') return PARADO;
  return ir(humor === 'cheirando' ? VETORES.direita : VETORES.baixo);
}

function procurarAbertura({ tigela, folhas }: DesafioDeFolhas): ComandoDoJogador {
  const coluna = folhas.filter(({ x }) => x < tigela.x + 7).reduce((atual, folha) => Math.min(atual, folha.coluna), Infinity);
  const alturas = [3, ...folhas.filter(folha => folha.coluna === coluna).map(({ y }) => y).sort((a, b) => a - b), QUINTAL.altura];
  const vaos = alturas.slice(1).map((y, indice) => ({ meio: (y + (alturas[indice] ?? 0)) / 2, tamanho: y - (alturas[indice] ?? 0) }));
  const maior = vaos.reduce((melhor, vao) => (vao.tamanho > melhor.tamanho ? vao : melhor), { meio: tigela.y, tamanho: 0 });
  const desvio = maior.meio - tigela.y;
  const proxima = Math.max(-Infinity, ...folhas.filter(folha => folha.coluna === coluna).map(({ x }) => x));
  const encostado = tigela.x - proxima < 12;
  if (Math.abs(desvio) > 4 && encostado) return ir({ x: 0, y: Math.sign(desvio) });
  return ir({ x: -1, y: Math.abs(desvio) > 1 ? Math.sign(desvio) : 0 });
}

describe('desafios variados', () => {
  it.each(RODADAS)('na variação %i, quem joga bem ganha três patinhas em todos', rodada => {
    expect(patinhas(jogar(new DesafioDeRitmo(rodada), baterNoRitmo))).toBe(3);
    expect(patinhas(jogar(new DesafioDeMelodia(rodada), repetirMelodia))).toBe(3);
    expect(patinhas(jogar(new DesafioDeEscudo(rodada), seguirBarulhos))).toBe(3);
    expect(patinhas(jogar(new DesafioDeEquilibrio(rodada), contrabalancar))).toBe(3);
    expect(patinhas(jogar(new DesafioDeFolhas(rodada), procurarAbertura))).toBe(3);
  });

  it('dá menos patinhas a quem joga sem prestar atenção', () => {
    expect(patinhas(jogar(new DesafioDeRitmo(), (_, quadro) => (quadro === 1 ? SEGURANDO : PARADO)))).toBe(1);
    expect(patinhas(jogar(new DesafioDeEscudo(), () => ir(VETORES.cima)))).toBe(1);
    expect(patinhas(jogar(new DesafioDeEquilibrio(), (_, quadro) => (quadro === 0 ? ir(VETORES.direita) : PARADO)))).toBeLessThan(3);
    expect(patinhas(jogar(new DesafioDeFolhas(), () => ir(VETORES.esquerda)))).toBeLessThan(3);
  });

  it('dá três patinhas a quem deixa cheirar, faz carinho e respeita as pausas', () => {
    expect(patinhas(jogar(new DesafioDeCarinho(), respeitarAnimal))).toBe(3);
  });

  it('conta incômodo quando a mão insiste durante a pausa', () => {
    const desafio = new DesafioDeCarinho();
    for (let quadro = 0; quadro < LIMITE_DE_QUADROS && desafio.humor !== 'pausa'; quadro++) desafio.avancar(QUADRO, respeitarAnimal(desafio));
    for (let quadro = 0; quadro < 120; quadro++) desafio.avancar(QUADRO, ir(VETORES.baixo));
    expect(desafio).toMatchObject({ humor: 'pausa', erros: 1 });
  });

  it('toca a melodia de novo depois de um erro', () => {
    const desafio = new DesafioDeMelodia();
    while (desafio.ouvindo) desafio.avancar(QUADRO, PARADO);
    const errada = desafio.notas[0] === 'cima' ? 'baixo' : 'cima';
    desafio.avancar(QUADRO, ir(VETORES[errada]));
    expect(desafio).toMatchObject({ erros: 1, ouvindo: true, fase: 0 });
  });

  it.each(['ritmo', 'melodia', 'escudo', 'equilibrio', 'folhas', 'carinho'] as const)('%s espera o jogador, sem perder por demora', tipo => {
    const desafio = criarDesafio(tipo, 0);
    for (let quadro = 0; quadro < LIMITE_DE_QUADROS; quadro++) desafio.avancar(QUADRO, PARADO);
    expect(desafio).toMatchObject({ concluido: false, erros: 0 });
  });
});

describe('rodízio de desafios', () => {
  it('não repete o último desafio quando há outra opção', () => {
    const rodizio = new RodizioDeDesafios(() => 0);
    const tipos = Array.from({ length: 6 }, () => rodizio.escolher(['voz', 'melodia'])?.tipo);
    expect(tipos).toEqual(['voz', 'melodia', 'voz', 'melodia', 'voz', 'melodia']);
  });

  it('muda a variação a cada vez que o mesmo desafio volta', () => {
    const rodizio = new RodizioDeDesafios(() => 0);
    expect([rodizio.escolher(['esquiva']), rodizio.escolher(['esquiva'])].map(escolha => escolha?.rodada)).toEqual([0, 1]);
  });

  it('não escolhe nada quando a ação não tem desafio', () => {
    expect(new RodizioDeDesafios().escolher([])).toBeUndefined();
  });
});
