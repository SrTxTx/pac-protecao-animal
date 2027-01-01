import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { animais, foraDoSite } from './acervo';
import { criarCaminhoDaPagina, montarPaginaDeQuemSaiu, montarPaginaDoAnimal } from './paginas-dos-animais';

export function gerarPaginasDosAnimais(pastaDoSite: string): Plugin {
  const pastasDasFotos = [join(pastaDoSite, 'fotos'), join(pastaDoSite, '../game/public/fotos')];
  const lerFoto = (arquivo: string): Buffer => {
    const pasta = pastasDasFotos.find(candidata => existsSync(join(candidata, arquivo)));
    if (!pasta) throw new Error(`Foto não encontrada: ${arquivo}`);
    return readFileSync(join(pasta, arquivo));
  };
  return {
    name: 'paginas-dos-animais',
    apply: 'build',
    generateBundle() {
      animais.forEach(animal => {
        const foto = animal.foto ?? '';
        const imagem = this.getFileName(this.emitFile({ type: 'asset', name: foto, source: lerFoto(foto) }));
        this.emitFile({ type: 'asset', fileName: criarCaminhoDaPagina(animal.id), source: montarPaginaDoAnimal(animal, imagem) });
      });
      foraDoSite.forEach(animal => this.emitFile({ type: 'asset', fileName: criarCaminhoDaPagina(animal.id), source: montarPaginaDeQuemSaiu(animal) }));
    }
  };
}
