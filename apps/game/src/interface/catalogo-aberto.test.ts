import { beforeEach, describe, expect, it, vi } from 'vitest';
import { buscarAnimal, buscarCaso, buscarMorador, casosDisponiveis } from '../conteudo/biblioteca';
import { Progresso } from '../dominio/progresso';
import { buscarSituacaoReal } from '../conteudo/vida-real';
import { apresentarAnimalDeVerdade } from '../textos-dos-moradores';
import { abrirCatalogo } from './catalogo-aberto';
import { Janela } from './janela';
import { ElementoDeTeste, paginaDeTeste } from './pagina-de-teste';

vi.mock('./retrato', () => ({ criarRetrato: () => new ElementoDeTeste('canvas'), criarRetratoVivo: () => new ElementoDeTeste('canvas') }));
vi.mock('./selo', () => ({ desenharSelo: () => new ElementoDeTeste('canvas') }));
vi.stubGlobal('document', paginaDeTeste);
vi.stubGlobal('HTMLElement', ElementoDeTeste);

const CASO = buscarCaso('C01');
const ANIMAL_DO_CASO = buscarAnimal(CASO.animalId);

describe('catálogo aberto', () => {
  let container: ElementoDeTeste;
  let progresso: Progresso;
  let fechado: boolean;

  beforeEach(() => {
    container = new ElementoDeTeste('div');
    container.hidden = true;
    progresso = new Progresso();
    fechado = false;
  });

  const abrir = (): void => void abrirCatalogo(new Janela(container as unknown as HTMLElement), progresso).then(() => { fechado = true; });
  const buscarBotao = (rotulo: string): ElementoDeTeste => {
    const botao = container.buscarPorTag('button').find(({ textContent, atributos }) => textContent === rotulo || atributos.get('aria-label')?.startsWith(`${rotulo},`));
    if (!botao) throw new Error(`Botão "${rotulo}" não está na janela`);
    return botao;
  };

  it('não abre quem ainda não foi encontrado, mas diz como descobrir', () => {
    abrir();
    expect(container.buscarPorTag('button').map(({ textContent }) => textContent)).toEqual(['Fechar']);
    expect(container.lerTexto()).toContain('Procure pela cidade');
    expect(container.lerTexto()).toContain('Siga o rádio');
  });

  it('abre a ficha do animal e volta ao mesmo lugar do catálogo', () => {
    progresso.conhecer('safira');
    abrir();
    const catalogo = container.firstElementChild;
    if (catalogo) catalogo.scrollTop = 640;
    const item = buscarBotao('Safira');
    item.disparar('click');
    expect(container.lerTexto()).toContain('ainda está na rua');
    expect(container.lerTexto()).toContain('Guarda responsável');
    expect(container.lerTexto()).not.toContain('Próximo passo');
    expect(buscarBotao('Voltar ao catálogo').dataset).toHaveProperty('cancelar');
    buscarBotao('Voltar ao catálogo').disparar('click');
    expect(container.firstElementChild).toBe(catalogo);
    expect(catalogo?.scrollTop).toBe(640);
    expect(paginaDeTeste.emFoco).toBe(item);
  });

  it('continua podendo ser fechado depois de visitar uma ficha', async () => {
    progresso.conhecer('safira');
    abrir();
    buscarBotao('Safira').disparar('click');
    buscarBotao('Voltar ao catálogo').disparar('click');
    buscarBotao('Fechar').disparar('click');
    await Promise.resolve();
    await Promise.resolve();
    expect(container.hidden).toBe(true);
    await vi.waitFor(() => expect(fechado).toBe(true));
  });

  it('não entrega a resposta de um caso que ainda não terminou', () => {
    progresso.descobrir(CASO.id);
    abrir();
    buscarBotao(ANIMAL_DO_CASO.nome).disparar('click');
    expect(container.lerTexto()).toContain(CASO.convite);
    expect(container.lerTexto()).toContain('existe de verdade');
    expect(container.buscarPorTag('img')).toHaveLength(1);
    [ANIMAL_DO_CASO.decisaoSegura, ANIMAL_DO_CASO.historia, ANIMAL_DO_CASO.evitou, ANIMAL_DO_CASO.acolhimento].forEach(resposta => expect(container.lerTexto()).not.toContain(resposta));
  });

  it('mostra tudo na ficha de um caso completo', () => {
    progresso.completar(CASO.id);
    abrir();
    buscarBotao(ANIMAL_DO_CASO.nome).disparar('click');
    [ANIMAL_DO_CASO.decisaoSegura, ANIMAL_DO_CASO.acolhimento, 'Guarda responsável'].forEach(trecho => expect(container.lerTexto()).toContain(trecho));
  });

  it.each(casosDisponiveis)('$id apresenta o animal de verdade antes do que aconteceu no jogo', ({ id, animalId }) => {
    const animal = buscarAnimal(animalId);
    const morador = buscarMorador(animal.moradorId);
    progresso.completar(id);
    abrir();
    buscarBotao(animal.nome).disparar('click');
    const texto = container.lerTexto();
    expect(container.buscarPorTag('img')[0]).toMatchObject({ src: `/fotos/${morador.id}.jpg` });
    const apresentacao = apresentarAnimalDeVerdade(morador, buscarSituacaoReal(morador.id));
    expect(texto).toContain(apresentacao);
    expect(texto.indexOf(apresentacao)).toBeLessThan(texto.indexOf(animal.historia));
    expect(texto).toMatch(/O que aconteceu no jogo/);
  });

  it('tira a foto da ficha quando ela não carrega e mantém o desenho', () => {
    const { foto, id, nome } = buscarMorador('safira');
    progresso.conhecer(id);
    abrir();
    buscarBotao(nome).disparar('click');
    const [imagem] = container.buscarPorTag('img');
    expect(imagem).toMatchObject({ alt: 'Foto de Safira, cadela', loading: 'eager', src: `/fotos/${foto}` });
    imagem?.disparar('error');
    expect(container.buscarPorTag('img')).toHaveLength(0);
    expect(container.buscarPorTag('canvas')).toHaveLength(1);
  });
});
