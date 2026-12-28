import type { IdDaZona } from '../conteudo/esquema-da-zona';

export type NomeDaMusica = IdDaZona | 'cuidado' | 'risco' | 'carinho' | 'final';

export interface Musica {
  readonly andamento: number;
  readonly tempos: 3 | 4;
  readonly transpor?: number;
  readonly brilho: number;
  readonly acordes: readonly string[];
  readonly melodias: readonly (readonly string[])[];
}

const centro: Musica = {
  andamento: 84, tempos: 4, brilho: 2600,
  acordes: ['C', 'G', 'Am', 'F', 'C', 'Em', 'F', 'G'],
  melodias: [
    ['E5:1 G5:1 A5:1 G5:1', 'D5:2 B4:1 D5:1', 'E5:1 C5:1 A4:2', 'C5:1 A4:1 C5:2', 'E5:1 G5:1 C6:1 G5:1', 'B5:1.5 A5:0.5 G5:2', 'A5:1 G5:1 F5:1 A5:1', 'G5:3 r:1'],
    ['G5:1.5 E5:0.5 C5:2', 'D5:1 G5:1 B5:2', 'C6:1 B5:1 A5:2', 'A5:1 G5:1 F5:2', 'E5:1 F5:1 G5:2', 'G5:1 E5:1 B4:2', 'C5:1 F5:1 A5:1 G5:1', 'D5:3 r:1']
  ]
};

const bairro: Musica = {
  andamento: 98, tempos: 4, brilho: 2800,
  acordes: ['F', 'Bb', 'C', 'F', 'Dm', 'Bb', 'C', 'F'],
  melodias: [
    ['A4:0.5 C5:0.5 F5:1 E5:0.5 D5:0.5 C5:1', 'D5:1 F5:1 D5:2', 'E5:0.5 D5:0.5 C5:1 E5:1 G5:1', 'F5:2 r:1 C5:1', 'D5:0.5 F5:0.5 A5:1 F5:2', 'D5:1 Bb4:1 D5:1 F5:1', 'E5:1 G5:1 E5:1 C5:1', 'F5:3 r:1'],
    ['C5:1 F5:1 A5:1 F5:1', 'Bb5:1.5 A5:0.5 F5:2', 'G5:1 E5:1 C5:2', 'A5:1 F5:1 C5:2', 'F5:1 D5:1 A4:2', 'Bb4:1 D5:1 F5:2', 'G5:1 F5:1 E5:1 D5:1', 'F5:3 r:1']
  ]
};

const beira: Musica = {
  andamento: 92, tempos: 3, brilho: 2400,
  acordes: ['G', 'D', 'Em', 'C', 'G', 'Bm', 'C', 'D'],
  melodias: [
    ['B4:1 D5:1 G5:1', 'F#5:2 D5:1', 'E5:1 G5:1 B5:1', 'A5:1 G5:2', 'B5:1 A5:1 G5:1', 'F#5:1 D5:1 B4:1', 'C5:1 E5:1 G5:1', 'A5:2 r:1'],
    ['G5:2 D5:1', 'A5:1 F#5:1 D5:1', 'G5:1 E5:1 B4:1', 'C5:2 E5:1', 'D5:1 G5:1 B5:1', 'D5:2 F#5:1', 'E5:1 C5:1 E5:1', 'D5:2 r:1']
  ]
};

const industrial: Musica = {
  andamento: 76, tempos: 4, brilho: 1900,
  acordes: ['Am', 'F', 'C', 'G', 'Am', 'Dm', 'Em', 'Am'],
  melodias: [
    ['A4:1 C5:1 E5:2', 'F5:1 E5:1 C5:2', 'E5:1 G5:1 E5:2', 'D5:1 B4:1 G4:2', 'A4:1 E5:1 C5:2', 'D5:1 F5:1 A5:2', 'G5:1 E5:1 B4:2', 'A4:3 r:1'],
    ['E5:2 C5:1 A4:1', 'A4:1 C5:1 F5:2', 'G5:2 E5:1 C5:1', 'B4:1 D5:1 G5:2', 'E5:1 A5:1 E5:2', 'F5:1 D5:1 A4:2', 'B4:1 E5:1 G5:2', 'A5:3 r:1']
  ]
};

const cuidado: Musica = {
  andamento: 66, tempos: 4, brilho: 1700,
  acordes: ['D', 'A', 'Bm', 'G', 'D', 'G', 'A', 'D'],
  melodias: [
    ['F#5:3 r:1', 'E5:2 C#5:2', 'D5:3 r:1', 'B4:2 D5:2', 'A4:2 F#5:2', 'G5:3 r:1', 'E5:2 C#5:2', 'D5:3 r:1'],
    ['r:2 A4:2', 'C#5:2 E5:2', 'F#5:3 r:1', 'D5:2 B4:2', 'r:2 F#5:2', 'G5:2 B5:2', 'A5:2 E5:2', 'F#5:3 r:1']
  ]
};

const risco: Musica = { andamento: 54, tempos: 4, brilho: 900, acordes: ['Dm', 'Bb', 'Gm', 'Dm'], melodias: [] };

const carinho: Musica = {
  andamento: 78, tempos: 3, brilho: 2200,
  acordes: ['F', 'C', 'Dm', 'Bb', 'F', 'C', 'Bb', 'F'],
  melodias: [
    ['A5:2 F5:1', 'G5:2 E5:1', 'F5:2 D5:1', 'D5:1 F5:2', 'C5:1 F5:1 A5:1', 'G5:3', 'F5:1 D5:1 Bb4:1', 'C5:2 r:1'],
    ['C6:2 A5:1', 'G5:1 E5:1 C5:1', 'A5:2 F5:1', 'Bb5:2 F5:1', 'A5:1 C6:1 A5:1', 'G5:2 E5:1', 'D5:1 F5:1 D5:1', 'F5:2 r:1']
  ]
};

export const MUSICAS: Readonly<Record<NomeDaMusica, Musica>> = { centro, bairro, beira, industrial, cuidado, risco, carinho, final: { ...centro, andamento: 72, transpor: 5, brilho: 2200 } };
