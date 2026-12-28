export function acharProximaArea<Area extends string>(origem: Area, destino: Area, listarVizinhas: (area: Area) => readonly Area[]): Area | undefined {
  const visitadas = new Set([origem]);
  const fila = listarVizinhas(origem).map(vizinha => ({ area: vizinha, primeiroPasso: vizinha }));
  for (const { area, primeiroPasso } of fila) {
    if (visitadas.has(area)) continue;
    if (area === destino) return primeiroPasso;
    visitadas.add(area);
    fila.push(...listarVizinhas(area).map(vizinha => ({ area: vizinha, primeiroPasso })));
  }
  return undefined;
}
