// Regras do jogo, sem DOM: roda também no Node (test/rules.test.js).
import { state, day, itemDef, itemTags, getRot, heldId, isLocked } from './state.js';

export function rotateCells(cells, deg) {
  let pts = cells;
  for (let i = 0; i < deg / 90; i++) pts = pts.map(([r, c]) => [c, -r]);
  const minR = Math.min(...pts.map(p => p[0]));
  const minC = Math.min(...pts.map(p => p[1]));
  return pts.map(([r, c]) => [r - minR, c - minC]);
}

const key = (r, c) => `${r},${c}`;
const inGrid = (r, c) => r >= 0 && r < state.rows && c >= 0 && c < state.cols;

// Células da grade ocupadas pela peça na posição p = { r, c, deg }.
export function cellsOf(id, p) {
  return rotateCells(itemDef(id).cells, p.deg).map(([r, c]) => [p.r + r, p.c + c]);
}

export const isDead = (r, c) => state.deadCells.some(([dr, dc]) => dr === r && dc === c);

export function extrasCount() {
  return Object.keys(state.placed).filter(id => !itemDef(id).base).length;
}

function occupancy(map) {
  const cellMap = {};
  for (const [id, p] of Object.entries(map)) {
    for (const [r, c] of cellsOf(id, p)) cellMap[key(r, c)] = id;
  }
  return cellMap;
}

export function canPlace(id, p) {
  const { [id]: _, ...others } = state.placed;
  const occ = occupancy(others);
  return cellsOf(id, p).every(([r, c]) => inGrid(r, c) && !isDead(r, c) && !occ[key(r, c)]);
}

export function evaluate(map = state.placed) {
  const { rule } = day();
  const cellMap = occupancy(map);
  const weight = Object.keys(map).reduce((sum, id) => sum + (itemDef(id).weight || 0), 0);
  const sparks = [];
  const bracePins = [];
  const braceCounts = {};
  const accessFail = new Set();

  for (const [id, p] of Object.entries(map)) {
    const tags = itemTags(id);
    const cells = cellsOf(id, p);

    if (rule === 'liquid_elec') {
      const enemy = tags.includes('liquid') ? 'elec' : tags.includes('elec') ? 'liquid' : null;
      for (const [r, c] of cells) {
        for (const [nr, nc] of [[r + 1, c], [r, c + 1]]) {
          const oid = cellMap[key(nr, nc)];
          if (oid && itemTags(oid).includes(enemy)) sparks.push({ r1: r, c1: c, r2: nr, c2: nc });
        }
      }
    } else if (rule === 'brace' && tags.includes('fragile')) {
      braceCounts[id] = 0;
      for (const [r, c] of cells) {
        for (const [nr, nc, dir] of [[r - 1, c, 'top'], [r + 1, c, 'bottom'], [r, c - 1, 'left'], [r, c + 1, 'right']]) {
          const oid = cellMap[key(nr, nc)];
          if (!inGrid(nr, nc) || isDead(nr, nc) || (oid && oid !== id)) {
            braceCounts[id]++;
            bracePins.push({ r, c, dir });
          }
        }
      }
    } else if (rule === 'access' && tags.includes('access')) {
      const touches = cells.some(([r, c]) => r === 0 || r === state.rows - 1 || c === 0 || c === state.cols - 1);
      if (!touches) accessFail.add(id);
    }
  }

  const weightOk = rule !== 'weight' || weight <= state.maxWeight;
  return {
    weight, weightOk, sparks, bracePins, braceCounts, accessFail,
    rulesOk: weightOk && !sparks.length && !accessFail.size && Object.values(braceCounts).every(n => n >= 2)
  };
}

export function kiSolved() {
  return day().ki.need.every(id => state.placed[id]) && evaluate().rulesOk;
}

// Mala como ficaria se a peça na mão fosse solta na célula sob o cursor.
export function simPlaced() {
  const id = heldId();
  if (!id || !state.hoverCell || isLocked(id)) return state.placed;
  const p = { ...state.hoverCell, deg: getRot(id) };
  return canPlace(id, p) ? { ...state.placed, [id]: p } : state.placed;
}

export function setPlaced(layout) {
  state.placed = {};
  for (const [id, [r, c, deg]] of Object.entries(layout)) {
    state.placed[id] = { r, c, deg };
    state.rots[id] = deg;
  }
}

export function setupAct(act) {
  const a = day()[act];
  Object.assign(state, {
    act, rows: a.rows, cols: a.cols, maxWeight: a.maxWeight || null,
    tray: a.tray.slice(), pending: [], sacrificed: [], deadCells: [],
    retagActive: false, selectedId: null, hoverCell: null, dragging: null
  });
  setPlaced(a.init);
}

export function setupTen() {
  const { ten } = day();
  Object.assign(state, {
    act: 'ten', tray: [], pending: [], sacrificed: [], selectedId: null,
    broughtIds: Object.keys(state.placed).filter(id => !itemDef(id).base)
  });

  if (ten.type === 'force_insert') state.pending = ten.spawn.slice();
  else if (ten.type === 'shrink_weight') state.maxWeight = ten.newMaxWeight;
  else if (ten.type === 'retag_access') state.retagActive = true;
  else if (ten.type === 'dead_zone') {
    state.deadCells = ten.deadCells;
    for (const [id, p] of Object.entries(state.placed)) {
      if (cellsOf(id, p).some(([r, c]) => isDead(r, c))) {
        delete state.placed[id];
        state.pending.push(id);
      }
    }
  }
}
