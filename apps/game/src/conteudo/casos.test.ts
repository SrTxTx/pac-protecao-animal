import { describe, expect, it } from 'vitest';
import { Progresso } from '../dominio/progresso';
import { TEXTOS } from '../textos';
import { buscarAnimal, buscarCaso, buscarCasoDeCuidado, buscarCasoDeDecisao, buscarCasoDeRisco, buscarSinal, buscarZona, casosDisponiveis, comecaPeloCuidado, listarCasosDaZona, montarRegras, moradores, totalDeCasosPrevistos, zonas } from './biblioteca';
import { explicarAcao } from './feedback';
import { indicarProximaZona } from './proximo-caso';

const ZONAS_COM_CASOS = ['centro', 'bairro', 'beira', 'industrial'] as const;
const CASOS_COM_DECISAO = casosDisponiveis.filter(caso => caso.tipo !== 1);

describe.each(casosDisponiveis)('caso $id', caso => {
  it('tem animal, ponto no mapa da zona e lugar no acolhimento', () => {
    expect(buscarAnimal(caso.animalId).nome).toBeTruthy();
    expect(buscarZona(caso.zonaId).pontosDeCaso.filter(({ casoId }) => casoId === caso.id)).toHaveLength(1);
    expect(zonas.flatMap(({ acolhidos }) => acolhidos).filter(({ casoId }) => casoId === caso.id)).toHaveLength(1);
  });

  it('é marcado como fictício na ficha', () => {
    expect(buscarAnimal(caso.animalId).fonteCaso).toBe('Caso criado para o jogo');
  });

  it('só abre na cena do seu tipo', () => {
    const abrir = { 1: buscarCasoDeCuidado, 2: buscarCasoDeDecisao, 3: buscarCasoDeRisco, 4: buscarCasoDeDecisao };
    const errada = comecaPeloCuidado(caso) ? buscarCasoDeRisco : buscarCasoDeCuidado;
    expect(abrir[caso.tipo](caso.id).id).toBe(caso.id);
    expect(() => errada(caso.id)).toThrow();
  });
});

it.each(CASOS_COM_DECISAO)('no caso $id cada resposta explica a consequência', ({ id }) => {
  const caso = buscarCaso(id);
  const decisoes = [...('decisoes' in caso ? caso.decisoes : []), ...('reacao' in caso ? caso.reacao.decisoes : [])];
  expect(decisoes.every(({ mensagem }) => mensagem.length > 20)).toBe(true);
});

it.each(ZONAS_COM_CASOS)('a zona %s tem três casos', zonaId => {
  expect(listarCasosDaZona(zonaId)).toHaveLength(3);
});

it('cada caso usa um animal real que não aparece também na rua', () => {
  const escalados = casosDisponiveis.map(({ animalId }) => buscarAnimal(animalId).moradorId);
  expect(new Set(escalados).size).toBe(casosDisponiveis.length);
  escalados.forEach(moradorId => expect(moradores.animais.some(({ id }) => id === moradorId)).toBe(false));
  expect(TEXTOS.apresentacao.join(' ')).toContain(`${moradores.animais.length} animais`);
});

it('os casos de cuidado têm regras de comportamento', () => {
  casosDisponiveis.filter(comecaPeloCuidado).forEach(({ id }) => expect(montarRegras(buscarCasoDeCuidado(id)).medoInicial).toBeGreaterThan(0));
});

it('o animal dócil perdoa um erro com uma explicação própria', () => {
  const [docil, arisco] = ['dócil', 'arisco'].map(comportamento => explicarAcao('insegura', 'tentarPegar', 'relaxado', comportamento));
  expect(docil).toContain('perdoou');
  expect(arisco).toContain('fugiu');
});

it('a pista do gato fala do corpo do gato', () => {
  expect(buscarSinal('relaxado', 'Gato').pistas.rabo).not.toBe(buscarSinal('relaxado', 'Cão').pistas.rabo);
  expect(buscarSinal('relaxado', 'Gato').pistas.corpo).toBe(buscarSinal('relaxado', 'Cão').pistas.corpo);
});

it('quem termina uma zona descobre onde estão os próximos casos', () => {
  const progresso = new Progresso();
  listarCasosDaZona('centro').forEach(casoId => progresso.completar(casoId));
  expect(indicarProximaZona(progresso)).toContain('Bairro');
  listarCasosDaZona('bairro').forEach(casoId => progresso.completar(casoId));
  expect(indicarProximaZona(progresso)).toContain('Beira do rio');
  listarCasosDaZona('beira').forEach(casoId => progresso.completar(casoId));
  expect(indicarProximaZona(progresso)).toContain('Área industrial');
  listarCasosDaZona('industrial').forEach(casoId => progresso.completar(casoId));
  expect(indicarProximaZona(progresso)).toBe(TEXTOS.proximaZona);
});

it('todos os casos previstos já podem ser jogados', () => {
  expect(casosDisponiveis).toHaveLength(totalDeCasosPrevistos);
});

it('no caso C11 um ponto que está certo não apaga os sinais', () => {
  const caso = buscarCaso('C11');
  const respostas = 'pontos' in caso ? Object.fromEntries(caso.pontos.map(({ id, respostaCerta }) => [id, respostaCerta])) : {};
  expect(respostas).toMatchObject({ agua: 'comum', corpo: 'sinal', comida: 'sinal', cama: 'sinal' });
});

it('no caso C12 o cão mostra medo e, depois, ameaça', () => {
  expect(buscarCasoDeRisco('C12').leituras.map(id => buscarSinal(id).sentimento)).toEqual(['medo', 'ameaca']);
});
