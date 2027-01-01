import { expect, it } from 'vitest';
import { Progresso } from '../dominio/progresso';
import { apresentarAnimalDeVerdade, contarOndeEsta, ensinarGuardaResponsavel } from '../textos-dos-moradores';
import { buscarAnimal, buscarMorador, casosDisponiveis, moradores } from './biblioteca';
import moradoresJson from './moradores.json';

const DOS_CASOS = casosDisponiveis.map(({ animalId }) => buscarMorador(buscarAnimal(animalId).moradorId));
const ARQUIVOS = Object.keys(import.meta.glob('../../public/fotos/*', { query: '?url' })).map(caminho => caminho.replace(/^.*\//, ''));

it('toda foto citada existe e toda foto guardada pertence a um animal', () => {
  const citadas = moradoresJson.animais.map(({ foto }) => foto);
  expect([...citadas].sort()).toEqual([...ARQUIVOS].sort());
});

it('cada foto tem o nome do próprio animal', () => {
  moradoresJson.animais.forEach(({ id, foto }) => expect(foto).toBe(`${id}.jpg`));
});

it.each(DOS_CASOS)('$nome vive um caso no jogo, tem foto e uma apresentação que ajuda na adoção', morador => {
  expect(ARQUIVOS).toContain(morador.foto);
  expect(apresentarAnimalDeVerdade(morador, 'procurando')).toMatch(/^[AO] .+ existe de verdade: é [a-zà-ú, ]+\. El[ae] procura uma família na página de adoção da FUJAMA\.$/);
});

it('nenhum animal aparece ao mesmo tempo nos casos e na rua', () => {
  const daRua = new Set(moradores.animais.map(({ id }) => id));
  expect(DOS_CASOS.filter(({ id }) => daRua.has(id))).toEqual([]);
  expect(new Set(DOS_CASOS.map(({ id }) => id)).size).toBe(casosDisponiveis.length);
  expect(daRua.size + DOS_CASOS.length).toBe(moradoresJson.animais.length);
});

it.each(moradores.animais)('$nome tem situação e guarda responsável para a ficha do catálogo', morador => {
  const progresso = new Progresso();
  expect(contarOndeEsta(morador, progresso)).toContain('na rua');
  progresso.fazerAmizade(morador.id);
  expect(contarOndeEsta(morador, progresso)).toContain('confia em você');
  progresso.resgatar(morador.id);
  expect(contarOndeEsta(morador, progresso)).toContain('na feira de adoção');
  progresso.encontrarFamilia(morador.id);
  expect(contarOndeEsta(morador, progresso)).toContain('com uma família');
  expect(ensinarGuardaResponsavel(morador)).toContain('Guarda responsável');
});
