import { ruido } from './pincel';
import { criarRampa, escolherNaRampa, lerCor, TelaColorida } from './tela-colorida';

const MADEIRA = criarRampa('#2f2029', '#4a3034', '#74503f', '#a87a50', '#e0ac6c', '#ffe0a0');
const PAPEL = criarRampa('#a08a86', '#cbb39a', '#eed9b2', '#fff6da');
const TINTA = lerCor('#4a2f3a');
const PELO = lerCor('#d98a3c');
const PEITO = lerCor('#fff3dc');
const FITA = lerCor('#c8463c');
const QUADRO = { x: 4, y: 6, largura: 46, altura: 44 };
const FOLHA = { x: 11, y: 10, largura: 32, altura: 36 };
const RETRATO = ['..######..', '.########.', '##########', '##.####.##', '##.####.##', '#.##oo##.#', '..#oooo#..', '..vvvvvv..', '..#oooo#..'];
const LINHAS_DE_TEXTO = [[14, 28], [17, 22], [15, 26]];
const POSTES = [12, 38];

export const PLACA_DE_PROCURA = { largura: 54, altura: 84 };

export function pintarPlacaDeProcura(): TelaColorida {
  const tela = new TelaColorida(PLACA_DE_PROCURA.largura, PLACA_DE_PROCURA.altura);
  POSTES.forEach(inicio => tela.preencher((x, y) => escolherNaRampa(MADEIRA, 0.3 + (x > inicio + 3 ? 0.36 : 0), x, y), { x: inicio, y: 2, largura: 5, altura: PLACA_DE_PROCURA.altura - 2 }));
  tela.preencher((x, y) => escolherNaRampa(MADEIRA, 0.42 + (y < QUADRO.y + 2 || x > QUADRO.x + QUADRO.largura - 3 ? 0.36 : 0) + (ruido(x >> 3, y) - 0.5) * 0.2, x, y), QUADRO);
  tela.preencher((x, y) => escolherNaRampa(PAPEL, 0.86 - (y - FOLHA.y) / 90 + (ruido(x, y) - 0.5) * 0.1, x, y), FOLHA);
  tela.retangulo({ x: FOLHA.x + 3, y: FOLHA.y + 2, largura: FOLHA.largura - 6, altura: 3 }, TINTA);
  pintarRetrato(tela);
  LINHAS_DE_TEXTO.forEach(([x = 0, largura = 0], indice) => tela.retangulo({ x, y: FOLHA.y + 26 + indice * 3, largura: Math.min(largura, FOLHA.x + FOLHA.largura - x - 2), altura: 1 }, TINTA));
  return tela;
}

function pintarRetrato(tela: TelaColorida): void {
  const cores: Readonly<Record<string, typeof TINTA>> = { '#': PELO, o: PEITO, v: FITA };
  RETRATO.forEach((fileira, linha) => [...fileira].forEach((ponto, coluna) => {
    const cor = cores[ponto] ?? (linha === 3 ? TINTA : undefined);
    if (cor) tela.retangulo({ x: FOLHA.x + 6 + coluna * 2, y: FOLHA.y + 7 + linha * 2, largura: 2, altura: 2 }, cor);
  }));
}
