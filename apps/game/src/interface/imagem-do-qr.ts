import { gerarCodigoQr } from '../dominio/codigo-qr';
import { criarElemento } from './elementos';

const MARGEM_CLARA = 4;
const CORES = { claro: '#ffffff', escuro: '#120c20' };

export function desenharCodigoQr(endereco: string, descricao: string): HTMLCanvasElement {
  const matriz = gerarCodigoQr(endereco);
  const lado = matriz.length + MARGEM_CLARA * 2;
  const imagem = criarElemento('canvas', { classe: 'codigo-qr' });
  Object.assign(imagem, { width: lado, height: lado });
  imagem.setAttribute('role', 'img');
  imagem.setAttribute('aria-label', descricao);
  const contexto = imagem.getContext('2d');
  if (!contexto) return imagem;
  contexto.fillStyle = CORES.claro;
  contexto.fillRect(0, 0, lado, lado);
  contexto.fillStyle = CORES.escuro;
  matriz.forEach((linha, y) => linha.forEach((escuro, x) => escuro && contexto.fillRect(x + MARGEM_CLARA, y + MARGEM_CLARA, 1, 1)));
  return imagem;
}
