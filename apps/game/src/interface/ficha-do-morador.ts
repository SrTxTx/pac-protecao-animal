import { moradores } from '../conteudo/biblioteca';
import type { Morador } from '../conteudo/esquemas';
import type { Progresso } from '../dominio/progresso';
import { aconselhar, contarConhecidos, contarFamilias, contarOndeEsta, contarResgates, creditarFonte, descreverMorador, descreverSituacao, ensinarGuardaResponsavel, explicarCuidado, explicarProximoPasso, TEXTOS_DOS_MORADORES } from '../textos-dos-moradores';
import { criarElemento } from './elementos';
import { criarImagensDoMorador } from './imagens-do-morador';
import { criarItemDoCatalogo, criarItemOculto } from './item-do-catalogo';
import type { AbrirFicha } from './item-do-catalogo';

const total = moradores.animais.length;

export function criarFichaDoMorador(morador: Morador, progresso: Progresso): HTMLElement {
  const naFeira = progresso.foiResgatado(morador.id);
  return criarElemento('div', { classe: 'ficha morador' }, [
    ...apresentarMorador(morador, naFeira),
    criarElemento('p', { classe: 'proximo-passo', texto: explicarProximoPasso(morador, progresso) }),
    criarElemento('p', { classe: 'subtitulo', texto: naFeira ? TEXTOS_DOS_MORADORES.naFeira : TEXTOS_DOS_MORADORES.naRua })
  ]);
}

export function criarFichaDeConsulta(morador: Morador, progresso: Progresso): HTMLElement {
  return criarElemento('div', { classe: 'ficha morador' }, [
    ...apresentarMorador(morador, progresso.foiResgatado(morador.id)),
    criarElemento('p', { classe: 'proximo-passo', texto: contarOndeEsta(morador, progresso) }),
    criarElemento('p', { classe: 'guarda-responsavel', texto: ensinarGuardaResponsavel(morador) })
  ]);
}

export function criarListaDeMoradores(progresso: Progresso, abrirFicha: AbrirFicha): HTMLElement {
  return criarElemento('section', { classe: 'moradores' }, [
    criarElemento('h2', { texto: TEXTOS_DOS_MORADORES.titulo }),
    criarElemento('p', { classe: 'subtitulo', texto: `${contarConhecidos(progresso.contarConhecidos(), total)}. ${contarResgates(progresso.contarResgatados(), total)}. ${contarFamilias(progresso.contarAdotados())}. ${TEXTOS_DOS_MORADORES.convite}` }),
    criarElemento('ul', {}, moradores.animais.map(morador => criarItemDoMorador(morador, progresso, abrirFicha))),
    criarElemento('p', { texto: `${TEXTOS_DOS_MORADORES.naVidaReal} ${TEXTOS_DOS_MORADORES.adotar}` }),
    criarElemento('p', { classe: 'subtitulo', texto: creditarFonte(moradores.fonte, moradores.consultadaEm) })
  ]);
}

function apresentarMorador(morador: Morador, naFeira: boolean): HTMLElement[] {
  const { nome, temperamento, cuidado } = morador;
  const explicacao = explicarCuidado(morador);
  return [
    criarElemento('h2', { texto: nome }),
    criarElemento('p', { classe: 'subtitulo', texto: descreverMorador(morador) }),
    criarImagensDoMorador(morador),
    criarElemento('p', { classe: 'temperamento', texto: `${temperamento}${cuidado ? ` · ${cuidado}` : ''}` }),
    criarElemento('p', { texto: aconselhar(morador, naFeira) }),
    ...(explicacao ? [criarElemento('p', { texto: explicacao })] : [])
  ];
}

function criarItemDoMorador(morador: Morador, progresso: Progresso, abrirFicha: AbrirFicha): HTMLElement {
  if (!progresso.conhece(morador.id)) return criarItemOculto(TEXTOS_DOS_MORADORES.comoDescobrir);
  const item = {
    animal: morador,
    situacao: descreverSituacao(morador, progresso),
    comFamilia: progresso.temFamilia(morador.id),
    criarFicha: () => criarFichaDeConsulta(morador, progresso)
  };
  return criarItemDoCatalogo(item, abrirFicha);
}
