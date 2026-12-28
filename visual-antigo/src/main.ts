import '@fontsource/vt323/latin-400.css';
import Phaser from 'phaser';
import { CenaCaso } from './cenas/cena-caso';
import { CenaMundo } from './cenas/cena-mundo';
import type { ContextoDoJogo } from './cenas/contexto';
import { totalDeCasosPrevistos } from './conteudo/biblioteca';
import { Progresso } from './dominio/progresso';
import { Binoculo } from './interface/binoculo';
import { Controles } from './interface/controles';
import { obterElemento } from './interface/elementos';
import { manterEscalaInteira, RESOLUCAO } from './interface/escala';
import './interface/estilos.css';
import { Janela } from './interface/janela';
import { LegendaDoSinal } from './interface/legenda-do-sinal';
import { Painel } from './interface/painel';
import { QuadroDoDesafio } from './interface/quadro-do-desafio';
import { contarFichas, descreverPatinhas } from './textos';

const progresso = new Progresso();
const painel = new Painel(obterElemento('painel'));
const janela = new Janela(obterElemento('janela'));
const legenda = new LegendaDoSinal(obterElemento('sinal'));
const binoculo = new Binoculo(obterElemento('binoculo'));
const quadro = new QuadroDoDesafio(obterElemento('quadro'));
const controles = new Controles(() => painel.ocupado || janela.aberta);

const contexto: ContextoDoJogo = {
  progresso, painel, janela, legenda, binoculo, quadro, controles,
  atualizarTopo(zona) {
    obterElemento('zona').textContent = zona;
    obterElemento('contador').textContent = contarFichas(progresso.contarCompletas(), totalDeCasosPrevistos);
    this.mostrarPatinhas(progresso.contarPatinhas());
  },
  mostrarPatinhas(quantidade) {
    obterElemento('patinhas').textContent = descreverPatinhas(quantidade);
  }
};

controles.montarToque(obterElemento('toque'));
obterElemento('botao-catalogo').addEventListener('click', () => controles.acionar('menu'));

const palco = obterElemento('palco');
const jogo = new Phaser.Game({
  type: Phaser.AUTO,
  width: RESOLUCAO.largura,
  height: RESOLUCAO.altura,
  parent: obterElemento('tela'),
  pixelArt: true,
  roundPixels: true,
  banner: false,
  input: { keyboard: false, mouse: false, touch: false },
  scale: { mode: Phaser.Scale.NONE },
  scene: [new CenaMundo(contexto), new CenaCaso(contexto)]
});

jogo.events.once(Phaser.Core.Events.READY, () => manterEscalaInteira(jogo.canvas, palco));
