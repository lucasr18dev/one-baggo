// Regras do jogo, sem DOM: roda também no Node (test/rules.test.js).
import { state, day, ten, itemDef, itemTags, getRot, heldId, isLocked, isBase, stripLists } from './state.js';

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

// Bloqueio de fábrica da mochila, e não do imprevisto.
export const isBuilt = (r, c) => state.act !== 'ki' && day().sho.dead.some(([dr, dc]) => dr === r && dc === c);

export const isLive = (r, c) => inGrid(r, c) && !isDead(r, c);

export function extrasCount() {
  return Object.keys(state.placed).filter(id => !isBase(id)).length;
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
  return cellsOf(id, p).every(([r, c]) => isLive(r, c) && !occ[key(r, c)]);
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
          if (!isLive(nr, nc) || (oid && oid !== id)) {
            braceCounts[id]++;
            bracePins.push({ r, c, dir });
          }
        }
      }
    } else if (rule === 'access' && tags.includes('access')) {
      // Buraco também é borda: vale encostar em qualquer célula que não existe.
      const touches = cells.some(([r, c]) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].some(([nr, nc]) => !isLive(nr, nc)));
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
    tray: a.tray.slice(), pending: [], sacrificed: [], deadCells: a.dead ?? [],
    retagged: null, selectedId: null, hoverCell: null, dragging: null,
    hint: null, history: []
  });
  setPlaced(a.init);
}

// Peça levada e deixada para trás no imprevisto custa um quinto do que vale.
export const DISCARD_TAX = 0.2;

const worth = ids => ids.reduce((sum, id) => sum + (itemDef(id).value ?? 0), 0);
export const discardCost = id => worth([id]) * DISCARD_TAX;
export const score = () => Math.max(0, worth(Object.keys(state.placed)) - worth([...state.pending, ...state.sacrificed]) * DISCARD_TAX);

// Pontos para ganhar a estrela n + 1, como fração do ótimo provado pelo gerador.
export const starGoal = (n, { best }) => Math.ceil(best * [.6, .83, .95][n]);
export const stars = (points, daily) => [0, 1, 2].filter(n => points >= starGoal(n, daily)).length;

export function setupTen() {
  const { spawn = [], dead = [], retag = null, maxWeight = state.maxWeight } = ten();
  Object.assign(state, {
    act: 'ten', tray: [], pending: spawn.slice(), sacrificed: [],
    retagged: retag, maxWeight, deadCells: [...state.deadCells, ...dead], selectedId: null,
    broughtIds: Object.keys(state.placed).filter(id => !isBase(id)),
    hint: null, history: []
  });

  for (const [id, p] of Object.entries(state.placed)) {
    if (cellsOf(id, p).some(([r, c]) => isDead(r, c))) {
      delete state.placed[id];
      state.pending.push(id);
    }
  }
  state.displaced = state.pending.filter(id => !isBase(id));
}

// Extra derrubado pelo imprevisto que não voltou para a mala conta como corte.
export function closeTen() {
  state.sacrificed.push(...state.pending);
  state.pending = [];
}

// A viagem terminada, do jeito que os selos perguntam (album.js).
export function tripResult() {
  const ids = Object.keys(state.placed);
  const { rule, best, items } = day();
  const points = score();
  const used = ids.reduce((sum, id) => sum + itemDef(id).cells.length, 0);
  const has = object => ids.some(id => itemDef(id).object === object);
  return {
    rule, best, points, has,
    stars: stars(points, day()),
    items: extrasCount(),
    cuts: state.sacrificed.length,
    free: state.rows * state.cols - state.deadCells.length - used,
    spare: state.maxWeight - evaluate().weight,
    displaced: state.displaced.length,
    allBack: state.displaced.every(id => state.placed[id]),
    elec: ids.some(id => itemDef(id).tags.includes('elec')),
    leftHome: object => !has(object) && Object.keys(items).some(id => items[id].object === object && !state.sacrificed.includes(id)),
    hinted: state.hinted
  };
}

// ---- Jogadas ----

const UNDO_KEYS = ['placed', 'tray', 'pending', 'sacrificed', 'rots'];

export function remember() {
  state.history.push(structuredClone(Object.fromEntries(UNDO_KEYS.map(k => [k, state[k]]))));
}

export function undo() {
  const prev = state.history.pop();
  if (!prev) return false;
  Object.assign(state, prev, { selectedId: null, hoverCell: null, hint: null });
  return true;
}

export function place(id, p) {
  if (!canPlace(id, p)) return false;
  remember();
  stripLists(id);
  state.placed[id] = p;
  state.rots[id] = p.deg;
  return true;
}

// Tira da mala. Antes do Ten, o obrigatório não sai; no Ten, volta a ficar pendente e o resto fica para trás.
export function takeOut(id) {
  if (!state.placed[id] || isLocked(id) || (state.act !== 'ten' && isBase(id))) return false;
  remember();
  delete state.placed[id];
  stripLists(id);
  state[state.act !== 'ten' ? 'tray' : isBase(id) ? 'pending' : 'sacrificed'].push(id);
  return true;
}

// Peça quadrada fica igual em qualquer giro.
export function canRotate(id) {
  const sig = deg => rotateCells(itemDef(id).cells, deg).map(String).sort().join(' ');
  return !isLocked(id) && sig(0) !== sig(90);
}

// Encaixe válido mais perto de (r, c), que podem ser fracionários.
export function nearestFit(id, r, c, deg = getRot(id), reach = 1) {
  let best = null;
  for (let pr = 0; pr < state.rows; pr++) {
    for (let pc = 0; pc < state.cols; pc++) {
      const dist = Math.hypot(pr - r, pc - c);
      const p = { r: pr, c: pc, deg };
      if (dist < (best?.dist ?? reach) && canPlace(id, p)) best = { p, dist };
    }
  }
  return best?.p ?? null;
}

// Encaixe em que a peça cobre a célula tocada.
export function fitCovering(id, cell) {
  const deg = getRot(id);
  return rotateCells(itemDef(id).cells, deg)
    .map(([r, c]) => ({ r: cell.r - r, c: cell.c - c, deg }))
    .find(p => canPlace(id, p)) ?? null;
}

// Gira na mala; se não couber no mesmo lugar, desliza até uma célula vizinha.
export function rotate(id) {
  const deg = (getRot(id) + 90) % 360;
  const p = state.placed[id];
  if (p) {
    const fit = nearestFit(id, p.r, p.c, deg, 1.5);
    return !!fit && place(id, fit);
  }
  remember();
  state.rots[id] = deg;
  return true;
}

// ---- O que falta e o que fazer ----

// Motivo de ainda não dar para seguir viagem, ou null.
export function blocker() {
  const out = state.pending.find(isBase);
  if (out) return { kind: 'missing', id: out };
  return evaluate().rulesOk ? null : { kind: 'rule' };
}

function wanted() {
  if (state.act === 'ki') return day().ki.need.filter(id => !state.placed[id]);
  if (state.act === 'sho') return state.tray;
  const must = state.pending.filter(isBase);
  return must.length ? must : state.pending;
}

function goodFit(id) {
  for (let i = 0; i < 4; i++) {
    const deg = (getRot(id) + i * 90) % 360;
    for (let r = 0; r < state.rows; r++) {
      for (let c = 0; c < state.cols; c++) {
        const p = { r, c, deg };
        if (canPlace(id, p) && evaluate({ ...state.placed, [id]: p }).rulesOk) return { id, p };
      }
    }
  }
  return null;
}

function nextStep() {
  const ids = evaluate().rulesOk ? wanted() : Object.keys(state.placed).filter(id => !isLocked(id));
  for (const id of ids) {
    const move = goodFit(id);
    if (move) return move;
  }
  return null;
}

// Uma jogada útil a partir do estado atual: encaixar, mover ou, se preciso, tirar um extra (p: null).
export function suggestMove() {
  const done = () => state.act === 'ki' ? kiSolved() : !blocker();
  if (state.act === 'ki' && done()) return null;
  const direct = nextStep();
  if (direct || done()) return direct;

  const size = id => itemDef(id).weight ?? itemDef(id).cells.length;
  const extras = Object.keys(state.placed).filter(id => !isBase(id) && !isLocked(id)).sort((a, b) => size(a) - size(b));
  const all = state.placed;
  const enough = extras.find(id => {
    const { [id]: _, ...rest } = all;
    state.placed = rest;
    const ok = done() || nextStep();
    state.placed = all;
    return ok;
  });
  const id = enough ?? extras.at(-1);
  return id ? { id, p: null } : null;
}
