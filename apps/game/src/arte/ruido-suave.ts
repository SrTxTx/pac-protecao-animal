import { ruido } from './pincel';

const suavizar = (valor: number): number => valor * valor * (3 - 2 * valor);
const misturar = (de: number, para: number, quanto: number): number => de + (para - de) * quanto;

export function ruidoSuave(x: number, y: number, periodo = 0): number {
  const coluna = Math.floor(x);
  const linha = Math.floor(y);
  const repetir = (valor: number): number => (periodo ? ((valor % periodo) + periodo) % periodo : valor);
  const canto = (dx: number, dy: number): number => ruido(repetir(coluna + dx), linha + dy);
  const avancoX = suavizar(x - coluna);
  return misturar(misturar(canto(0, 0), canto(1, 0), avancoX), misturar(canto(0, 1), canto(1, 1), avancoX), suavizar(y - linha));
}

export function ruidoEmCamadas(x: number, y: number, camadas = 4, periodo = 0): number {
  let soma = 0;
  let peso = 0.5;
  for (let camada = 0; camada < camadas; camada++) {
    const frequencia = 2 ** camada;
    soma += ruidoSuave(x * frequencia, y * frequencia + camada * 19, periodo * frequencia) * peso;
    peso /= 2;
  }
  return soma / (1 - 2 ** -camadas);
}
