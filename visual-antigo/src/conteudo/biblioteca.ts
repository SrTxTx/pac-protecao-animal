import type { RegrasDoCaso } from '../dominio/cuidado-a-distancia';
import acoesJson from './acoes.json';
import animaisJson from './animais.json';
import casosJson from './casos.json';
import centroJson from './centro.json';
import { esquemaAcoes, esquemaAnimais, esquemaCasos, esquemaPerfis, esquemaSinais, esquemaZona } from './esquemas';
import type { Acao, Animal, Caso, Sinal } from './esquemas';
import perfisJson from './perfis.json';
import sinaisJson from './sinais.json';

const perfis = esquemaPerfis.parse(perfisJson);
const animais = esquemaAnimais.parse(animaisJson);
const regrasDosSinais = esquemaSinais.parse(sinaisJson);
const catalogoDeCasos = esquemaCasos.parse(casosJson);

export const acoesDeCuidado = esquemaAcoes.parse(acoesJson);
export const zonaCentro = esquemaZona.parse(centroJson);
export const totalDeCasosPrevistos = catalogoDeCasos.totalPrevisto;
export const casosDisponiveis: readonly Caso[] = catalogoDeCasos.casos;

export function buscarCaso(casoId: string): Caso {
  const caso = catalogoDeCasos.casos.find(({ id }) => id === casoId);
  if (!caso) throw new Error(`Caso "${casoId}" não existe em casos.json`);
  return caso;
}

export function buscarAnimal(animalId: string): Animal {
  const animal = animais.find(({ id }) => id === animalId);
  if (!animal) throw new Error(`Animal "${animalId}" não existe em animais.json`);
  return animal;
}

export function buscarAcao(acaoId: string): Acao {
  const acao = acoesDeCuidado.find(({ id }) => id === acaoId);
  if (!acao) throw new Error(`Ação "${acaoId}" não existe em acoes.json`);
  return acao;
}

export function buscarSinal(sinalId: string): Sinal {
  const sinal = regrasDosSinais.sinais.find(({ id }) => id === sinalId);
  if (!sinal) throw new Error(`Sinal "${sinalId}" não existe em sinais.json`);
  return sinal;
}

export function montarRegras(caso: Caso): RegrasDoCaso {
  const { comportamento } = buscarAnimal(caso.animalId);
  const perfil = perfis[comportamento];
  if (!perfil) throw new Error(`Perfil "${comportamento}" não existe em perfis.json`);
  return { ...perfil, ...regrasDosSinais, acoes: acoesDeCuidado, confiancaAlvo: caso.confiancaAlvo };
}
