import { criarPincel } from '../arte/pincel';
import { criarElemento } from './elementos';

const CORES: Readonly<Record<string, string>> = {
  c: '#fff3d6', t: '#1a1229', o: '#f7c65b', l: '#c98a3c', a: '#8fd8f2', v: '#6fe39a', m: '#ff7a5c', r: '#c94a3c', b: '#5fa8a0'
};

const DESENHOS = {
  observar: ['............', '............', '...cccccc...', '..cccaaccc..', '.cccattaccc.', 'cccaattaaccc', 'cccaattaaccc', '.cccattaccc.', '..cccaaccc..', '...cccccc...', '............', '............'],
  esperar: ['.oooooooooo.', '..cccccccc..', '..cllllllc..', '...cllllc...', '....cllc....', '.....cl.....', '.....lc.....', '....c.lc....', '...c.l..c...', '..c.lllll...', '..cccccccc..', '.oooooooooo.'],
  falar: ['............', '.cccccccccc.', 'cccccccccccc', 'ccttcttcttcc', 'ccttcttcttcc', 'cccccccccccc', '.cccccccccc.', '..ccc.......', '..cc........', '..c.........', '............', '............'],
  agachar: ['.....oo.....', '.....oo.....', '...oooooo...', '....oooo....', '.....oo.....', '............', '....ccc.....', '....ccc.....', '..ccccc.....', '..c.bbbbb...', '....b..bb...', '.cccccccccc.'],
  oferecerAgua: ['.....a......', '....aaa.....', '....aca.....', '.....a......', '............', '.aaaaaaaaaa.', 'llccaaaaaall', 'oooooooooooo', '.oooooooooo.', '.lllllllllll', '..llllllll..', '............'],
  apoio: ['........c...', '........c...', '..cccccccc..', '..cbbbbbbc..', '..cbbbbbbc..', '..cccccccc..', '..cttcttcc..', '..cccccccc..', '..cttcttcc..', '..ccccccmc..', '..cccccccc..', '............'],
  medo: ['............', '....mmmm....', '....mmmm....', '....mmmm....', '....mmmm....', '....rmmr....', '.....mm.....', '............', '....mmmm....', '....mmmm....', '....rrrr....', '............'],
  confianca: ['............', '..vv...vv...', '.vvvv.vvvv..', 'vvcvvvvvvvv.', 'vcvvvvvvvvv.', 'vvvvvvvvvvv.', '.vvvvvvvvv..', '..vvvvvvv...', '...vvvvv....', '....vvv.....', '.....v......', '............']
} as const satisfies Record<string, readonly string[]>;

export type NomeDoIcone = keyof typeof DESENHOS;

export function criarIcone(nome: NomeDoIcone): HTMLCanvasElement {
  const linhas = DESENHOS[nome];
  const icone = criarElemento('canvas', { classe: 'icone' });
  Object.assign(icone, { width: linhas.length, height: linhas.length });
  const contexto = icone.getContext('2d');
  if (!contexto) return icone;
  const pincel = criarPincel(contexto);
  linhas.forEach((linha, y) => [...linha].forEach((simbolo, x) => {
    const cor = CORES[simbolo];
    if (cor) pincel.retangulo(x, y, 1, 1, cor);
  }));
  return icone;
}
