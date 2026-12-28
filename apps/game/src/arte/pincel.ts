export interface Pincel {
  retangulo(x: number, y: number, largura: number, altura: number, cor: string): void;
  disco(centroX: number, centroY: number, raio: number, cor: string): void;
}

export function criarPincel(contexto: CanvasRenderingContext2D): Pincel {
  const retangulo: Pincel['retangulo'] = (x, y, largura, altura, cor) => {
    contexto.fillStyle = cor;
    contexto.fillRect(Math.round(x), Math.round(y), Math.round(largura), Math.round(altura));
  };
  return {
    retangulo,
    disco(centroX, centroY, raio, cor) {
      for (let y = -raio; y <= raio; y++) {
        const metade = Math.floor(Math.sqrt((raio + 0.4) ** 2 - y * y));
        retangulo(centroX - metade, centroY + y, metade * 2 + 1, 1, cor);
      }
    }
  };
}

export function ruido(x: number, y: number): number {
  const semente = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return semente - Math.floor(semente);
}
