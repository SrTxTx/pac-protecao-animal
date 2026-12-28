import { describe, expect, it } from 'vitest';
import type { Ponto } from '../dominio/deslocamento';
import { Progresso } from '../dominio/progresso';
import { descreverObjetivo } from '../textos';
import { buscarZona, casosDisponiveis, comecaPeloCuidado, listarTodosOsCasos, zonas } from './biblioteca';
import casosJson from './casos.json';
import type { IdDaZona } from './esquema-da-zona';
import { esquemaCasos } from './esquemas';
import { definirObjetivo, localizarObjetivo, receberConviteDoObjetivo } from './objetivo';

const LIMITE_DO_LEMBRETE = 42;
const PEDIDO_INSEGURO = /\b(pegue|toque|segure|aproxime|chegue|entre no|entre na|corra|solte)\b/i;
const zonaIds = zonas.map(({ id }) => id);
const casosVistosDeCadaZona = casosDisponiveis.flatMap(({ id, zonaId, lembrete }) => zonaIds.map(zonaAtual => ({ casoId: id, zonaId, lembrete, zonaAtual })));
const paresDeZonas = zonaIds.flatMap(origem => zonaIds.filter(destino => destino !== origem).map(destino => ({ origem, destino })));

function atravessarPassagem(zonaAtual: IdDaZona, { x, y }: Ponto): IdDaZona {
  const passagem = buscarZona(zonaAtual).passagens.find(saida => x > saida.x && x < saida.x + saida.colunas && y > saida.y && y < saida.y + saida.linhas);
  if (!passagem) throw new Error(`O ponto ${x}, ${y} não fica em uma passagem de "${zonaAtual}"`);
  return passagem.destino;
}

function percorrerAte(origem: IdDaZona, destino: IdDaZona): IdDaZona {
  let zonaAtual = origem;
  for (let passo = 1; passo < zonas.length && zonaAtual !== destino; passo++) {
    zonaAtual = atravessarPassagem(zonaAtual, localizarObjetivo({ casoId: '', zonaId: destino, lembrete: '' }, zonaAtual));
  }
  return zonaAtual;
}

const trocarPrimeiroLembrete = (lembrete: string) => ({ ...casosJson, casos: casosJson.casos.map((caso, indice) => (indice === 0 ? { ...caso, lembrete } : caso)) });

describe('próximo objetivo', () => {
  it('segue a ordem dos casos e acaba depois do último', () => {
    const progresso = new Progresso();
    const ordem = listarTodosOsCasos().map(() => {
      const casoId = definirObjetivo(progresso)?.casoId ?? '';
      progresso.completar(casoId);
      return casoId;
    });
    expect(ordem).toEqual(listarTodosOsCasos());
    expect(definirObjetivo(progresso)).toBeUndefined();
  });

  it('continua no caso que foi descoberto, mas não concluído', () => {
    const progresso = new Progresso();
    progresso.descobrir('C01');
    expect(definirObjetivo(progresso)).toMatchObject({ casoId: 'C01', zonaId: 'centro' });
  });

  it('volta ao caso que ficou para trás', () => {
    const progresso = new Progresso();
    ['C01', 'C03', 'C04'].forEach(casoId => progresso.completar(casoId));
    expect(definirObjetivo(progresso)?.casoId).toBe('C02');
  });
});

describe('convite do rádio', () => {
  it('não anuncia nem gasta o convite de um caso que ainda não é o objetivo', () => {
    const progresso = new Progresso();
    expect(receberConviteDoObjetivo(progresso, 'C04')).toBe(false);
    ['C01', 'C02', 'C03'].forEach(casoId => progresso.completar(casoId));
    expect(receberConviteDoObjetivo(progresso, 'C04')).toBe(true);
  });

  it('anuncia o objetivo uma vez só', () => {
    const progresso = new Progresso();
    expect([1, 2].map(() => receberConviteDoObjetivo(progresso, 'C01'))).toEqual([true, false]);
  });
});

describe('lugar do objetivo', () => {
  it.each(casosVistosDeCadaZona)('$casoId visto da zona $zonaAtual fica dentro do mapa', ({ zonaAtual, ...objetivo }) => {
    const { colunas, linhas } = buscarZona(zonaAtual);
    const { x, y } = localizarObjetivo(objetivo, zonaAtual);
    expect(x > 0 && x < colunas && y > 0 && y < linhas).toBe(true);
  });

  it('na mesma área, é o ponto do caso', () => {
    const [ponto] = buscarZona('centro').pontosDeCaso;
    expect(localizarObjetivo({ casoId: 'C01', zonaId: 'centro', lembrete: '' }, 'centro')).toEqual({ x: ponto?.x, y: ponto?.y });
  });

  it.each(paresDeZonas)('quem segue as passagens de $origem chega a $destino', ({ origem, destino }) => {
    expect(percorrerAte(origem, destino)).toBe(destino);
  });
});

describe('lembrete do objetivo', () => {
  it.each(casosDisponiveis)('o lembrete de $id é curto e seguro', ({ lembrete }) => {
    expect(lembrete.length).toBeLessThanOrEqual(LIMITE_DO_LEMBRETE);
    expect(lembrete).not.toMatch(PEDIDO_INSEGURO);
  });

  it('nos casos de cuidado, pede para ajudar de longe', () => {
    casosDisponiveis.filter(comecaPeloCuidado).forEach(({ lembrete }) => expect(lembrete).toContain('Ajude de longe'));
  });

  it('nos casos de risco, pede para observar de longe', () => {
    casosDisponiveis.filter(({ tipo }) => tipo === 3).forEach(({ lembrete }) => expect(lembrete).toContain('Observe de longe'));
  });

  it('o esquema recusa um lembrete vazio ou maior que o limite', () => {
    expect(esquemaCasos.safeParse(trocarPrimeiroLembrete('a'.repeat(LIMITE_DO_LEMBRETE))).success).toBe(true);
    expect(esquemaCasos.safeParse(trocarPrimeiroLembrete('a'.repeat(LIMITE_DO_LEMBRETE + 1))).success).toBe(false);
    expect(esquemaCasos.safeParse(trocarPrimeiroLembrete('')).success).toBe(false);
  });

  it('diz para que área ir só quando o caso fica em outra', () => {
    expect(descreverObjetivo('Ajude o cão')).toBe('Ajude o cão');
    expect(descreverObjetivo('Ajude o cão', 'Centro')).toBe('Vá para: Centro. Ajude o cão');
  });
});
