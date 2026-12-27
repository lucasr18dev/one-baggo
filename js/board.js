import { state, day, itemDef, itemTags, isLocked, isBase, getRot, heldId } from './state.js';
import { cellsOf, canPlace, evaluate, simPlaced, isDead, isBuilt, isLive } from './rules.js';
import { svgIcon, pieceSvg, tagOf } from './art.js';
import { $, el } from './dom.js';

// Posição e tamanho em células; --cell é calculado no CSS pelo espaço livre.
function box(className, r, c, h = 1, w = 1, html = '') {
  const node = el(className, html);
  const u = n => `calc(${n} * var(--cell))`;
  Object.assign(node.style, { left: u(c), top: u(r), width: u(w), height: u(h) });
  return node;
}

function badge(id, ev) {
  const tag = tagOf(id);
  if (!tag) return '';
  if (id in ev.braceCounts) {
    const n = ev.braceCounts[id];
    return n >= 2 ? `<span class="badge ok">${svgIcon('check')}</span>` : `<span class="badge bad">${n}/2</span>`;
  }
  if (ev.accessFail.has(id)) return `<span class="badge bad">${svgIcon('hand-grab')}!</span>`;
  return `<span class="badge">${svgIcon(tag.icon)}</span>`;
}

function pieceNode(id, p, ev) {
  const cells = cellsOf(id, p);
  const h = Math.max(...cells.map(s => s[0])) - p.r + 1;
  const w = Math.max(...cells.map(s => s[1])) - p.c + 1;
  const shocked = ev.sparks.some(s => cells.some(([r, c]) => (r === s.r1 && c === s.c1) || (r === s.r2 && c === s.c2)));
  const wrong = shocked || ev.braceCounts[id] < 2 || ev.accessFail.has(id);
  const node = box('piece'
    + (state.selectedId === id ? ' selected' : '')
    + (isLocked(id) ? ' locked' : '')
    + (wrong ? ' wrong' : '')
    + (state.retagged === id ? ' retagged' : ''),
    p.r, p.c, h, w, pieceSvg(id, p.deg, { weight: day().rule === 'weight' }));
  node.dataset.id = id;
  node.dataset.source = 'board';

  // Selos na ponta de cima e na de baixo, seja qual for o giro.
  const ends = cells.toSorted((a, b) => a[0] - b[0] || a[1] - b[1]);
  const [fr, fc] = ends[0];
  const [lr, lc] = ends.at(-1);
  node.append(box('corner', fr - p.r, fc - p.c, 1, 1, badge(id, ev)));
  if (isBase(id)) node.append(box('corner end', lr - p.r, lc - p.c, 1, 1, `<span class="pin">${svgIcon('tag')}</span>`));
  else if (itemDef(id).value) node.append(box('corner end', lr - p.r, lc - p.c, 1, 1, `<span class="pin">${itemDef(id).value}</span>`));
  return node;
}

function ghostNodes(cls, id, p) {
  return cellsOf(id, p)
    .filter(([r, c]) => r < state.rows && c < state.cols)
    .map(([r, c]) => box('ghost ' + cls, r, c));
}

function targetNodes(ev) {
  if (state.hint?.p) return ghostNodes('hint', state.hint.id, state.hint.p);
  const id = heldId();
  if (!id || !state.hoverCell || isLocked(id)) return [];
  const p = { ...state.hoverCell, deg: getRot(id) };
  return ghostNodes(!canPlace(id, p) ? 'invalid' : ev.rulesOk ? 'valid' : 'risky', id, p);
}

const sparkNode = ({ r1, c1, r2, c2 }) => {
  const node = box('spark' + (r1 !== r2 ? ' flat' : ''), r1, c1);
  node.innerHTML = svgIcon('zap');
  return node;
};
const pinNode = ({ r, c, dir }) => box(`brace ${dir}`, r, c);

// Contorno da silhueta: o mesmo traço por fora e em volta do buraco, porque buraco também é borda.
function edgeNodes() {
  const nodes = [];
  for (let r = 0; r < state.rows; r++) {
    for (let c = 0; c < state.cols; c++) {
      if (!isLive(r, c)) continue;
      for (const [nr, nc, dir] of [[r - 1, c, 'top'], [r + 1, c, 'bottom'], [r, c - 1, 'left'], [r, c + 1, 'right']]) {
        if (!isLive(nr, nc)) nodes.push(box(`edge ${dir}`, r, c));
      }
    }
  }
  return nodes;
}

function layer(cls, nodes) {
  const node = el('layer ' + cls);
  node.append(...nodes);
  return node;
}

export function renderBoard() {
  const ev = evaluate(simPlaced());
  const board = $('gridBoard');
  $('case').style.setProperty('--rows', state.rows);
  $('case').style.setProperty('--cols', state.cols);
  $('case').classList.toggle('zipper', day().rule === 'access');
  $('case').classList.toggle('alarm', !ev.rulesOk);

  const cells = [];
  for (let r = 0; r < state.rows; r++) {
    for (let c = 0; c < state.cols; c++) cells.push(box('cell' + (isDead(r, c) ? ' dead' : '') + (isBuilt(r, c) ? ' built' : ''), r, c));
  }
  const pieces = Object.entries(state.placed)
    .filter(([id]) => !(state.dragging?.active && state.dragging.id === id))
    .map(([id, p]) => pieceNode(id, p, ev));

  board.replaceChildren(layer('cells', [...cells, ...(state.act !== 'ki' ? edgeNodes() : [])]), layer('pieces', pieces),
    layer('fx', [...targetNodes(ev), ...ev.sparks.map(sparkNode), ...ev.bracePins.map(pinNode)]));
}
