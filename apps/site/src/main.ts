import '@fontsource/vt323/latin-400.css';
import '@fontsource/pixelify-sans/latin-600.css';
import '@fontsource/pixelify-sans/latin-700.css';
import './estilos.css';
import './secoes.css';
import { listarTodosOsCuidados } from '../../game/src/conteudo/cuidados-de-saude';
import { criarElemento, obterElemento } from '../../game/src/interface/elementos';
import { animais, conferidoEm } from './acervo';
import { porAnimaisDePe, reunirAnimaisNaCapa } from './capa';
import { abrirFichasPeloEndereco } from './ficha';
import { montarGaleria } from './galeria';

obterElemento('quantos').textContent = String(animais.length);
obterElemento('conferido').textContent = conferidoEm;
reunirAnimaisNaCapa();
porAnimaisDePe();
montarGaleria();
abrirFichasPeloEndereco();
obterElemento('explicacoes').append(...listarTodosOsCuidados().map(({ rotulo, texto }) => criarElemento('div', {}, [criarElemento('dt', { texto: rotulo }), criarElemento('dd', { texto })])));
