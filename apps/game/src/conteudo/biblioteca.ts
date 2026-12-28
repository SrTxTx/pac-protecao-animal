import type { RegrasDoCaso } from '../dominio/cuidado-a-distancia';
import acoesJson from './acoes.json';
import animaisJson from './animais.json';
import bairroJson from './bairro.json';
import beiraJson from './beira-do-rio.json';
import casosJson from './casos.json';
import centroJson from './centro.json';
import { esquemaZona } from './esquema-da-zona';
import type { IdDaZona, Zona } from './esquema-da-zona';
import { esquemaAcoes, esquemaAnimais, esquemaCasos, esquemaMoradores, esquemaPerfis, esquemaSinais } from './esquemas';
import type { Acao, Animal, Caso, CasoDeCuidado, CasoDeDecisao, CasoDeRisco, Morador, PapelNoCaso, Perfil, Sinal } from './esquemas';
import industrialJson from './industrial.json';
import moradoresJson from './moradores.json';
import perfisJson from './perfis.json';
import sinaisJson from './sinais.json';

const perfis = esquemaPerfis.parse(perfisJson);
const acervo = esquemaMoradores.parse(moradoresJson);
const animais: readonly Animal[] = esquemaAnimais.parse(animaisJson).map(escalarMorador);
const escalados = new Set(animais.map(({ moradorId }) => moradorId));
const regrasDosSinais = esquemaSinais.parse(sinaisJson);
const catalogoDeCasos = esquemaCasos.parse(casosJson);

export const acoesDeCuidado = esquemaAcoes.parse(acoesJson);
export const zonas: readonly Zona[] = [centroJson, beiraJson, industrialJson, bairroJson].map(json => esquemaZona.parse(json));
export const moradores = { ...acervo, animais: acervo.animais.filter(({ id }) => !escalados.has(id)) };
export const { versaoConteudo } = catalogoDeCasos;
export const totalDeCasosPrevistos = catalogoDeCasos.totalPrevisto;
export const casosDisponiveis: readonly Caso[] = catalogoDeCasos.casos;

export function buscarZona(zonaId: IdDaZona): Zona {
  const zona = zonas.find(({ id }) => id === zonaId);
  if (!zona) throw new Error(`Zona "${zonaId}" não existe na pasta conteudo`);
  return zona;
}

export function buscarMorador(moradorId: string): Morador {
  const morador = acervo.animais.find(({ id }) => id === moradorId);
  if (!morador) throw new Error(`Animal "${moradorId}" não existe em moradores.json`);
  return morador;
}

export function buscarCaso(casoId: string): Caso {
  const caso = catalogoDeCasos.casos.find(({ id }) => id === casoId);
  if (!caso) throw new Error(`Caso "${casoId}" não existe em casos.json`);
  return caso;
}

export function buscarCasoDeCuidado(casoId: string): CasoDeCuidado {
  const caso = buscarCaso(casoId);
  if (caso.tipo === 1) return caso;
  if (caso.tipo === 4 && caso.primeiroContato) return { ...caso, ...caso.primeiroContato };
  throw new Error(`Caso "${casoId}" não tem cuidado à distância`);
}

export function comecaPeloCuidado(caso: Caso): boolean {
  return caso.tipo === 1 || (caso.tipo === 4 && caso.primeiroContato !== undefined);
}

export function buscarCasoDeDecisao(casoId: string): CasoDeDecisao {
  const caso = buscarCaso(casoId);
  if (caso.tipo === 1 || caso.tipo === 3) throw new Error(`Caso "${casoId}" não é de decisão`);
  return caso;
}

export function buscarCasoDeRisco(casoId: string): CasoDeRisco {
  const caso = buscarCaso(casoId);
  if (caso.tipo !== 3) throw new Error(`Caso "${casoId}" não é de animal perigoso`);
  return caso;
}

export const listarTodosOsCasos = (): readonly string[] => casosDisponiveis.map(({ id }) => id);
export const listarCasosDaZona = (zonaId: string): readonly string[] => casosDisponiveis.filter(caso => caso.zonaId === zonaId).map(({ id }) => id);

export function buscarAnimal(animalId: string): Animal {
  const animal = animais.find(({ id }) => id === animalId);
  if (!animal) throw new Error(`Animal "${animalId}" não existe em animais.json`);
  return animal;
}

function escalarMorador(papel: PapelNoCaso): Animal {
  const { nome, especie, porte, visual } = buscarMorador(papel.moradorId);
  return { ...papel, nome, especie, porte, visual: { ...visual, ...papel.visualNoCaso } };
}

export function vestirParaAcolhimento(animal: Animal): Animal {
  if (!animal.visualNoAcolhimento) return animal;
  const { visual } = buscarMorador(animal.moradorId);
  return { ...animal, id: `${animal.id}-no-acolhimento`, visual: { ...visual, ...animal.visualNoAcolhimento } };
}

export function buscarAcao(acaoId: string): Acao {
  const acao = acoesDeCuidado.find(({ id }) => id === acaoId);
  if (!acao) throw new Error(`Ação "${acaoId}" não existe em acoes.json`);
  return acao;
}

export function buscarSinal(sinalId: string, especie: Animal['especie'] = 'Cão'): Sinal {
  const sinal = regrasDosSinais.sinais.find(({ id }) => id === sinalId);
  if (!sinal) throw new Error(`Sinal "${sinalId}" não existe em sinais.json`);
  return especie === 'Gato' ? { ...sinal, pistas: { ...sinal.pistas, ...sinal.pistasDoGato } } : sinal;
}

export function buscarPerfil(comportamento: string): Perfil {
  const perfil = perfis[comportamento];
  if (!perfil) throw new Error(`Perfil "${comportamento}" não existe em perfis.json`);
  return perfil;
}

export function montarRegras(caso: CasoDeCuidado): RegrasDoCaso {
  const perfil = buscarPerfil(buscarAnimal(caso.animalId).comportamento);
  return {
    ...regrasDosSinais, ...perfil,
    distancias: perfil.distancias ?? regrasDosSinais.distancias, sinalAposErro: perfil.sinalAposErro ?? regrasDosSinais.sinalAposErro,
    acoes: acoesDeCuidado, confiancaAlvo: caso.confiancaAlvo, agua: caso.agua
  };
}
