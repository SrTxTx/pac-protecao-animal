import { listarCuidados } from '../../game/src/conteudo/cuidados-de-saude';
import { criarBotao, criarElemento, obterElemento } from '../../game/src/interface/elementos';
import { criarRetratoVivo } from '../../game/src/interface/retrato';
import { buscarAnimal, conferidoEm } from './acervo';
import type { AnimalParaAdocao } from './acervo';
import { criarFotosDaFicha } from './fotos-da-ficha';
import { criarEnderecoParaDivulgar } from './paginas-dos-animais';

const ROTA_DO_ANIMAL = /^#animal\/([a-z0-9-]+)$/;
const WHATSAPP_DA_FUJAMA = '5547992582618';
const SEM_ANIMAL = '#animais';

export const lerRota = (rota: string): AnimalParaAdocao | undefined => buscarAnimal(ROTA_DO_ANIMAL.exec(rota)?.[1] ?? '');

export function criarEnderecoDoWhatsApp({ nome, especie }: Pick<AnimalParaAdocao, 'nome' | 'especie'>): string {
  const mensagem = `Olá! Vi ${nome} (${especie.toLowerCase()}) para adoção e quero saber mais.`;
  return `https://wa.me/${WHATSAPP_DA_FUJAMA}?text=${encodeURIComponent(mensagem)}`;
}

export function abrirFichasPeloEndereco(): void {
  const janela = obterElemento('ficha');
  if (!(janela instanceof HTMLDialogElement)) throw new Error('#ficha precisa ser um dialog');
  const acompanharRota = (): void => {
    const animal = lerRota(window.location.hash);
    if (!animal) return janela.close();
    janela.replaceChildren(...criarFicha(animal, () => janela.close()));
    janela.setAttribute('aria-label', `Ficha de ${animal.nome}`);
    if (!janela.open) janela.showModal();
    janela.scrollTop = 0;
  };
  janela.addEventListener('close', () => { if (lerRota(window.location.hash)) window.history.replaceState(null, '', SEM_ANIMAL); });
  janela.addEventListener('click', ({ target }) => { if (target === janela) janela.close(); });
  window.addEventListener('hashchange', acompanharRota);
  acompanharRota();
}

function criarFicha(animal: AnimalParaAdocao, fechar: () => void): readonly HTMLElement[] {
  const { nome, temperamento, descricao } = animal;
  const botaoDeFechar = Object.assign(criarBotao('Fechar', fechar), { className: 'fechar' });
  return [
    criarElemento('div', { classe: 'imagens' }, [...criarFotosDaFicha(animal), ...criarDesenho(animal)]),
    criarElemento('div', { classe: 'dados' }, [
      criarElemento('h2', { texto: nome }),
      criarElemento('p', { classe: 'jeito', texto: `${temperamento}.` }),
      ...(descricao ? [criarElemento('p', { classe: 'descricao', texto: descricao })] : []),
      criarMedidas(animal),
      ...criarCuidado(animal),
      criarAcoes(animal),
      criarElemento('p', { classe: 'nota', texto: `${descreverOrigem(animal)} Confirme com a equipe, porque a situação pode mudar.` })
    ]),
    botaoDeFechar
  ];
}

function criarDesenho({ nome, corpo }: AnimalParaAdocao): readonly HTMLElement[] {
  if (!corpo) return [];
  return [criarElemento('figure', { classe: 'desenho' }, [criarRetratoVivo(corpo), criarElemento('figcaption', { texto: `${nome} no jogo` })])];
}

const descreverOrigem = ({ cadastradoEm }: AnimalParaAdocao): string =>
  (cadastradoEm ? `Cadastrado pela equipe em ${cadastradoEm}.` : `Disponível na página da FUJAMA em ${conferidoEm}.`);

function criarCuidado(animal: AnimalParaAdocao): readonly HTMLElement[] {
  const cuidados = listarCuidados(animal);
  if (cuidados.length === 0) return [];
  const entender = Object.assign(criarElemento('a', { texto: 'Entenda o que isso significa' }), { href: '#cuidados' });
  return [criarElemento('p', { classe: 'cuidado' }, [criarElemento('span', { texto: 'Cuidado de saúde:' }), criarElemento('strong', { texto: cuidados.map(({ rotulo }) => rotulo).join(' · ') }), entender])];
}

function criarMedidas({ especie, sexo, idade, peso, porte }: AnimalParaAdocao): HTMLElement {
  const medidas = [['Espécie', especie], ['Sexo', sexo], ['Idade', idade], ['Peso', `${peso.toLocaleString('pt-BR')} kg`], ['Porte', porte]] as const;
  return criarElemento('dl', { classe: 'medidas' }, medidas.map(([termo, valor]) => criarElemento('div', {}, [criarElemento('dt', { texto: termo }), criarElemento('dd', { texto: valor })])));
}

function criarAcoes(animal: AnimalParaAdocao): HTMLElement {
  const conversa = Object.assign(criarElemento('a', { classe: 'botao', texto: 'Perguntar no WhatsApp' }), { href: criarEnderecoDoWhatsApp(animal), target: '_blank', rel: 'noopener' });
  const divulgar = criarBotao('Divulgar', () => void divulgarAnimal(animal, divulgar));
  divulgar.className = 'botao claro';
  return criarElemento('div', { classe: 'acoes' }, [conversa, divulgar]);
}

async function divulgarAnimal({ id, nome }: AnimalParaAdocao, botao: HTMLButtonElement): Promise<void> {
  const endereco = criarEnderecoParaDivulgar(id, window.location.href);
  const convite = { title: nome, text: `${nome} espera uma família na FUJAMA, em Jaraguá do Sul.`, url: endereco };
  try {
    if (navigator.share) return await navigator.share(convite);
    await navigator.clipboard.writeText(`${convite.text} ${endereco}`);
    botao.textContent = 'Texto copiado';
  } catch (erro) {
    if (erro instanceof DOMException && erro.name === 'AbortError') return;
    botao.textContent = 'Copie o endereço da página';
  }
}
