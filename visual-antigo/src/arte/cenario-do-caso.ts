import type { Pincel } from './pincel';

export function pintarCenarioDoCaso(pincel: Pincel): void {
  [pintarCeuEMorro, pintarIgreja, pintarPraca, pintarMuro, pintarCalcada].forEach(pintar => pintar(pincel));
}

function pintarCeuEMorro({ retangulo }: Pincel): void {
  retangulo(0, 0, 320, 110, '#a8dbe8');
  retangulo(0, 48, 320, 70, '#cdebe4');
  ([[40, 18, 34], [190, 26, 26], [276, 14, 30]] as const).forEach(([x, y, largura]) => {
    retangulo(x, y, largura, 5, '#f4fcf8');
    retangulo(x + 6, y - 4, largura - 14, 4, '#f4fcf8');
  });
  for (let x = 0; x < 320; x++) {
    retangulo(x, 66 - 14 * Math.sin(x / 62 + 0.4) - 3 * Math.sin(x / 17), 1, 80, '#93c4ac');
    retangulo(x, 92 - 10 * Math.sin(x / 44 + 2.4) - 3 * Math.sin(x / 13), 1, 60, '#639f78');
  }
}

function pintarIgreja({ retangulo }: Pincel): void {
  retangulo(222, 92, 48, 46, '#efe0bd');
  retangulo(222, 92, 6, 46, '#d8c59b');
  retangulo(238, 62, 16, 76, '#f8efd8');
  retangulo(238, 62, 3, 76, '#dccba4');
  for (let linha = 0; linha < 14; linha++) retangulo(246 - linha * 0.75, 48 + linha, linha * 1.5 + 1, 1, '#b5533c');
  retangulo(245, 38, 2, 10, '#5b4636');
  retangulo(243, 41, 6, 2, '#5b4636');
  [219, 254].forEach(x => retangulo(x, 88, 19, 5, '#b5533c'));
  retangulo(243, 72, 6, 9, '#5f8ea0');
  retangulo(242, 120, 8, 18, '#7a4a2e');
  [228, 259].forEach(x => retangulo(x, 104, 5, 10, '#5f8ea0'));
}

function pintarPraca({ retangulo, disco }: Pincel): void {
  ([[300, 102, 17], [200, 112, 12]] as const).forEach(([x, y, raio]) => {
    retangulo(x - 2, y, 5, 140 - y, '#6e4a30');
    disco(x, y, raio, '#2f6b46');
    disco(x - 2, y - 3, raio - 3, '#3f8656');
    disco(x - 5, y - 6, Math.round(raio / 2.4), '#5fa869');
  });
  retangulo(150, 132, 170, 8, '#86b86a');
  for (let x = 152; x < 320; x += 7) retangulo(x, 131, 2, 2, '#a5cf7f');
}

function pintarMuro({ retangulo }: Pincel): void {
  retangulo(0, 68, 166, 72, '#8fbcb8');
  retangulo(0, 126, 166, 14, '#739f9d');
  retangulo(0, 68, 166, 3, '#6b9693');
  retangulo(0, 62, 170, 6, '#d9c3a0');
  retangulo(0, 67, 170, 1, '#a78c69');
  retangulo(156, 58, 14, 82, '#a5cdc8');
  retangulo(156, 58, 2, 82, '#7fabaa');
  retangulo(153, 54, 20, 5, '#d9c3a0');
  ([[14, 82, 4], [52, 104, 3]] as const).forEach(([x, y, fileiras]) => {
    for (let fileira = 0; fileira < fileiras; fileira++)
      for (let tijolo = 0; tijolo < 4 - (fileira % 2); tijolo++)
        retangulo(x + tijolo * 9 + (fileira % 2) * 4, y + fileira * 5, 8, 4, (tijolo + fileira) % 3 ? '#b9694a' : '#a35638');
  });
}

function pintarCalcada({ retangulo }: Pincel): void {
  retangulo(0, 140, 320, 40, '#cdc4b4');
  retangulo(0, 140, 320, 2, '#ece5d7');
  retangulo(0, 142, 320, 1, '#a59b8b');
  [153, 166].forEach(y => retangulo(0, y, 320, 1, '#b4aa99'));
  ([[143, 10, 0], [154, 12, 16], [167, 13, 4]] as const).forEach(([y, altura, inicio]) => {
    for (let x = inicio; x < 320; x += 32) retangulo(x, y, 1, altura, '#b4aa99');
  });
}
