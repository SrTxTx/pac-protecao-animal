import { limitar, lerCor, TelaColorida } from '../tela-colorida';
import type { Cor } from '../tela-colorida';

export const POMBO = { largura: 14, altura: 12, quadros: 4 };
export const CLARAO = 128;

const LUZ_DO_POSTE = lerCor('#ffc46a');
const DEGRAUS = 7;
const TINTAS: Readonly<Record<string, Cor>> = { c: lerCor('#8f8aa6'), e: lerCor('#5d5777'), v: lerCor('#5fa08a'), l: lerCor('#e8dcd8'), b: lerCor('#e8a42f'), t: lerCor('#2f2029') };
const POSES_DO_POMBO: readonly (readonly string[])[] = [
  ['..............', '..............', '........lcc...', '.......lctcb..', '.......lvvc...', '..llllcvvc....', '.lcccccccc....', 'eeeccccccc....', '..eeecccc.....', '.....b.b......', '.....b.b......', '..............'],
  ['..............', '..............', '..............', '..............', '..llllcc......', '.lccccccvv....', 'eeecccccvvcc..', '..eeecccc.ctc.', '.....b.b..ccb.', '.....b.b......', '..............', '..............'],
  ['....ll........', '....lcl.......', '....lccl......', '.....ccc.lcc..', '.....cccvctcb.', '.llccccccvc...', 'eeccccccc.....', '.eeecccc......', '..............', '..............', '..............', '..............'],
  ['..............', '..............', '..............', '.........lcc..', '........vctcb.', '.llccccccvc...', 'eeccccccc.....', '.eeecce.......', '....ee........', '...e..........', '..............', '..............']
];

export function pintarPombos(): TelaColorida {
  const tela = new TelaColorida(POMBO.largura * POMBO.quadros, POMBO.altura);
  POSES_DO_POMBO.forEach((linhas, quadro) => linhas.forEach((linha, y) => [...linha].forEach((letra, x) => {
    const cor = TINTAS[letra];
    if (cor) tela.pintar(quadro * POMBO.largura + x, y, cor);
  })));
  return tela;
}

export function pintarClarao(): TelaColorida {
  const tela = new TelaColorida(CLARAO, CLARAO);
  const centro = CLARAO / 2;
  for (let y = 0; y < CLARAO; y++)
    for (let x = 0; x < CLARAO; x++) {
      const forca = limitar(1 - Math.hypot(x - centro, y - centro) / centro) ** 1.6;
      const degrau = Math.round(forca * DEGRAUS) / DEGRAUS;
      if (degrau > 0) tela.pintar(x, y, LUZ_DO_POSTE, degrau * 0.6);
    }
  return tela;
}
