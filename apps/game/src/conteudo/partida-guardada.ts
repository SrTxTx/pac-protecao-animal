import { z } from 'zod';
import type { RegistroDoProgresso } from '../dominio/progresso';
import { casosDisponiveis, moradores } from './biblioteca';
import { idDaZona } from './esquema-da-zona';

const VERSAO_DA_PARTIDA = 1;
const ids = z.array(z.string());

const esquemaDaPartida = z.object({
  versao: z.literal(VERSAO_DA_PARTIDA),
  zonaAtual: idDaZona,
  posicaoNoMapa: z.object({ x: z.number(), y: z.number() }).nullable(),
  apresentacaoVista: z.boolean(),
  conhecidos: ids,
  amigos: ids,
  resgatados: ids.default([]),
  comFamilia: ids,
  convites: ids,
  patinhas: z.record(z.string(), z.number().int().nonnegative()),
  fichas: z.record(z.string(), z.enum(['descoberta', 'completa'])),
  respostas: z.record(z.string(), z.boolean()).default({})
});

export function escreverPartida(registro: RegistroDoProgresso): string {
  return JSON.stringify({ versao: VERSAO_DA_PARTIDA, ...registro });
}

export function lerPartida(texto: string): RegistroDoProgresso | undefined {
  const { data: partida } = esquemaDaPartida.safeParse(interpretar(texto));
  return partida && retirarQuemSaiuDoJogo(partida);
}

function interpretar(texto: string): unknown {
  try {
    return JSON.parse(texto);
  } catch {
    return undefined;
  }
}

function retirarQuemSaiuDoJogo(registro: RegistroDoProgresso): RegistroDoProgresso {
  const existeMorador = (moradorId: string): boolean => moradores.animais.some(({ id }) => id === moradorId);
  const existeCaso = (casoId: string): boolean => casosDisponiveis.some(({ id }) => id === casoId);
  return {
    ...registro,
    conhecidos: registro.conhecidos.filter(existeMorador),
    resgatados: [...new Set([...registro.comFamilia, ...registro.resgatados])].filter(existeMorador),
    comFamilia: registro.comFamilia.filter(existeMorador),
    fichas: Object.fromEntries(Object.entries(registro.fichas).filter(([casoId]) => existeCaso(casoId)))
  };
}
