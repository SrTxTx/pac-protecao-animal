import '@fontsource/vt323/latin-400.css';
import Phaser from 'phaser';
import { CenaCarinho } from './cenas/cena-carinho';
import { CenaCaso } from './cenas/cena-caso';
import { CenaDecisao } from './cenas/cena-decisao';
import { CenaRisco } from './cenas/cena-risco';
import { CenaFinal } from './cenas/cena-final';
import { CenaMundo } from './cenas/cena-mundo';
import { PausaDoJogo } from './cenas/pausa-do-jogo';
import type { ContextoDoJogo } from './cenas/contexto';
import { moradores, totalDeCasosPrevistos, versaoConteudo } from './conteudo/biblioteca';
import { EstatisticasDaPartida } from './dominio/estatisticas-da-partida';
import { LETRAS_POR_SEGUNDO } from './dominio/preferencias';
import { Progresso } from './dominio/progresso';
import { aplicarPreferencias } from './interface/aplicar-preferencias';
import { Binoculo } from './interface/binoculo';
import { Controles } from './interface/controles';
import { obterElemento } from './interface/elementos';
import { Palco } from './interface/palco';
import './interface/estilos.css';
import './interface/estilos-do-caso.css';
import './interface/estilos-do-mapa.css';
import './interface/estilos-da-decisao.css';
import './interface/estilos-do-final.css';
import './interface/estilos-da-pausa.css';
import './interface/estilos-das-fichas.css';
import './interface/estilos-do-catalogo.css';
import { criarEntregaPelaRede, EnvioDeEstatisticas } from './interface/envio-de-estatisticas';
import { FaixaDaArea } from './interface/faixa-da-area';
import { GuardaDaPartida } from './interface/guarda-da-partida';
import { GuardaDasPreferencias } from './interface/guarda-das-preferencias';
import { Janela } from './interface/janela';
import { LegendaDoSinal } from './interface/legenda-do-sinal';
import { LembreteDoObjetivo } from './interface/lembrete-do-objetivo';
import { MenuDePausa } from './interface/menu-de-pausa';
import { Painel } from './interface/painel';
import { PontosDaCena } from './interface/pontos-da-cena';
import { QuadroDoDesafio } from './interface/quadro-do-desafio';
import { ligarSomDaPagina } from './som/som-da-pagina';
import { SomDoJogo } from './som/som-do-jogo';
import { contarFichas, descreverPatinhas, TEXTOS } from './textos';
import { contarFamilias, contarResgates } from './textos-dos-moradores';

const progresso = new Progresso();
const guarda = new GuardaDaPartida(progresso, () => window.localStorage);
const som = new SomDoJogo(() => new AudioContext());
const envio = new EnvioDeEstatisticas(criarEntregaPelaRede(import.meta.env.VITE_ENDERECO_DOS_DADOS));
const estatisticas = new EstatisticasDaPartida(versaoConteudo, evento => envio.guardar(evento));
const preferencias = new GuardaDasPreferencias(() => window.localStorage, escolhidas => {
  aplicarPreferencias(escolhidas);
  som.usar(escolhidas.som);
  envio.permitir(escolhidas.estatisticas === 'enviar');
});
const painel = new Painel(obterElemento('painel'), () => LETRAS_POR_SEGUNDO[preferencias.atuais.velocidadeDoTexto], {
  aoConversar: autor => { if (autor === TEXTOS.radio) som.tocar('radio'); },
  aoEscrever: () => som.tocar('letra')
});
const janela = new Janela(obterElemento('janela'));
const faixa = new FaixaDaArea(obterElemento('faixa'));
const lembrete = new LembreteDoObjetivo(obterElemento('lembrete'));
const legenda = new LegendaDoSinal(obterElemento('sinal'));
const binoculo = new Binoculo(obterElemento('binoculo'));
const quadro = new QuadroDoDesafio(obterElemento('quadro'));
const pontos = new PontosDaCena(obterElemento('pontos'));
const controles = new Controles({ painelOcupado: () => painel.ocupado, janelaAberta: () => janela.aberta, pausar: () => void menuDePausa.abrir() });
const palco = new Palco(
  { aplicativo: obterElemento('app'), fundo: obterElemento('tela'), areaLivre: obterElemento('palco') },
  ({ largura, altura }, escala) => jogo.scale.setZoom(escala).resize(largura, altura),
  tensao => som.definirTensao(tensao)
);

const contexto: ContextoDoJogo = {
  progresso, guarda, preferencias, estatisticas, envio, som, painel, palco, janela, faixa, lembrete, legenda, binoculo, pontos, quadro, controles,
  atualizarTopo(zona) {
    obterElemento('zona').textContent = zona;
    obterElemento('contador').textContent = contarFichas(progresso.contarCompletas(), totalDeCasosPrevistos);
    obterElemento('resgates').textContent = contarResgates(progresso.contarResgatados(), moradores.animais.length);
    obterElemento('familias').textContent = contarFamilias(progresso.contarAdotados());
    this.mostrarPatinhas(progresso.contarPatinhas());
  },
  mostrarPatinhas(quantidade) {
    obterElemento('patinhas').textContent = descreverPatinhas(quantidade);
  }
};

ligarSomDaPagina(som);
preferencias.recuperar();
guarda.recuperar();
guarda.guardarSempre();
envio.enviarSempre();
controles.montarToque(obterElemento('toque'));
obterElemento('botao-mapa').addEventListener('click', () => controles.acionar('mapa'));
obterElemento('botao-pausa').addEventListener('mousedown', evento => evento.preventDefault());
obterElemento('botao-pausa').addEventListener('click', () => void menuDePausa.abrir());

const jogo = new Phaser.Game({
  type: Phaser.AUTO,
  parent: obterElemento('tela'),
  pixelArt: true,
  roundPixels: true,
  banner: false,
  audio: { noAudio: true },
  input: { keyboard: false, mouse: false, touch: false },
  scale: { mode: Phaser.Scale.NONE },
  scene: [new CenaMundo(contexto), new CenaCaso(contexto), new CenaDecisao(contexto), new CenaRisco(contexto), new CenaCarinho(contexto), new CenaFinal(contexto)]
});

const menuDePausa = new MenuDePausa(janela, progresso, preferencias, new PausaDoJogo(jogo, contexto), envio.configurado);
