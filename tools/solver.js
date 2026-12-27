// Solver exato: percorre os conjuntos de peças do mais valioso ao menos valioso e para no primeiro que cabe.
import { rotateCells } from '../js/rules.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const NODES = 60000; // por conjunto; estourou, o resultado é "não sei" e o gerador troca de seed

// Grade como lista de células vivas; `near` guarda as vizinhas vivas e `edge`, quem encosta em borda ou buraco.
export function makeGrid(cells) {
  const list = cells.toSorted((a, b) => a[0] - b[0] || a[1] - b[1]);
  const at = new Map(list.map(([r, c], i) => [r * 100 + c, i]));
  const near = list.map(([r, c]) => DIRS.map(([dr, dc]) => at.get((r + dr) * 100 + c + dc)).filter(i => i !== undefined));
  return { list, at, near, edge: near.map(n => n.length < 4), fits: new Map() };
}

export function connected(grid) {
  const seen = new Set([0]);
  for (const i of seen) grid.near[i].forEach(n => seen.add(n));
  return seen.size === grid.list.length;
}

// Encaixes de uma forma, agrupados pela primeira célula coberta na ordem de leitura.
function fitsOf(grid, piece) {
  const id = piece.cells.join(';');
  if (grid.fits.has(id)) return grid.fits.get(id);
  const byFirst = grid.list.map(() => []);
  const seen = new Set();
  for (const deg of [0, 90, 180, 270]) {
    const shape = rotateCells(piece.cells, deg).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (seen.has(shape.join(';'))) continue;
    seen.add(shape.join(';'));
    grid.list.forEach(([r, c], first) => {
      const [r0, c0] = [r - shape[0][0], c - shape[0][1]];
      const cells = shape.map(([dr, dc]) => grid.at.get((r0 + dr) * 100 + c0 + dc));
      if (r0 >= 0 && c0 >= 0 && !cells.includes(undefined)) byFirst[first].push({ cells, p: [r0, c0, deg] });
    });
  }
  grid.fits.set(id, byFirst);
  return byFirst;
}

const clash = (a, b) => (a.tag === 'liquid' && b.tag === 'elec') || (a.tag === 'elec' && b.tag === 'liquid');

// Encaixa TODAS as peças respeitando a regra: { id: [r, c, deg] }, null se é impossível, undefined se desistiu.
// `fixed` ({ id: posição }) prende essas peças onde estão. `accept(solução)` pode recusar (false: tente outra) ou desistir (undefined).
export function pack(pieces, grid, rule, { fixed = {}, accept = () => true } = {}) {
  let slack = grid.list.length - pieces.reduce((sum, p) => sum + p.cells.length, 0);
  if (slack < 0) return null;
  const order = pieces.toSorted((a, b) => b.cells.length - a.cells.length);
  const kinds = order.map(p => fixed[p.id] ? p.id : p.cells.join(';') + p.tag);
  const fits = order.map(p => {
    const all = fitsOf(grid, p), at = fixed[p.id]?.join();
    return at ? all.map(list => list.filter(fit => fit.p.join() === at)) : all;
  });
  const occ = new Array(grid.list.length).fill(null); // null = indefinida, false = vazia, ou a peça
  const spots = new Map();
  const layout = () => Object.fromEntries([...spots].map(([p, fit]) => [p.id, fit.p]));
  let nodes = 0;

  const braced = () => order.every(p => p.tag !== 'fragile' || spots.get(p).cells
    .reduce((n, i) => n + 4 - grid.near[i].length + grid.near[i].filter(j => occ[j] && occ[j] !== p).length, 0) >= 2);

  function walk(i) {
    if (spots.size === order.length) return (rule !== 'brace' || braced()) && accept(layout());
    while (i < occ.length && occ[i] !== null) i++;
    if (i === occ.length) return false;
    if (++nodes > NODES) return undefined;
    const tried = new Set();
    for (let k = 0; k < order.length; k++) {
      const piece = order[k];
      if (spots.has(piece) || tried.has(kinds[k])) continue;
      tried.add(kinds[k]);
      for (const fit of fits[k][i]) {
        if (fit.cells.some(j => occ[j] !== null)) continue;
        if (piece.tag === 'access' && !fit.cells.some(j => grid.edge[j])) continue;
        if (rule === 'liquid_elec' && piece.tag && fit.cells.some(j => grid.near[j].some(n => occ[n] && clash(occ[n], piece)))) continue;
        for (const j of fit.cells) occ[j] = piece;
        spots.set(piece, fit);
        const ok = walk(i + 1);
        if (ok !== false) return ok;
        spots.delete(piece);
        for (const j of fit.cells) occ[j] = null;
      }
    }
    if (!slack) return false;
    slack--;
    occ[i] = false;
    const ok = walk(i + 1);
    if (ok !== false) return ok;
    occ[i] = null;
    slack++;
    return false;
  }

  const ok = walk(0);
  if (!ok) return ok === false ? null : undefined;
  return layout();
}

export const worth = pieces => pieces.reduce((sum, p) => sum + p.value, 0);

// Melhor conjunto que cabe junto com `must`. `ways` conta soluções diferentes a até 10% da melhor, parando em `want`.
export function best(pool, grid, { rule, maxWeight = Infinity, must = [], want = 1 }) {
  const room = grid.list.length - must.reduce((sum, p) => sum + p.cells.length, 0);
  const load = maxWeight - must.reduce((sum, p) => sum + p.weight, 0);
  const sets = [];
  for (let mask = 0; mask < 1 << pool.length; mask++) {
    let area = 0, weight = 0, value = 0;
    for (let k = 0; k < pool.length; k++) {
      if (mask >> k & 1) { area += pool[k].cells.length; weight += pool[k].weight; value += pool[k].value; }
    }
    if (area <= room && weight <= load) sets.push({ mask, value });
  }
  sets.sort((a, b) => b.value - a.value);

  let top = null, ways = 0;
  for (const { mask, value } of sets) {
    if (top && (ways >= want || value < top.value * .9)) break;
    const pieces = pool.filter((_, k) => mask >> k & 1);
    const layout = pack([...must, ...pieces], grid, rule);
    if (layout === undefined && !top) return null; // sem prova de ótimo, a seed não serve
    if (!layout) continue;
    ways++;
    top ??= { pieces, value, layout };
  }
  return top && { ...top, ways };
}
