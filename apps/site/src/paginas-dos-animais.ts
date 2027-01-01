import { descreverFoto } from '../../game/src/textos-dos-moradores';
import type { AnimalForaDoSite, AnimalParaAdocao } from './acervo';

const ENDERECO_DO_SITE = 'https://srtxtx.github.io/pac-protecao-animal/';
const IMAGEM_DO_SITE = 'compartilhar.jpg';
const TROCAS: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const ESTILO = 'body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;gap:16px;padding:24px;box-sizing:border-box;text-align:center;font:16px/1.5 system-ui,sans-serif;color:#1b254b;background:#eef1f9}h1{margin:0;font-size:28px;line-height:1.2}p{margin:0}img{max-width:min(320px,100%);border-radius:14px}a{padding:10px 20px;border-radius:10px;font-weight:600;color:#1b254b;text-decoration:none;background:#dab281}';

interface Previa {
  readonly caminho: string;
  readonly titulo: string;
  readonly descricao: string;
  readonly imagem: string;
  readonly descricaoDaImagem: string;
  readonly corpo: string;
}

export const criarCaminhoDaPagina = (id: string): string => `animal/${id}.html`;

export const criarEnderecoParaDivulgar = (id: string, paginaAtual: string): string => new URL(criarCaminhoDaPagina(id), paginaAtual).href;

const escapar = (texto: string): string => texto.replace(/[&<>"']/g, sinal => TROCAS[sinal] ?? sinal);

export function montarPaginaDoAnimal(animal: AnimalParaAdocao, foto: string): string {
  const { id, nome, especie, sexo, idade, porte, temperamento } = animal;
  const ficha = `../#animal/${id}`;
  const titulo = `${nome} espera uma família`;
  const descricaoDaImagem = descreverFoto(animal);
  return montarPagina({
    caminho: criarCaminhoDaPagina(id),
    titulo,
    descricao: `${especie} ${sexo}, ${idade}, porte ${porte}. ${temperamento}. Para adoção na FUJAMA, em Jaraguá do Sul.`,
    imagem: foto,
    descricaoDaImagem,
    corpo: `<script>location.replace('${ficha}')</script><img src="../${escapar(foto)}" alt="${escapar(descricaoDaImagem)}"><h1>${escapar(titulo)}</h1><a href="${ficha}">Ver a ficha</a>`
  });
}

export function montarPaginaDeQuemSaiu({ id, nome, motivo }: AnimalForaDoSite): string {
  const titulo = motivo === 'adotado' ? `${nome} já encontrou uma família` : `${nome} não está mais na lista de adoção`;
  const descricao = 'Outros cães e gatos da FUJAMA, em Jaraguá do Sul, ainda esperam uma família.';
  return montarPagina({
    caminho: criarCaminhoDaPagina(id),
    titulo,
    descricao,
    imagem: IMAGEM_DO_SITE,
    descricaoDaImagem: 'Cães e gatos da FUJAMA desenhados em pixel',
    corpo: `<h1>${escapar(titulo)}</h1><p>${descricao}</p><a href="../#animais">Conhecer os animais</a>`
  });
}

function montarPagina({ caminho, titulo, descricao, imagem, descricaoDaImagem, corpo }: Previa): string {
  const propriedades = {
    'og:type': 'website', 'og:locale': 'pt_BR', 'og:site_name': 'Adote em Jaraguá', 'og:title': titulo, 'og:description': descricao,
    'og:url': ENDERECO_DO_SITE + caminho, 'og:image': ENDERECO_DO_SITE + imagem, 'og:image:type': 'image/jpeg', 'og:image:alt': descricaoDaImagem
  };
  const previa = Object.entries(propriedades).map(([nome, valor]) => `    <meta property="${nome}" content="${escapar(valor)}" />`).join('\n');
  return `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapar(titulo)}</title>
    <link rel="icon" href="data:," />
    <meta name="description" content="${escapar(descricao)}" />
${previa}
    <style>${ESTILO}</style>
  </head>
  <body>${corpo}</body>
</html>
`;
}
