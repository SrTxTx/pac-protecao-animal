import { moradores } from '../conteudo/biblioteca';
import type { Encerramento } from '../conteudo/encerramento';
import type { Progresso } from '../dominio/progresso';
import { resumirPorTema } from '../dominio/relatorio';
import type { ResumoDoTema } from '../dominio/relatorio';
import { avisarConferencia, contarAcertos, contarConquistas, TEMAS_DO_RELATORIO, TEXTOS } from '../textos';
import { criarElemento } from './elementos';
import { desenharCodigoQr } from './imagem-do-qr';
import { desenharSelo } from './selo';

export function criarTelaDoSeloFinal(progresso: Progresso): HTMLElement {
  const resgatados = progresso.contarResgatados();
  const conquistas = contarConquistas(progresso.contarCompletas(), progresso.contarPatinhas(), resgatados, progresso.contarAdotados());
  return criarElemento('div', { classe: 'selo' }, [
    desenharSelo('final'),
    criarElemento('h2', { texto: TEXTOS.seloFinal }),
    criarElemento('p', { texto: TEXTOS.seloFinalGanho }),
    criarElemento('ul', { classe: 'conquistas' }, conquistas.map(texto => criarElemento('li', { texto }))),
    criarElemento('p', { classe: 'subtitulo', texto: resgatados < moradores.animais.length ? TEXTOS.aindaHaPerdidos : TEXTOS.todosResgatados })
  ]);
}

export function criarRelatorio(progresso: Progresso): HTMLElement {
  return criarElemento('div', { classe: 'relatorio' }, [
    criarElemento('h2', { texto: TEXTOS.relatorio }),
    criarElemento('p', { classe: 'subtitulo', texto: TEXTOS.comoLerORelatorio }),
    criarElemento('ul', {}, resumirPorTema(progresso.listarPrimeirasRespostas()).map(criarLinhaDoTema))
  ]);
}

function criarLinhaDoTema(resumo: ResumoDoTema): HTMLElement {
  const { nome, lembrete } = TEMAS_DO_RELATORIO[resumo.tema];
  const preenchimento = criarElemento('div', { classe: 'confianca' });
  preenchimento.style.width = `${resumo.total ? (resumo.dePrimeira / resumo.total) * 100 : 0}%`;
  return criarElemento('li', {}, [
    criarElemento('strong', { texto: nome }),
    criarElemento('span', { texto: contarAcertos(resumo) }),
    criarElemento('div', { classe: 'trilho' }, [preenchimento]),
    criarElemento('p', { texto: lembrete })
  ]);
}

export function criarTelaDeAjuda({ canais, formasDeAjudar, pagina, conferidoEm }: Encerramento): HTMLElement {
  return criarElemento('div', { classe: 'ajuda' }, [
    criarElemento('h2', { texto: TEXTOS.comoAjudar }),
    criarElemento('p', { classe: 'aviso', texto: TEXTOS.avisoDoCanal }),
    criarElemento('dl', {}, canais.flatMap(({ assunto, contato, detalhe }) => criarItem(assunto, contato, detalhe))),
    criarElemento('p', { classe: 'aviso', texto: TEXTOS.animaisDeVerdade }),
    criarElemento('div', { classe: 'pagina' }, [
      desenharCodigoQr(pagina.endereco, pagina.rotulo),
      criarElemento('p', { texto: TEXTOS.apontarACamera }, [criarLink(pagina)])
    ]),
    criarElemento('p', { classe: 'subtitulo', texto: avisarConferencia(conferidoEm) }),
    criarElemento('h3', { texto: TEXTOS.outrasFormas }),
    criarElemento('dl', {}, formasDeAjudar.flatMap(({ nome, texto }) => criarItem(nome, texto)))
  ]);
}

function criarItem(termo: string, ...descricoes: readonly string[]): HTMLElement[] {
  return [criarElemento('dt', { texto: termo }), ...descricoes.map(texto => criarElemento('dd', { texto }))];
}

function criarLink({ rotulo, endereco }: Encerramento['pagina']): HTMLAnchorElement {
  const link = criarElemento('a', { texto: rotulo });
  Object.assign(link, { href: endereco, target: '_blank', rel: 'noopener noreferrer' });
  return link;
}
