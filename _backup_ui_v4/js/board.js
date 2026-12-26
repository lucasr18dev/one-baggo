import { state, day, itemDef, itemTags, isLocked, getRot, heldId } from './state.js';
import { rotateCells, cellsOf, canPlace, evaluate, simPlaced, isDead } from './rules.js';
import { svgIcon, fmtKg, pieceColor } from './art.js';
import { $, el } from './dom.js';

const CELL = 'var(--cell-size)';
const at = (n, offset = '') => `calc(${n} * calc(${CELL} + var(--gap))${offset})`;
const span = n => `calc(${n} * ${CELL} + ${n - 1} * var(--gap))`;

function box(className, left, top, width = CELL, height = CELL, html = '') {
  const node = el(className, html);
  Object.assign(node.style, { left, top, width, height });
  return node;
}

function pieceNode(id, p, ev) {
  const { rule } = day();
  const it = itemDef(id);
  const shape = rotateCells(it.cells, p.deg);
  const maxR = Math.max(...shape.map(s => s[0])) + 1;
  const maxC = Math.max(...shape.map(s => s[1])) + 1;
  const fragile = rule === 'brace' && itemTags(id).includes('fragile');

  const node = box('piece'
    + (state.selectedId === id ? ' selected' : '')
    + (isLocked(id) ? ' locked' : '')
    + (fragile ? ' fragile' : ''), at(p.c), at(p.r), span(maxC), span(maxR));
  node.dataset.id = id;
  node.dataset.source = 'board';

  for (const [r, c] of shape) {
    const block = box('p-block', at(c), at(r));
    block.style.background = pieceColor(id);
    node.append(block);
  }

  const [ar, ac] = shape[0];
  const sub = rule === 'weight' && it.weight ? `<div class="p-sub">${fmtKg(it.weight)}</div>` : '';
  node.append(box('p-info', at(ac), at(ar), `calc(${Math.min(2, maxC - ac)} * ${CELL})`, CELL,
    `${svgIcon(it.icon)}<div class="p-name">${it.name}</div>${sub}`));

  if (it.base) node.append(el('p-rivet'));

  if (fragile) {
    const n = ev.braceCounts[id] ?? 0;
    node.append(el('p-badge ' + (n >= 2 ? 'ok' : n === 1 ? 'warn' : 'err'), n >= 2 ? '✓' : `${n}/2`));
  } else if (ev.accessFail.has(id)) {
    node.append(el('p-badge miss', 'borda'));
  }
  return node;
}

function ghostNodes() {
  const id = heldId();
  if (!id || !state.hoverCell || isLocked(id)) return [];
  const p = { ...state.hoverCell, deg: getRot(id) };
  const cls = 'ghost-block ' + (canPlace(id, p) ? 'valid' : 'invalid');
  return cellsOf(id, p)
    .filter(([r, c]) => r < state.rows && c < state.cols)
    .map(([r, c]) => box(cls, at(c), at(r)));
}

function sparkNode({ r1, c1, r2, c2 }) {
  const long = `calc(${CELL} - 8px)`;
  return r1 !== r2
    ? box('spark-bar', at(c1, ' + 4px'), at(r2, ' - 5px'), long, '6px')
    : box('spark-bar', at(c2, ' - 5px'), at(r1, ' + 4px'), '6px', long);
}

function pinNode({ r, c, dir }) {
  const long = `calc(${CELL} - 24px)`;
  if (dir === 'top') return box('brace-pin', at(c, ' + 12px'), at(r, ' - 2px'), long, '4px');
  if (dir === 'bottom') return box('brace-pin', at(c, ' + 12px'), at(r + 1, ' - 6px'), long, '4px');
  if (dir === 'left') return box('brace-pin', at(c, ' - 2px'), at(r, ' + 12px'), '4px', long);
  return box('brace-pin', at(c + 1, ' - 6px'), at(r, ' + 12px'), '4px', long);
}

function layer(nodes) {
  const node = el('layer');
  node.append(...nodes);
  return node;
}

export function renderBoard() {
  const ev = evaluate(simPlaced());
  const board = $('gridBoard');

  $('boardFrame').classList.toggle('access-glow', day().rule === 'access');
  $('boardFrame').classList.toggle('spark-pulse', ev.sparks.length > 0);
  board.style.gridTemplateColumns = `repeat(${state.cols}, ${CELL})`;
  board.style.gridTemplateRows = `repeat(${state.rows}, ${CELL})`;

  const cells = [];
  for (let r = 0; r < state.rows; r++) {
    for (let c = 0; c < state.cols; c++) {
      cells.push(isDead(r, c) ? el('grid-cell dead', '×') : el('grid-cell'));
    }
  }
  const pieces = Object.entries(state.placed)
    .filter(([id]) => !(state.dragging?.active && state.dragging.id === id))
    .map(([id, p]) => pieceNode(id, p, ev));

  board.replaceChildren(...cells, layer(ghostNodes()), layer(pieces),
    layer([...ev.sparks.map(sparkNode), ...ev.bracePins.map(pinNode)]));
}
