import type { Tracos } from './pincel-da-cena';

export const PLUMAGEM: Readonly<Record<string, string>> = { e: '#33251f', c: '#8a705a', d: '#a58a70', a: '#5f4b3d', p: '#e07f33', q: '#f2a257', l: '#efe0c6', o: '#120c20', w: '#ffffff', b: '#f0bf4e', f: '#b98142' };

export const SABIA_NO_QUADRO: Tracos = ['.....eeee.........', '....ecccce........', '...becoccce.......', '..bbeccccccee.....', '....epcccccccee...', '....eppcccaaaaee..', '....epppccaaaaaeee', '.....epppplaaaeeae', '......eppplleeeee.', '.......eeeee......', '........f.f.......', '.......ff.ff......'];

export const SABIA: Tracos = [
  '.......eeeeee...............', '......eddddcce..............', '.....eddddcccce.............', '.....edwoccccce.............', '.....edooccccccee...........', '.....eddcccccccccee.........',
  '.....ellcccccccccccee.......', '.....eplpccccccccccccee.....', '.....eqpppccccaaaaaaaccee...', '.....eqqpppccaaaaaaaaaaaee..', '.....eqqppppcaadaadaaaaaaaee', '......eqqppppaaaaaaaaaaeeaae',
  '......eeqqppppaaaaaaeee..eee', '.......eeqqpppplllee........', '.........eeqqlllee..........', '...........eeeee............', '............f..f............', '............f..f............', '..........fff.fff...........'
];
export const BICO: Tracos = ['...bb', '.bbbb', '...bb'];
export const BICO_ABERTO: Tracos = ['b....', '.bbbb', '.....', '..bbb', '.bb..'];
export const ASA_ERGUIDA: Tracos = ['.........eee.', '.......eeaae.', '......eaadae.', '....eeaaaae..', '...eaaadae...', '..eaaaaae....', '.eaadaae.....', '.eaaaee......', '..eee........'];
