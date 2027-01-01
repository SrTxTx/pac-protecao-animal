import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import encerramento from '../../game/src/conteudo/encerramento.json';
import { animais, moradoresDaFujama } from './acervo';
import { criarEnderecoDoWhatsApp, lerRota } from './ficha';

const pagina = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const lerTelefones = (texto: string): readonly string[] => texto.match(/\(47\) \d{4,5}-\d{4}/g) ?? [];

it('os telefones do jogo aparecem iguais no site', () => {
  const doJogo = encerramento.canais.flatMap(({ contato, detalhe }) => lerTelefones(`${contato} ${detalhe}`));
  expect(doJogo.length).toBeGreaterThan(0);
  expect(doJogo.filter(telefone => !pagina.includes(telefone))).toEqual([]);
});

it('cada telefone da página liga para o número que mostra', () => {
  const ligacoes = [...pagina.matchAll(/href="(?:tel:\+|https:\/\/wa\.me\/)(\d+)">[^<]*?(\(47\) [\d-]+)</g)];
  expect(ligacoes.length).toBe(lerTelefones(pagina).length);
  ligacoes.forEach(([, numero, escrito]) => expect(`55${escrito?.replace(/\D/g, '')}`).toBe(numero));
});

it('avisa que não é o site oficial', () => {
  expect(pagina).toContain('Não é o site oficial da FUJAMA');
});

it('os desenhos das seções são de animais que existem', () => {
  const ids = [...pagina.matchAll(/data-animais="([^"]+)"/g)].flatMap(([, lista]) => lista?.split(' ') ?? []);
  expect(ids.filter(id => !moradoresDaFujama.some(animal => animal.id === id))).toEqual([]);
});

it('todo animal abre pelo próprio endereço, e endereço estranho não abre nada', () => {
  animais.forEach(animal => expect(lerRota(`#animal/${animal.id}`)).toBe(animal));
  ['', '#animais', '#animal/', '#animal/ninguem', '#animal/<b>'].forEach(rota => expect(lerRota(rota)).toBeUndefined());
});

it('a mensagem do WhatsApp leva o nome do animal', () => {
  const endereco = new URL(criarEnderecoDoWhatsApp({ nome: "O'Malley", especie: 'Cão' }));
  expect(endereco.pathname).toBe('/5547992582618');
  expect(endereco.searchParams.get('text')).toBe("Olá! Vi O'Malley (cão) para adoção e quero saber mais.");
});

it('a prévia do link compartilhado aponta para uma imagem que existe', () => {
  const [, imagem] = /property="og:image" content="https:\/\/srtxtx\.github\.io\/pac-protecao-animal\/([^"]+)"/.exec(pagina) ?? [];
  expect(imagem).toBeDefined();
  expect(existsSync(new URL(`../public/${imagem}`, import.meta.url))).toBe(true);
});
