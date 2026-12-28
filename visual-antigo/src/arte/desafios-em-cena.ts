import { DesafioDeAgua, DesafioDeRespiracao, DesafioDeVoz } from '../dominio/desafios';
import type { AtencaoDoAnimal, Desafio, DesafioDeDescida, Patinhas } from '../dominio/desafios';
import { desenharEsquiva } from './esquiva-em-cena';
import type { Pincel } from './pincel';

const COR = {
  traco: '#2b1d1a', papel: '#fbf3dd', apagado: '#eadcb8', verde: '#2f7d5b', verdeClaro: '#a9d3b0', azul: '#5f9fc0',
  agua: '#4aa3cf', aguaClara: '#a7dcf0', tigela: '#c2683d', tigelaSombra: '#984a28', vermelho: '#c2412d', amarelo: '#f7c65b', branco: '#ffffff'
};
const CARTAO = { x: 34, y: 8, largura: 132, altura: 86 };
const CENTRO = { x: CARTAO.x + CARTAO.largura / 2, y: CARTAO.y + CARTAO.altura / 2 };
const TIGELA = { topo: CARTAO.y + 34, altura: 44, largura: 84, inclinacao: 10 };
const MAXIMO_DE_PATINHAS = 3;

export function desenharDesafio(pincel: Pincel, desafio: Desafio, tempo: number): void {
  if (desafio.tipo === 'esquiva') return desenharEsquiva(pincel, desafio, tempo);
  desenharCartao(pincel);
  if (desafio.tipo === 'respiracao') desenharRespiracao(pincel, desafio);
  if (desafio.tipo === 'voz') desenharVoz(pincel, desafio, tempo);
  if (desafio.tipo === 'agua') desenharAgua(pincel, desafio, tempo);
  if (desafio.tipo === 'descida') desenharDescida(pincel, desafio);
}

export function desenharResultado(pincel: Pincel, patinhas: Patinhas): void {
  desenharCartao(pincel);
  for (let indice = 0; indice < MAXIMO_DE_PATINHAS; indice++)
    desenharPatinha(pincel, CENTRO.x + (indice - 1) * 38, CENTRO.y + 4, indice < patinhas ? COR.amarelo : COR.apagado);
}

function desenharCartao({ retangulo }: Pincel): void {
  const { x, y, largura, altura } = CARTAO;
  retangulo(x + 1, y, largura - 2, altura, COR.traco);
  retangulo(x, y + 1, largura, altura - 2, COR.traco);
  retangulo(x + 2, y + 2, largura - 4, altura - 4, COR.papel);
}

function desenharPatinha({ disco }: Pincel, x: number, y: number, cor: string): void {
  const partes = [[0, 5, 8], [-11, -4, 4], [-4, -11, 4], [4, -11, 4], [11, -4, 4]] as const;
  partes.forEach(([dx, dy, raio]) => disco(x + dx, y + dy, raio + 1, COR.traco));
  partes.forEach(([dx, dy, raio]) => disco(x + dx, y + dy, raio - 1, cor));
}

function desenharBarra({ retangulo }: Pincel, x: number, y: number, largura: number, altura: number, avanco: number): void {
  retangulo(x, y, largura, altura, COR.traco);
  retangulo(x + 1, y + 1, largura - 2, altura - 2, COR.apagado);
  retangulo(x + 1, y + 1, (largura - 2) * avanco, altura - 2, COR.verde);
}

function desenharRespiracao({ disco }: Pincel, { abertura, inspirando, ciclosCompletos }: DesafioDeRespiracao): void {
  const y = CENTRO.y - 6;
  disco(CENTRO.x, y, 32, COR.apagado);
  disco(CENTRO.x, y, Math.round(8 + abertura * 23) + 1, COR.traco);
  disco(CENTRO.x, y, Math.round(8 + abertura * 23), inspirando ? COR.verde : COR.azul);
  for (let ciclo = 0; ciclo < DesafioDeRespiracao.CICLOS; ciclo++) {
    const x = CENTRO.x + (ciclo - (DesafioDeRespiracao.CICLOS - 1) / 2) * 12;
    disco(x, CARTAO.y + 78, 3, COR.traco);
    disco(x, CARTAO.y + 78, 2, ciclo < ciclosCompletos ? COR.verde : COR.papel);
  }
}

function desenharVoz(pincel: Pincel, { volume, situacao, progresso }: DesafioDeVoz, tempo: number): void {
  const { retangulo } = pincel;
  const medidor = { x: CARTAO.x + 12, base: CARTAO.y + 68, altura: 58 };
  const { inicio, fim } = DesafioDeVoz.FAIXA;
  const alturaDoVolume = Math.round(volume * medidor.altura);
  retangulo(medidor.x - 1, medidor.base - medidor.altura - 1, 20, medidor.altura + 2, COR.traco);
  retangulo(medidor.x, medidor.base - medidor.altura, 18, medidor.altura, COR.apagado);
  retangulo(medidor.x, medidor.base - fim * medidor.altura, 18, (fim - inicio) * medidor.altura, COR.verdeClaro);
  const cor = { baixa: COR.azul, calma: COR.verde, alta: COR.vermelho }[situacao];
  retangulo(medidor.x + 5, medidor.base - alturaDoVolume, 8, alturaDoVolume, cor);
  retangulo(medidor.x - 3, medidor.base - alturaDoVolume - 1, 24, 3, COR.traco);
  for (let onda = 0; onda < 11; onda++) {
    const altura = 2 + volume * 26 * (1 + Math.sin(tempo / 110 + onda * 1.3));
    retangulo(CARTAO.x + 42 + onda * 7, CENTRO.y - 5 - altura / 2, 4, altura, cor);
  }
  desenharBarra(pincel, CARTAO.x + 10, CARTAO.y + 75, CARTAO.largura - 20, 6, progresso);
}

function desenharAgua({ retangulo }: Pincel, { nivel, despejando, passouDaLinha }: DesafioDeAgua, tempo: number): void {
  const superficie = localizarNivel(nivel);
  for (let y = TIGELA.topo; y < TIGELA.topo + TIGELA.altura; y++) {
    const { x, largura } = medirTigela(y);
    retangulo(x - 5, y, largura + 10, 1, COR.traco);
    retangulo(x - 4, y, 4, 1, COR.tigela);
    retangulo(x + largura, y, 4, 1, COR.tigelaSombra);
    retangulo(x, y, largura, 1, escolherCorDaAgua(y, superficie, nivel));
  }
  const fundo = medirTigela(TIGELA.topo + TIGELA.altura);
  retangulo(fundo.x - 5, TIGELA.topo + TIGELA.altura, fundo.largura + 10, 3, COR.traco);
  Object.values(DesafioDeAgua.FAIXA).forEach(limite => desenharLinhaDaTigela(retangulo, localizarNivel(limite), passouDaLinha ? COR.vermelho : COR.verde));
  desenharJarra(retangulo, despejando ? superficie : undefined, tempo);
}

const localizarNivel = (nivel: number): number => Math.round(TIGELA.topo + TIGELA.altura * (1 - nivel));

function medirTigela(y: number): { x: number; largura: number } {
  const margem = Math.round(((y - TIGELA.topo) / TIGELA.altura) * TIGELA.inclinacao);
  return { x: CENTRO.x - TIGELA.largura / 2 + margem, largura: TIGELA.largura - margem * 2 };
}

function escolherCorDaAgua(y: number, superficie: number, nivel: number): string {
  if (nivel === 0 || y < superficie) return COR.apagado;
  return y < superficie + 2 ? COR.aguaClara : COR.agua;
}

function desenharLinhaDaTigela(retangulo: Pincel['retangulo'], y: number, cor: string): void {
  const { x, largura } = medirTigela(y);
  for (let traco = x + 3; traco < x + largura - 5; traco += 8) retangulo(traco, y, 5, 2, cor);
}

function desenharJarra(retangulo: Pincel['retangulo'], fimDoJato: number | undefined, tempo: number): void {
  const x = CENTRO.x + 6;
  const y = CARTAO.y + 6;
  retangulo(x, y, 30, 18, COR.traco);
  retangulo(x + 2, y + 2, 26, 14, COR.azul);
  retangulo(x + 4, y + 4, 20, 3, COR.aguaClara);
  retangulo(x + 30, y + 4, 6, 10, COR.traco);
  retangulo(x + 30, y + 6, 4, 6, COR.papel);
  retangulo(x - 5, y + 10, 6, 5, COR.traco);
  if (fimDoJato === undefined) return;
  retangulo(x - 5, y + 15, 4, fimDoJato - y - 15, COR.agua);
  retangulo(x - 4, y + 15 + (Math.floor(tempo / 60) % 4) * 3, 1, 5, COR.aguaClara);
}

function desenharDescida(pincel: Pincel, { atencao, progresso, sustos }: DesafioDeDescida): void {
  const { retangulo, disco } = pincel;
  desenharOlho(pincel, atencao);
  for (let marca = 0; marca < Math.min(sustos, MAXIMO_DE_PATINHAS); marca++) {
    disco(CENTRO.x - 8 + marca * 8, CARTAO.y + 66, 2, COR.vermelho);
  }
  desenharBarra(pincel, CARTAO.x + 10, CARTAO.y + 72, CARTAO.largura - 20, 9, progresso);
  retangulo(CARTAO.x + 10 + (CARTAO.largura - 20) * progresso - 1, CARTAO.y + 70, 3, 13, COR.traco);
}

function desenharOlho({ retangulo, disco }: Pincel, atencao: AtencaoDoAnimal): void {
  const meiaAltura = { distraido: 0, virando: 9, olhando: 22 }[atencao];
  const y = CARTAO.y + 34;
  for (let dx = -38; dx <= 38; dx++) {
    const altura = Math.round(meiaAltura * Math.sqrt(1 - (dx / 39) ** 2));
    retangulo(CENTRO.x + dx, y - altura - 2, 1, altura * 2 + 4, COR.traco);
    if (altura > 0) retangulo(CENTRO.x + dx, y - altura, 1, altura * 2, COR.branco);
  }
  if (atencao === 'distraido') [-26, -9, 9, 26].forEach(dx => retangulo(CENTRO.x + dx - 1, y + 2, 3, 8, COR.traco));
  if (atencao === 'virando') disco(CENTRO.x, y, 7, COR.amarelo);
  if (atencao === 'olhando') disco(CENTRO.x, y, 14, COR.vermelho);
  if (atencao !== 'distraido') disco(CENTRO.x, y, atencao === 'olhando' ? 8 : 4, COR.traco);
}
