// Mostra a jogada em vez de explicá-la: a mão vai da peça ao destino.
import { state, itemDef, getRot } from './state.js';
import { cellsOf, suggestMove } from './rules.js';
import { svgIcon } from './art.js';
import { renderBoard } from './board.js';
import { renderAll, say } from './render.js';
import { reveal } from './panel.js';
import { $, el } from './dom.js';

let hand = null;
let idleTimer = null;

export function clearHint() {
  clearTimeout(idleTimer);
  hand?.remove();
  hand = null;
  if (!state.hint) return;
  state.hint = null;
  renderBoard();
}

function center(node) {
  const r = node.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
}

export function showHint({ quiet = false } = {}) {
  clearHint();
  const move = suggestMove();
  if (!move) {
    if (!quiet) say('Está tudo certo. Pode seguir!');
    return;
  }
  if (state.act !== 'ki') state.hinted = true;
  const { id, p } = move;
  state.selectedId = id;
  state.hint = move;
  renderAll();
  if (!quiet) {
    const turned = p && p.deg !== getRot(id);
    say(!p ? `Tente viajar sem: ${itemDef(id).name}` : turned ? `Gire e encaixe aqui: ${itemDef(id).name}` : `Tente aqui: ${itemDef(id).name}`);
  }

  reveal(id);
  const from = center(document.querySelector(`[data-id="${id}"]`));
  let to;
  if (p) {
    const board = $('gridBoard').getBoundingClientRect();
    const s = board.width / state.cols;
    const cells = cellsOf(id, p);
    const avg = i => cells.reduce((sum, cell) => sum + cell[i] + 0.5, 0) / cells.length;
    to = [board.left + avg(1) * s, board.top + avg(0) * s];
  } else to = center($('tray'));

  hand = el('hand', svgIcon('pointer', ''));
  document.body.append(hand);
  const pos = ([x, y], k) => `translate(${x}px, ${y}px) scale(${k})`;
  hand.animate([
    { transform: pos(from, 1.15), opacity: 0 },
    { transform: pos(from, 1.15), opacity: 1, offset: 0.15 },
    { transform: pos(from, 0.95), opacity: 1, offset: 0.28 },
    { transform: pos(to, 0.95), opacity: 1, offset: 0.75 },
    { transform: pos(to, 1.15), opacity: 1, offset: 0.88 },
    { transform: pos(to, 1.15), opacity: 0 }
  ], { duration: 1900, iterations: 2, easing: 'ease-in-out', fill: 'both' })
    .finished.then(() => { if (state.act === 'ki') waitThenHint(); }, () => {});
}

// No aquecimento, quem fica parado recebe a demonstração sem pedir.
export function waitThenHint() {
  clearTimeout(idleTimer);
  if (state.act !== 'ki') return;
  idleTimer = setTimeout(() => {
    if (!state.dragging && !document.querySelector('dialog[open]')) showHint({ quiet: true });
    else waitThenHint();
  }, 2600);
}
