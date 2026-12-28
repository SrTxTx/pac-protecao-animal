import type { Toque } from './toque';

const RONCO = { ritmo: 26, profundidade: 0.85 };

const nota = (de: number, inicio: number, duracao: number, volume: number): readonly Toque[] => [
  { timbre: 'triangle', de, inicio, duracao, volume },
  { timbre: 'sine', de: de * 2, inicio, duracao: duracao * 0.6, volume: volume * 0.3 }
];

const INTERVALO_DO_FOLEGO = 0.34;

const arfada = (vez: number): readonly Toque[] => [
  { timbre: 'ruido', de: 1500, para: 850, inicio: vez * INTERVALO_DO_FOLEGO, duracao: 0.17, volume: 0.85, ataque: 0.03 },
  { timbre: 'sawtooth', de: 170, para: 130, inicio: vez * INTERVALO_DO_FOLEGO, duracao: 0.14, volume: 0.17, ataque: 0.03, filtro: 700 },
  { timbre: 'ruido', de: 2100, para: 2700, inicio: vez * INTERVALO_DO_FOLEGO + 0.18, duracao: 0.13, volume: 0.42, ataque: 0.05 }
];

const DA_INTERFACE = {
  botao: [{ timbre: 'triangle', de: 620, para: 760, duracao: 0.06, volume: 0.16 }],
  letra: [{ timbre: 'triangle', de: 430, para: 400, duracao: 0.035, volume: 0.06 }],
  radio: [
    { timbre: 'ruido', de: 2400, duracao: 0.12, volume: 0.16, foco: 2 },
    { timbre: 'square', de: 880, inicio: 0.1, duracao: 0.07, volume: 0.05 },
    { timbre: 'square', de: 1175, inicio: 0.19, duracao: 0.09, volume: 0.05 }
  ],
  ficha: [{ timbre: 'ruido', de: 1800, para: 3600, duracao: 0.18, volume: 0.14, ataque: 0.05 }, ...nota(523, 0.14, 0.3, 0.2), ...nota(784, 0.28, 0.5, 0.2)],
  selo: [...nota(523, 0, 0.3, 0.22), ...nota(659, 0.15, 0.3, 0.22), ...nota(784, 0.3, 0.35, 0.22), ...nota(1047, 0.48, 0.9, 0.26), ...nota(659, 0.48, 0.9, 0.14)]
} as const satisfies Readonly<Record<string, readonly Toque[]>>;

const DAS_RESPOSTAS = {
  certo: [...nota(587, 0, 0.22, 0.2), ...nota(880, 0.1, 0.4, 0.2)],
  repensar: [...nota(392, 0, 0.22, 0.16), ...nota(330, 0.14, 0.4, 0.16)],
  patinha: nota(659, 0, 0.35, 0.24),
  coracao: [{ timbre: 'sine', de: 660, para: 990, duracao: 0.22, volume: 0.16 }],
  resgate: [...nota(440, 0, 0.25, 0.2), ...nota(554, 0.14, 0.25, 0.2), ...nota(659, 0.28, 0.6, 0.22)],
  familia: [...nota(523, 0, 0.25, 0.2), ...nota(698, 0.16, 0.25, 0.2), ...nota(880, 0.32, 0.3, 0.22), ...nota(1047, 0.5, 0.8, 0.22)]
} as const satisfies Readonly<Record<string, readonly Toque[]>>;

const DOS_DESAFIOS = {
  acerto: [{ timbre: 'triangle', de: 784, para: 1047, duracao: 0.12, volume: 0.18 }],
  erro: [{ timbre: 'triangle', de: 190, para: 110, duracao: 0.2, volume: 0.32 }],
  nota: nota(523, 0, 0.42, 0.28),
  batida: [{ timbre: 'sine', de: 165, para: 90, duracao: 0.14, volume: 0.42 }],
  escudo: [{ timbre: 'triangle', de: 520, para: 380, duracao: 0.1, volume: 0.2 }, { timbre: 'ruido', de: 1500, duracao: 0.06, volume: 0.1 }],
  folha: [{ timbre: 'ruido', de: 3200, para: 2100, duracao: 0.16, volume: 0.3, tremor: { ritmo: 45, profundidade: 0.9 } }],
  atencao: [{ timbre: 'sine', de: 494, para: 587, duracao: 0.14, volume: 0.14 }],
  inspirar: [{ timbre: 'ruido', de: 500, para: 1500, duracao: 1.9, volume: 0.2, ataque: 0.9 }],
  expirar: [{ timbre: 'ruido', de: 1300, para: 380, duracao: 1.9, volume: 0.2, ataque: 0.5 }],
  gota: [{ timbre: 'sine', de: 480, para: 760, duracao: 0.09, volume: 0.16 }, { timbre: 'ruido', de: 1100, duracao: 0.14, volume: 0.09 }],
  silaba: [{ timbre: 'sawtooth', de: 205, para: 180, duracao: 0.17, volume: 0.16, ataque: 0.03, filtro: 720 }]
} as const satisfies Readonly<Record<string, readonly Toque[]>>;

const DO_MUNDO = {
  passo: [{ timbre: 'ruido', de: 420, para: 260, duracao: 0.07, volume: 0.2 }],
  passagem: [{ timbre: 'ruido', de: 500, para: 1400, duracao: 0.4, volume: 0.14, ataque: 0.18 }],
  bola: [{ timbre: 'sine', de: 300, para: 620, duracao: 0.2, volume: 0.24 }],
  passarinho: [
    { timbre: 'sine', de: 3100, para: 2500, duracao: 0.09, volume: 0.05 },
    { timbre: 'sine', de: 2700, para: 3400, inicio: 0.13, duracao: 0.08, volume: 0.05 },
    { timbre: 'sine', de: 3300, para: 2600, inicio: 0.24, duracao: 0.13, volume: 0.05 }
  ],
  grilo: [
    { timbre: 'sine', de: 4100, duracao: 0.3, volume: 0.025, ataque: 0.05, tremor: { ritmo: 32, profundidade: 1 } },
    { timbre: 'sine', de: 4100, inicio: 0.5, duracao: 0.3, volume: 0.025, ataque: 0.05, tremor: { ritmo: 32, profundidade: 1 } }
  ]
} as const satisfies Readonly<Record<string, readonly Toque[]>>;

const DOS_ANIMAIS = {
  latido: [
    { timbre: 'sawtooth', de: 430, para: 210, duracao: 0.13, volume: 0.34, filtro: 1500 },
    { timbre: 'ruido', de: 1100, para: 600, duracao: 0.09, volume: 0.24 }
  ],
  latidoFeliz: [
    { timbre: 'sawtooth', de: 470, para: 260, duracao: 0.11, volume: 0.24, filtro: 1600 },
    { timbre: 'ruido', de: 1200, para: 700, duracao: 0.07, volume: 0.14 },
    { timbre: 'sawtooth', de: 520, para: 280, inicio: 0.2, duracao: 0.12, volume: 0.24, filtro: 1600 },
    { timbre: 'ruido', de: 1200, para: 700, inicio: 0.2, duracao: 0.07, volume: 0.14 }
  ],
  rosnado: [
    { timbre: 'sawtooth', de: 104, para: 84, duracao: 1.1, volume: 0.4, ataque: 0.18, filtro: 900, tremor: RONCO },
    { timbre: 'ruido', de: 520, para: 400, duracao: 1.1, volume: 0.3, ataque: 0.2, tremor: RONCO }
  ],
  choro: [
    { timbre: 'triangle', de: 640, para: 900, duracao: 0.2, volume: 0.13, ataque: 0.05 },
    { timbre: 'triangle', de: 900, para: 560, inicio: 0.17, duracao: 0.38, volume: 0.13, ataque: 0.03 }
  ],
  miado: [
    { timbre: 'sawtooth', de: 520, para: 740, duracao: 0.2, volume: 0.13, ataque: 0.06, filtro: 1500 },
    { timbre: 'sawtooth', de: 740, para: 440, inicio: 0.16, duracao: 0.4, volume: 0.13, ataque: 0.04, filtro: 1200 }
  ],
  arfar: [0, 1, 2].flatMap(arfada),
  suspiroFeliz: [
    { timbre: 'sawtooth', de: 210, para: 290, duracao: 0.3, volume: 0.24, ataque: 0.1, filtro: 900 },
    { timbre: 'sawtooth', de: 290, para: 150, inicio: 0.22, duracao: 0.62, volume: 0.26, ataque: 0.08, filtro: 800 },
    { timbre: 'ruido', de: 1000, para: 480, inicio: 0.4, duracao: 0.6, volume: 0.3, ataque: 0.16 }
  ],
  bufo: [{ timbre: 'ruido', de: 4600, para: 3200, duracao: 0.6, volume: 0.24, ataque: 0.06 }],
  ronronar: [
    { timbre: 'sawtooth', de: 62, duracao: 1.15, volume: 0.4, ataque: 0.3, filtro: 620, tremor: RONCO },
    { timbre: 'ruido', de: 460, duracao: 1.15, volume: 0.26, ataque: 0.3, tremor: RONCO }
  ]
} as const satisfies Readonly<Record<string, readonly Toque[]>>;

const TODOS = { ...DA_INTERFACE, ...DAS_RESPOSTAS, ...DOS_DESAFIOS, ...DO_MUNDO, ...DOS_ANIMAIS };

export type NomeDoEfeito = keyof typeof TODOS;
export const EFEITOS: Readonly<Record<NomeDoEfeito, readonly Toque[]>> = TODOS;
