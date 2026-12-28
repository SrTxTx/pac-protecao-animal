import type { EventoDeAprendizagem } from '../../../packages/shared/src/evento-de-aprendizagem.ts';
import { MINIMO_DE_PARTIDAS_POR_GRUPO } from '../../../packages/shared/src/indicadores.ts';
import type { AcertoDePrimeira, ErroFrequente, IndicadorDaIdade, IndicadorDoCaso, Indicadores, IndicadorDoTema, OrigemDosDados, UltimoCaso } from '../../../packages/shared/src/indicadores.ts';

type Eventos = readonly EventoDeAprendizagem[];

const MAXIMO_DE_ERROS_NA_LISTA = 8;

export function calcularIndicadores(eventos: Eventos, origem: OrigemDosDados): Indicadores {
  const primeiras = eventos.filter(({ tentativa }) => tentativa === 1);
  const partidas = contarPartidas(eventos);
  const geral = medirAcertos(primeiras);
  return {
    origem, partidas,
    partidasQueFaltam: Math.max(0, MINIMO_DE_PARTIDAS_POR_GRUPO - partidas),
    geral: temGenteSuficiente(geral) ? geral : null,
    porTema: resumirPorTema(primeiras),
    porCaso: resumirPorCaso(primeiras),
    porIdade: resumirPorIdade(primeiras),
    errosFrequentes: listarErrosFrequentes(primeiras),
    ultimosCasos: contarUltimosCasos(eventos)
  };
}

export function esconderGruposPequenos<Grupo extends { readonly partidas: number }>(grupos: readonly Grupo[]): readonly Grupo[] {
  const visiveis = grupos.filter(temGenteSuficiente);
  if (grupos.length - visiveis.length !== 1) return visiveis;
  const menor = visiveis.toSorted((um, outro) => um.partidas - outro.partidas)[0];
  return visiveis.filter(grupo => grupo !== menor);
}

const temGenteSuficiente = ({ partidas }: { readonly partidas: number }): boolean => partidas >= MINIMO_DE_PARTIDAS_POR_GRUPO;
const contarPartidas = (eventos: Eventos): number => new Set(eventos.map(({ sessaoId }) => sessaoId)).size;

function medirAcertos(primeiras: Eventos): AcertoDePrimeira {
  return { partidas: contarPartidas(primeiras), respostas: primeiras.length, acertosDePrimeira: primeiras.filter(({ correta }) => correta).length };
}

function agrupar<Chave>(eventos: Eventos, escolherChave: (evento: EventoDeAprendizagem) => Chave): readonly (readonly [Chave, Eventos])[] {
  return [...Map.groupBy(eventos, escolherChave)];
}

function resumirPorTema(primeiras: Eventos): readonly IndicadorDoTema[] {
  return agrupar(primeiras, ({ tema }) => tema).map(([tema, doTema]) => ({ tema, ...medirAcertos(doTema) })).filter(temGenteSuficiente);
}

function resumirPorCaso(primeiras: Eventos): readonly IndicadorDoCaso[] {
  return agrupar(primeiras, ({ casoId }) => casoId)
    .map(([casoId, doCaso]) => ({ casoId, ...medirAcertos(doCaso), tempoMedianoMs: calcularMediana(doCaso.map(({ tempoDecisaoMs }) => tempoDecisaoMs)) }))
    .filter(temGenteSuficiente)
    .toSorted((um, outro) => um.casoId.localeCompare(outro.casoId));
}

function resumirPorIdade(primeiras: Eventos): readonly IndicadorDaIdade[] {
  return esconderGruposPequenos(agrupar(primeiras, ({ faixa }) => faixa ?? 'naoInformada').map(([faixa, daFaixa]) => ({ faixa, ...medirAcertos(daFaixa) })));
}

function listarErrosFrequentes(primeiras: Eventos): readonly ErroFrequente[] {
  return agrupar(primeiras, ({ casoId, tema, item }) => [casoId, tema, item].join('/'))
    .flatMap(([, daPergunta]) => resumirErrosDaPergunta(daPergunta))
    .filter(temGenteSuficiente)
    .toSorted((um, outro) => outro.partidas / outro.partidasQueResponderam - um.partidas / um.partidasQueResponderam)
    .slice(0, MAXIMO_DE_ERROS_NA_LISTA);
}

function resumirErrosDaPergunta(daPergunta: Eventos): readonly ErroFrequente[] {
  const partidasQueResponderam = contarPartidas(daPergunta);
  return agrupar(daPergunta.filter(({ correta }) => !correta), ({ acaoEscolhida }) => acaoEscolhida).flatMap(([acaoEscolhida, erros]) =>
    erros.slice(0, 1).map(({ casoId, tema, item }) => ({ casoId, tema, item, acaoEscolhida, partidas: contarPartidas(erros), partidasQueResponderam }))
  );
}

function contarUltimosCasos(eventos: Eventos): readonly UltimoCaso[] {
  const ultimoDeCadaPartida = [...new Map(eventos.map(evento => [evento.sessaoId, evento])).values()];
  return esconderGruposPequenos(agrupar(ultimoDeCadaPartida, ({ casoId }) => casoId).map(([casoId, partidas]) => ({ casoId, partidas: partidas.length })))
    .toSorted((um, outro) => um.casoId.localeCompare(outro.casoId));
}

function calcularMediana(numeros: readonly number[]): number {
  const emOrdem = numeros.toSorted((um, outro) => um - outro);
  const meio = emOrdem.length / 2;
  return Math.round(((emOrdem[Math.ceil(meio) - 1] ?? 0) + (emOrdem[Math.floor(meio)] ?? 0)) / 2);
}
