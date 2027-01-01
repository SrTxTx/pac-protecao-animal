import { moradores } from '../conteudo/biblioteca';
import type { Morador } from '../conteudo/esquemas';
import { buscarSituacaoReal } from '../conteudo/vida-real';
import type { Progresso } from '../dominio/progresso';
import { aconselhar, contarAdocaoReal, contarConhecidos, contarFamilias, contarOndeEsta, contarResgates, creditarFonte, descreverMorador, descreverSituacao, ensinarGuardaResponsavel, explicarProximoPasso, resumirVidaReal, TEXTOS_DOS_MORADORES } from '../textos-dos-moradores';
import { criarCuidados, explicarCuidados } from './cuidados-do-morador';
import { criarElemento } from './elementos';
import { criarImagensDoMorador } from './imagens-do-morador';
import { criarCabecalhoDaColecao, criarFaltantes, criarItemDoCatalogo } from './item-do-catalogo';
import type { AbrirFicha } from './item-do-catalogo';

const total = moradores.animais.length;
const foiAdotadoDeVerdade = ({ id }: Morador): boolean => buscarSituacaoReal(id) === 'adotado';

export function criarFichaDoMorador(morador: Morador, progresso: Progresso): HTMLElement {
  const naFeira = progresso.foiResgatado(morador.id);
  return criarElemento('div', { classe: 'ficha morador' }, [
    ...apresentarMorador(morador, naFeira),
    criarElemento('p', { classe: 'proximo-passo', texto: explicarProximoPasso(morador, progresso) }),
    criarElemento('p', { classe: 'subtitulo', texto: naFeira ? TEXTOS_DOS_MORADORES.naFeira : TEXTOS_DOS_MORADORES.naRua }),
    ...criarCuidados(morador)
  ]);
}

export function criarFichaDeConsulta(morador: Morador, progresso: Progresso): HTMLElement {
  return criarElemento('div', { classe: 'ficha morador' }, [
    ...apresentarMorador(morador, progresso.foiResgatado(morador.id)),
    ...criarCuidados(morador),
    criarElemento('p', { classe: 'proximo-passo', texto: contarOndeEsta(morador, progresso) }),
    criarElemento('p', { classe: 'guarda-responsavel', texto: ensinarGuardaResponsavel(morador) })
  ]);
}

export function criarListaDeMoradores(progresso: Progresso, abrirFicha: AbrirFicha): HTMLElement {
  const conhecidos = moradores.animais.filter(({ id }) => progresso.conhece(id));
  return criarElemento('section', { classe: 'moradores colecao' }, [
    criarCabecalhoDaColecao(TEXTOS_DOS_MORADORES.titulo, contarConhecidos(conhecidos.length, total), conhecidos.length / total),
    criarElemento('p', { classe: 'subtitulo', texto: `${contarResgates(progresso.contarResgatados(), total)}. ${contarFamilias(progresso.contarAdotados())}. ${TEXTOS_DOS_MORADORES.convite}` }),
    criarElemento('ul', {}, conhecidos.map(morador => criarItemDoMorador(morador, progresso, abrirFicha))),
    ...criarFaltantes(total - conhecidos.length, TEXTOS_DOS_MORADORES.comoDescobrir),
    criarElemento('p', { texto: `${resumirVidaReal(moradores.animais.filter(foiAdotadoDeVerdade).length)} ${TEXTOS_DOS_MORADORES.adotar}` }),
    explicarCuidados(),
    criarElemento('p', { classe: 'subtitulo', texto: creditarFonte(moradores.fonte, moradores.consultadaEm) })
  ]);
}

function apresentarMorador(morador: Morador, naFeira: boolean): HTMLElement[] {
  const { nome, temperamento } = morador;
  return [
    criarElemento('h2', { texto: nome }),
    criarElemento('p', { classe: 'subtitulo', texto: descreverMorador(morador) }),
    criarImagensDoMorador(morador),
    ...(foiAdotadoDeVerdade(morador) ? [criarElemento('p', { classe: 'animal-de-verdade', texto: `Na vida real: ${contarAdocaoReal(morador)}` })] : []),
    criarElemento('p', { classe: 'temperamento', texto: temperamento }),
    criarElemento('p', { texto: aconselhar(morador, naFeira) })
  ];
}

function criarItemDoMorador(morador: Morador, progresso: Progresso, abrirFicha: AbrirFicha): HTMLElement {
  const item = {
    animal: morador,
    situacao: descreverSituacao(morador, progresso),
    ...(progresso.temFamilia(morador.id) ? { realce: 'familia' as const } : {}),
    criarFicha: () => criarFichaDeConsulta(morador, progresso)
  };
  return criarItemDoCatalogo(item, abrirFicha);
}
