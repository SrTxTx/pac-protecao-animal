import '@fontsource/vt323/latin-400.css';
import '@fontsource/pixelify-sans/latin-700.css';
import './estilos.css';
import './secoes.css';
import { listarTodosOsCuidados } from '../../game/src/conteudo/cuidados-de-saude';
import { criarElemento, obterElemento } from '../../game/src/interface/elementos';
import { animais, conferidoEm, totalDeAdotados } from './acervo';
import { porAnimaisDePe, reunirAnimaisNaCapa } from './capa';
import { abrirFichasPeloEndereco } from './ficha';
import { revelarAoRolar } from './movimento';
import { montarGaleria } from './galeria';

obterElemento('quantos').textContent = String(animais.length);
obterElemento('conferido').textContent = conferidoEm;
obterElemento('adotados').textContent = totalDeAdotados ? contarAdotados(totalDeAdotados) : '';
reunirAnimaisNaCapa();
porAnimaisDePe();
montarGaleria();
abrirFichasPeloEndereco();
obterElemento('explicacoes').append(...listarTodosOsCuidados().map(({ rotulo, texto }) => criarElemento('div', {}, [criarElemento('dt', { texto: rotulo }), criarElemento('dd', { texto })])));
revelarAoRolar();

function contarAdotados(quantos: number): string {
  return quantos === 1 ? ' Desde então, 1 já encontrou uma família.' : ` Desde então, ${quantos} já encontraram uma família.`;
}
