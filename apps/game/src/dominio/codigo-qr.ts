import { calcularCorrecao } from './correcao-de-erros';

interface Versao {
  readonly dados: number;
  readonly correcaoPorBloco: number;
  readonly blocos: number;
}

type Modulo = boolean | undefined;
type Grade = Modulo[][];
export type MatrizDoCodigo = readonly (readonly boolean[])[];

const VERSOES: readonly Versao[] = [
  { dados: 16, correcaoPorBloco: 10, blocos: 1 },
  { dados: 28, correcaoPorBloco: 16, blocos: 1 },
  { dados: 44, correcaoPorBloco: 26, blocos: 1 },
  { dados: 64, correcaoPorBloco: 18, blocos: 2 },
  { dados: 86, correcaoPorBloco: 24, blocos: 2 },
  { dados: 108, correcaoPorBloco: 16, blocos: 4 }
];
const BYTES_DO_CABECALHO = 2;
const MODO_DE_BYTES = 0b0100;
const PREENCHIMENTO = [0xec, 0x11] as const;
const FORMATO_MEDIO_SEM_VARIACAO = '101010000010010';
const LINHA_DE_RITMO = 6;

export function gerarCodigoQr(texto: string): MatrizDoCodigo {
  const bytes = [...new TextEncoder().encode(texto)];
  const indice = VERSOES.findIndex(({ dados }) => bytes.length + BYTES_DO_CABECALHO <= dados);
  const versao = VERSOES[indice];
  if (!versao) throw new Error(`Texto longo demais para o QR Code: ${bytes.length} bytes`);
  const grade = montarGrade(21 + indice * 4);
  espalharDados(grade, intercalarBlocos(empacotar(bytes, versao.dados), versao));
  return grade.map(linha => linha.map(modulo => modulo === true));
}

function empacotar(bytes: readonly number[], capacidade: number): readonly number[] {
  const bits = emBits(MODO_DE_BYTES, 4) + emBits(bytes.length, 8) + bytes.map(byte => emBits(byte, 8)).join('') + '0000';
  const pacote = Array.from({ length: bits.length / 8 }, (_, indice) => Number.parseInt(bits.slice(indice * 8, indice * 8 + 8), 2));
  const sobra = Array.from({ length: capacidade - pacote.length }, (_, indice) => PREENCHIMENTO[indice % 2] ?? 0);
  return [...pacote, ...sobra];
}

function intercalarBlocos(dados: readonly number[], { correcaoPorBloco, blocos }: Versao): readonly number[] {
  const tamanho = dados.length / blocos;
  const partes = Array.from({ length: blocos }, (_, indice) => dados.slice(indice * tamanho, (indice + 1) * tamanho));
  return [...intercalar(partes), ...intercalar(partes.map(parte => calcularCorrecao(parte, correcaoPorBloco)))];
}

const intercalar = (partes: readonly (readonly number[])[]): readonly number[] =>
  (partes[0] ?? []).flatMap((_, posicao) => partes.map(parte => parte[posicao] ?? 0));

function montarGrade(lado: number): Grade {
  const grade: Grade = Array.from({ length: lado }, () => Array.from({ length: lado }, () => undefined));
  desenharRitmo(grade);
  if (lado > 21) desenharAlvo(grade, lado - 7, lado - 7, 2);
  [[3, 3], [lado - 4, 3], [3, lado - 4]].forEach(([x = 0, y = 0]) => desenharAlvo(grade, x, y, 4));
  desenharFormato(grade);
  return grade;
}

function desenharRitmo(grade: Grade): void {
  grade.forEach((_, posicao) => {
    marcar(grade, posicao, LINHA_DE_RITMO, posicao % 2 === 0);
    marcar(grade, LINHA_DE_RITMO, posicao, posicao % 2 === 0);
  });
}

function desenharAlvo(grade: Grade, centroX: number, centroY: number, raio: number): void {
  const anelClaro = raio === 4 ? [2, 4] : [1];
  for (let dy = -raio; dy <= raio; dy++)
    for (let dx = -raio; dx <= raio; dx++) marcar(grade, centroX + dx, centroY + dy, !anelClaro.includes(Math.max(Math.abs(dx), Math.abs(dy))));
}

function desenharFormato(grade: Grade): void {
  const lado = grade.length;
  const pertoDoCanto = [0, 1, 2, 3, 4, 5, 7, 8];
  [...FORMATO_MEDIO_SEM_VARIACAO].forEach((bit, indice) => {
    const escuro = bit === '1';
    const recuo = 14 - indice;
    if (indice < 8) marcar(grade, pertoDoCanto[indice] ?? 0, 8, escuro);
    else marcar(grade, 8, pertoDoCanto[recuo] ?? 0, escuro);
    if (indice < 7) marcar(grade, 8, lado - 1 - indice, escuro);
    else marcar(grade, lado - 1 - recuo, 8, escuro);
  });
  marcar(grade, 8, lado - 8, true);
}

function espalharDados(grade: Grade, dados: readonly number[]): void {
  const bits = dados.map(dado => emBits(dado, 8)).join('');
  percorrerModulosLivres(grade).forEach(([x, y], indice) => marcar(grade, x, y, (bits[indice] === '1') !== ((x + y) % 2 === 0)));
}

function percorrerModulosLivres(grade: Grade): readonly (readonly [number, number])[] {
  const lado = grade.length;
  const colunas = Array.from({ length: (lado - 1) / 2 }, (_, indice) => lado - 1 - indice * 2).map(coluna => (coluna <= LINHA_DE_RITMO ? coluna - 1 : coluna));
  return colunas.flatMap((coluna, indice) =>
    Array.from({ length: lado }, (_, passo) => (indice % 2 === 0 ? lado - 1 - passo : passo)).flatMap(y =>
      [coluna, coluna - 1].filter(x => grade[y]?.[x] === undefined).map(x => [x, y] as const)
    )
  );
}

function marcar(grade: Grade, x: number, y: number, escuro: boolean): void {
  const linha = grade[y];
  if (linha && x >= 0 && x < linha.length) linha[x] = escuro;
}

const emBits = (valor: number, tamanho: number): string => valor.toString(2).padStart(tamanho, '0');
