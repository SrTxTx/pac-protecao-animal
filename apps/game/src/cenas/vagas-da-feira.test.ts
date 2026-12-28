import { describe, expect, it } from 'vitest';
import { moradores, zonas } from '../conteudo/biblioteca';
import { distanciaEntre, estaLivre, mover } from '../dominio/deslocamento';
import type { Ponto } from '../dominio/deslocamento';
import { localizarNoPercurso, medirPercurso } from '../dominio/percurso';
import { emPixels, montarTerreno } from './terreno-do-mapa';
import { cercar, listarVagas } from './vagas-da-feira';

const PASSO = 8;
const DIRECOES: readonly Ponto[] = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }];
const ALCANCE = 68;
const ENTRE_VAGAS = 30;
const [zona, ...outras] = zonas.filter(({ feira }) => feira);
if (!zona?.feira) throw new Error('Nenhuma zona tem feira de adoção');
const { entrada, cercados } = zona.feira;
const terreno = montarTerreno(zona);

function andarDe(partida: Ponto): readonly Ponto[] {
  const fila = [partida];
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

it('a feira de adoção é um lugar só, no Centro', () => {
  expect([zona.id, outras]).toEqual(['centro', []]);
});

it('há um cercado para cada espécie que precisa de resgate', () => {
  expect(new Set(cercados.map(({ especie }) => especie))).toEqual(new Set(moradores.animais.map(({ especie }) => especie)));
});

describe.each(cercados)('cercado: $especie', cercado => {
  const vagas = listarVagas(cercado);
  const dentro = cercar(cercado, terreno);

  it('todas as vagas ficam livres e separadas', () => {
    const vizinhas = vagas.flatMap((vaga, indice) => vagas.slice(indice + 1).map(outra => distanciaEntre(vaga, outra)));
    expect(vagas.every(vaga => estaLivre(vaga, terreno) && estaLivre(vaga, dentro))).toBe(true);
    expect(Math.min(...vizinhas)).toBeGreaterThan(ENTRE_VAGAS);
  });

  it('dá para entrar pelo portão e visitar cada animal', () => {
    const lugares = andarDe(emPixels(entrada));
    vagas.forEach(vaga => expect(lugares.some(lugar => distanciaEntre(lugar, vaga) < ALCANCE / 2)).toBe(true));
  });

  it('a família entra e sai pelo portão, sem atravessar a cerca', () => {
    const caminho = cercado.entrada.map(emPixels);
    const total = medirPercurso(caminho);
    for (let percorrido = 0; percorrido <= total; percorrido += PASSO) expect(estaLivre(localizarNoPercurso(caminho, percorrido).lugar, terreno)).toBe(true);
  });

  it('nenhum animal consegue sair do cercado', () => {
    const [vaga] = vagas;
    DIRECOES.forEach(direcao => {
      let lugar = vaga ?? emPixels(entrada);
      for (let passo = 0; passo < 200; passo++) lugar = mover(lugar, direcao, PASSO, dentro);
      expect(estaLivre(lugar, dentro)).toBe(true);
    });
  });
});
