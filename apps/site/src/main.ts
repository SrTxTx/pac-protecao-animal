import '@fontsource/vt323/latin-400.css';
import './estilos.css';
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
obterElemento('explicacoes').append(...listarTodosOsCuidados().flatMap(({ rotulo, texto }) => [criarElemento('dt', { texto: rotulo }), criarElemento('dd', { texto })]));
