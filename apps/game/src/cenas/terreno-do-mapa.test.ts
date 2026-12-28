import { describe, expect, it } from 'vitest';
import { buscarMorador, moradores, zonas } from '../conteudo/biblioteca';
import type { Zona } from '../conteudo/esquema-da-zona';
import { distanciaEntre, estaLivre, mover } from '../dominio/deslocamento';
import type { Ponto } from '../dominio/deslocamento';
import { areaEmPixels, emPixels, montarTerreno, montarTerrenoDosAnimais } from './terreno-do-mapa';

const PASSO = 8;
const ALCANCE = 68;
const DISTANCIA_ENTRE_ANIMAIS = 300;
const DIRECOES: readonly Ponto[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];

function listarLugaresAlcancaveis(zona: Zona, partida: Ponto): readonly Ponto[] {
  const terreno = montarTerreno(zona);
  const fila = [emPixels(partida)];
  const visitados = new Set<string>();
  for (const lugar of fila)
    for (const direcao of DIRECOES) {
      const destino = mover(lugar, direcao, PASSO, terreno);
      const chave = `${Math.round(destino.x)},${Math.round(destino.y)}`;
      if (visitados.has(chave)) continue;
      visitados.add(chave);
      fila.push(destino);
    }
  return fila;
}

describe.each(zonas)('$nome', zona => {
  const alcancaveis = listarLugaresAlcancaveis(zona, zona.inicio);
  const podeAlcancar = (ponto: Ponto): boolean => alcancaveis.some(lugar => distanciaEntre(lugar, emPixels(ponto)) < ALCANCE);
  const chegadas = zonas.flatMap(({ passagens }) => passagens.filter(({ destino }) => destino === zona.id));

  it.each([...zona.pontosDeCaso, ...zona.acolhidos])('dá para chegar andando até o animal do caso $casoId em $x, $y', ponto => {
    expect(podeAlcancar(ponto)).toBe(true);
  });

  it.each(zona.lugares)('dá para chegar andando até $nome', lugar => {
    expect(podeAlcancar(lugar)).toBe(true);
  });

  it.each(zona.moradores)('dá para chegar andando até $id, que tem espaço para passear', ({ x, y }) => {
    const casa = emPixels({ x, y });
    const passeio = montarTerrenoDosAnimais(zona);
    expect(podeAlcancar({ x, y })).toBe(true);
    expect(DIRECOES.some(direcao => mover(casa, direcao, PASSO, passeio) !== casa)).toBe(true);
  });

  it('os animais ficam bem espalhados', () => {
    const casas = zona.moradores.map(emPixels);
    const vizinhos = casas.flatMap((casa, indice) => casas.slice(indice + 1).map(outra => distanciaEntre(casa, outra)));
    expect(Math.min(...vizinhos)).toBeGreaterThan(DISTANCIA_ENTRE_ANIMAIS);
  });

  it.each(zona.passagens)('dá para sair a pé para $destino', passagem => {
    const { x, y, largura, altura } = areaEmPixels(passagem);
    expect(alcancaveis.some(lugar => lugar.x >= x && lugar.x <= x + largura && lugar.y >= y && lugar.y <= y + altura)).toBe(true);
  });

  it.each(chegadas)('quem chega em $chegada.x, $chegada.y consegue andar pela área', ({ chegada }) => {
    expect(estaLivre(emPixels(chegada), montarTerreno(zona))).toBe(true);
    expect(listarLugaresAlcancaveis(zona, chegada).length).toBeGreaterThan(1000);
  });
});

it('cada animal da página de adoção mora em uma única área', () => {
  const espalhados = zonas.flatMap(zona => zona.moradores.map(({ id }) => buscarMorador(id).id));
  expect([...espalhados].sort()).toEqual(moradores.animais.map(({ id }) => id).sort());
});
