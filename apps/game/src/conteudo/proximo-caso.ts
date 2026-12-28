import type { Progresso } from '../dominio/progresso';
import { convidarParaZona, TEXTOS } from '../textos';
import { buscarZona } from './biblioteca';
import { definirObjetivo } from './objetivo';

export function indicarProximaZona(progresso: Progresso): string {
  const objetivo = definirObjetivo(progresso);
  return objetivo ? convidarParaZona(buscarZona(objetivo.zonaId).nome) : TEXTOS.proximaZona;
}
