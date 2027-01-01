import { fileURLToPath } from 'node:url';
import { gerarPaginasDosAnimais } from './src/gerar-paginas.ts';

const pagina = nome => fileURLToPath(new URL(nome, import.meta.url));

export default {
  base: './',
  plugins: [gerarPaginasDosAnimais(pagina('.'))],
  server: { port: 5174, strictPort: true, fs: { allow: ['../..'] } },
  preview: { port: 4174, strictPort: true },
  build: { rollupOptions: { input: { principal: pagina('index.html'), cadastro: pagina('cadastro.html') } } }
};
