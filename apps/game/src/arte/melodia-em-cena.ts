import { SENTIDOS, VETORES } from '../dominio/comando';
import type { DesafioDeMelodia } from '../dominio/melodia';
import { carimbar, CARTAO, CENTRO, COR, CORES_DAS_SETAS, desenharCartao, desenharSeta } from './cartao-do-desafio';
import { pintarTracos } from './palco/pincel-da-cena';
import { PLUMAGEM, SABIA_NO_QUADRO } from './palco/tracos-do-sabia';
import type { Pincel } from './pincel';

const DISTANCIA = 23;
const TECLA = 19;
const NOTA_MUSICAL = ['..##', '..#.', '..#.', '###.', '###.'];

export function desenharMelodia(pincel: Pincel, desafio: DesafioDeMelodia, tempo: number): void {
  const { notas, respondidas, ouvindo, notaTocando, ultimaResposta, fase } = desafio;
  desenharCartao(pincel);
  const acesa = notaTocando ?? ultimaResposta;
  SENTIDOS.forEach(sentido => {
    const { x, y } = VETORES[sentido];
    desenharTecla(pincel, { x: CENTRO.x + x * DISTANCIA, y: CENTRO.y - 4 + y * DISTANCIA }, sentido, sentido === acesa);
  });
  notas.forEach((_, indice) => pincel.disco(CENTRO.x + (indice - (notas.length - 1) / 2) * 9, CARTAO.y + 78, 2, indice < respondidas ? COR.verde : COR.apagado));
  desenharPassarinho(pincel, ouvindo && notaTocando !== undefined, tempo);
  for (let etapa = 0; etapa < 3; etapa++) carimbar(pincel, NOTA_MUSICAL, { x: CARTAO.x + 118, y: CARTAO.y + 10 + etapa * 10 }, etapa < fase ? COR.verde : COR.apagado);
}

function desenharTecla(pincel: Pincel, { x, y }: { x: number; y: number }, sentido: keyof typeof CORES_DAS_SETAS, acesa: boolean): void {
  const metade = TECLA / 2 + (acesa ? 1 : 0);
  const cor = CORES_DAS_SETAS[sentido];
  pincel.retangulo(x - metade - 1, y - metade - 1, metade * 2 + 2, metade * 2 + 3, COR.traco);
  pincel.retangulo(x - metade, y - metade, metade * 2, metade * 2, acesa ? cor : COR.apagado);
  pincel.retangulo(x - metade, y - metade, metade * 2, 2, acesa ? COR.claro : COR.papelClaro);
  desenharSeta(pincel, sentido, { x, y: y + 1 }, acesa ? COR.traco : cor);
}

function desenharPassarinho(pincel: Pincel, cantando: boolean, tempo: number): void {
  const pulo = cantando ? Math.round(Math.abs(Math.sin(tempo / 90)) * 2) : 0;
  const canto = { x: CARTAO.x + 9, y: CARTAO.y + 20 - pulo };
  pintarTracos({ pintar: pincel.retangulo }, SABIA_NO_QUADRO, canto, PLUMAGEM);
  if (cantando) carimbar(pincel, NOTA_MUSICAL, { x: canto.x + 4, y: CARTAO.y + 9 - (tempo / 60) % 4 }, COR.amarelo);
}
