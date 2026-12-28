import type { Batida, DesafioDeRitmo } from '../dominio/ritmo';
import { CARTAO, COR, desenharCartao, desenharCoracao, desenharProgresso } from './cartao-do-desafio';
import type { Pincel } from './pincel';

const PIXELS_POR_MS = 0.062;
const TRILHA = { alvo: CARTAO.x + 32, y: CARTAO.y + 40, inicio: CARTAO.x + 6, fim: CARTAO.x + CARTAO.largura - 6 };
const BATIMENTO = [0, -3, 0, 6, -24, 17, -7, 0, 3, 0];
const DURACAO_DO_PULSO = 260;
const CORES_DA_BATIDA: Readonly<Record<Batida['situacao'], string>> = { chegando: COR.amarelo, acertada: COR.verde, perdida: COR.vermelho };

export function desenharRitmo(pincel: Pincel, { batidas, tempo, progresso }: DesafioDeRitmo): void {
  desenharCartao(pincel);
  const visiveis = batidas.map(batida => ({ ...batida, x: TRILHA.alvo + (batida.instante - tempo) * PIXELS_POR_MS }));
  desenharAlvo(pincel, visiveis.some(({ situacao, instante }) => situacao === 'acertada' && tempo - instante < DURACAO_DO_PULSO));
  desenharLinha(pincel, visiveis);
  visiveis.filter(({ x }) => x > TRILHA.inicio && x < TRILHA.fim - 3).forEach(({ x, situacao }) => desenharCoracao(pincel, { x, y: TRILHA.y + 26 }, CORES_DA_BATIDA[situacao]));
  desenharProgresso(pincel, progresso);
}

function desenharAlvo({ retangulo }: Pincel, pulsando: boolean): void {
  const metade = pulsando ? 13 : 11;
  const cor = pulsando ? COR.verde : COR.claro;
  retangulo(TRILHA.alvo - metade, CARTAO.y + 8, metade * 2, 64, pulsando ? COR.verdeClaro : COR.apagado);
  [-metade, metade - 1].forEach(dx => retangulo(TRILHA.alvo + dx, CARTAO.y + 8, 1, 64, cor));
}

function desenharLinha({ retangulo }: Pincel, batidas: readonly { readonly x: number; readonly situacao: Batida['situacao'] }[]): void {
  let alturaAnterior = 0;
  for (let x = TRILHA.inicio; x < TRILHA.fim; x++) {
    const batida = batidas.find(candidata => Math.abs(candidata.x - x) < BATIMENTO.length);
    const altura = batida ? BATIMENTO[Math.floor((x - batida.x + BATIMENTO.length) / 2)] ?? 0 : 0;
    const topo = Math.min(altura, alturaAnterior);
    retangulo(x, TRILHA.y + topo, 1, Math.abs(altura - alturaAnterior) + 2, batida ? CORES_DA_BATIDA[batida.situacao] : COR.azul);
    alturaAnterior = altura;
  }
}
