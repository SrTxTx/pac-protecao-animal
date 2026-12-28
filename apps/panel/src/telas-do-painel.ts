import type { Indicadores } from '../../../packages/shared/src/indicadores.ts';
import { criarElemento } from './elementos';
import { calcularParteCerta, escreverNumero, escreverPorcentagem, explicarPrivacidade, montarQuadros } from './quadros';
import type { LinhaDoQuadro, Quadro } from './quadros';

export function criarTelaDosIndicadores(indicadores: Indicadores): readonly HTMLElement[] {
  const aviso = indicadores.origem === 'exemplo' ? [criarAviso('Dados de exemplo', 'Estes números foram inventados para mostrar o painel. Não são de pessoas de verdade.')] : [];
  if (!indicadores.geral) return [...aviso, criarEspera(indicadores)];
  const { geral, partidas } = indicadores;
  const numeros = criarElemento('dl', { classe: 'numeros' }, [
    criarNumero('Acerto de primeira', escreverPorcentagem(calcularParteCerta(geral)), 'principal'),
    criarNumero('Partidas', escreverNumero(partidas)),
    criarNumero('Perguntas respondidas', escreverNumero(geral.respostas))
  ]);
  return [...aviso, numeros, ...montarQuadros(indicadores).map(criarQuadro), criarElemento('p', { classe: 'rodape', texto: explicarPrivacidade() })];
}

export const criarTelaDeFalha = (): HTMLElement => criarAviso('Sem conexão com os dados', 'O servidor não respondeu. O painel tenta de novo sozinho em alguns segundos.');

function criarEspera({ partidas, partidasQueFaltam }: Indicadores): HTMLElement {
  const titulo = partidas ? 'Ainda são poucas partidas' : 'Nenhuma partida ainda';
  const falta = partidasQueFaltam === 1 ? 'Falta 1 partida' : `Faltam ${partidasQueFaltam} partidas`;
  return criarAviso(titulo, partidasQueFaltam ? `${falta} para os números aparecerem. Com pouca gente, seria possível descobrir quem respondeu.` : 'Os números aparecem assim que houver respostas novas suficientes.');
}

function criarAviso(titulo: string, texto: string): HTMLElement {
  return criarElemento('section', { classe: 'aviso' }, [criarElemento('h2', { texto: titulo }), criarElemento('p', { texto })]);
}

function criarNumero(rotulo: string, valor: string, classe = ''): HTMLElement {
  return criarElemento('div', { classe }, [criarElemento('dt', { texto: rotulo }), criarElemento('dd', { texto: valor })]);
}

function criarQuadro({ titulo, explicacao, colunas, linhas }: Quadro): HTMLElement {
  const conteudo = linhas.length
    ? criarElemento('table', {}, [
        criarElemento('thead', {}, [criarElemento('tr', {}, colunas.map(texto => { const coluna = criarElemento('th', { texto }); coluna.scope = 'col'; return coluna; }))]),
        criarElemento('tbody', {}, linhas.map(linha => criarLinha(linha, colunas)))
      ])
    : criarElemento('p', { classe: 'vazio', texto: 'Ainda não há partidas suficientes para este quadro.' });
  return criarElemento('section', { classe: 'quadro' }, [criarElemento('h2', { texto: titulo }), criarElemento('p', { texto: explicacao }), conteudo]);
}

function criarLinha({ nome, detalhe, parte, valor, outros }: LinhaDoQuadro, colunas: readonly string[]): HTMLElement {
  const cabeca = criarElemento('th', {}, [criarElemento('span', { texto: nome }), ...(detalhe ? [criarElemento('small', { texto: detalhe })] : [])]);
  cabeca.scope = 'row';
  const barra = criarElemento('span', { classe: 'barra' });
  barra.style.setProperty('--parte', String(parte));
  const medida = criarElemento('td', { classe: 'medida' }, [criarElemento('div', { classe: 'trilho' }, [barra, criarElemento('span', { classe: 'valor', texto: valor })])]);
  const restantes = outros.map((texto, indice) => {
    const celula = criarElemento('td', { classe: 'outro', texto });
    celula.dataset.coluna = colunas[indice + 2] ?? '';
    return celula;
  });
  return criarElemento('tr', {}, [cabeca, medida, ...restantes]);
}
