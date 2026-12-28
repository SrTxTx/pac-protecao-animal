import { atenderPedido } from './pedido-de-pintura';
import type { PedidoDePintura } from './pedido-de-pintura';

self.addEventListener('message', ({ data: pedido }: MessageEvent<PedidoDePintura>) => {
  const { largura, altura, pontos } = atenderPedido(pedido);
  const copia = pontos.slice();
  self.postMessage({ largura, altura, pontos: copia }, { transfer: [copia.buffer] });
});
