// Arrastar, tocar e teclado. Tudo que se faz arrastando também se faz com toques.
import { state, itemDef, isBase, isLocked, getRot } from './state.js';
import { place, takeOut, rotate, canRotate, undo, nearestFit, fitCovering, rotateCells, evaluate } from './rules.js';
import { pieceSvg } from './art.js';
import { renderAll, renderRule, say, clearFlash } from './render.js';
import { renderBoard } from './board.js';
import { clearHint, waitThenHint } from './hint.js';
import { checkKiAutoAdvance } from './flow.js';
import { logAction, logCount } from './log.js';
import { SFX } from './audio.js';
import { $, el } from './dom.js';

let floatEl = null;
let pressed = null;

const inside = (e, node) => {
  const r = node.getBoundingClientRect();
  return !node.hidden && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
};

function afterMove() {
  if (evaluate().rulesOk) SFX.snap(); else SFX.buzz();
  renderAll();
  checkKiAutoAdvance();
}

function put(id, p) {
  if (p && place(id, p)) return afterMove();
  SFX.buzz();
  renderAll();
  say('Não cabe aí');
}

export function removeSelected(id = state.selectedId) {
  if (!state.placed[id]) return;
  if (!takeOut(id)) {
    SFX.buzz();
    renderAll();
    return say('Item obrigatório — precisa ficar na mochila.');
  }
  state.selectedId = null;
  SFX.rotate();
  renderAll();
  if (state.act === 'ten' && isBase(id)) say(`${itemDef(id).name} é obrigatório: precisa voltar`);
  checkKiAutoAdvance();
}

export function rotateSelected() {
  const id = state.selectedId;
  if (!id || !canRotate(id)) return;
  if (!rotate(id)) {
    SFX.buzz();
    say('Sem espaço para girar aqui');
    return;
  }
  SFX.rotate();
  renderAll();
  checkKiAutoAdvance();
}

export function undoMove() {
  if (!undo()) return;
  logCount('desfazer');
  SFX.rotate();
  clearFlash();
  renderAll();
}

function select(id) {
  SFX.rotate();
  state.selectedId = id;
  clearFlash();
  renderAll();
}

function startFloat(d) {
  const board = $('gridBoard').getBoundingClientRect();
  const shape = rotateCells(itemDef(d.id).cells, getRot(d.id));
  d.active = true;
  d.cell = board.width / state.cols;
  d.h = Math.max(...shape.map(s => s[0])) + 1;
  d.w = Math.max(...shape.map(s => s[1])) + 1;
  const p = state.placed[d.id];
  // A peça sobe em relação ao dedo para não ficar escondida embaixo dele.
  if (p) {
    d.ox = d.startX - (board.left + p.c * d.cell);
    d.oy = d.startY - (board.top + p.r * d.cell);
    d.lift = d.touch ? 34 : 0;
  } else {
    d.ox = d.w * d.cell / 2;
    d.oy = d.h * d.cell / (d.touch ? 1 : 2);
    d.lift = d.touch ? 26 : 0;
  }
  state.selectedId = d.id;
  floatEl = el('drag-float', pieceSvg(d.id, getRot(d.id)));
  floatEl.style.width = d.w * d.cell + 'px';
  document.body.append(floatEl);
  clearFlash();
  renderAll();
}

function moveFloat(d, e) {
  const lift = d.lift * Math.min(1, Math.hypot(e.clientX - d.startX, e.clientY - d.startY) / 60);
  const x = e.clientX - d.ox, y = e.clientY - d.oy - lift;
  floatEl.style.transform = `translate(${x}px, ${y}px)`;

  const board = $('gridBoard').getBoundingClientRect();
  const r = (y - board.top) / d.cell, c = (x - board.left) / d.cell;
  const midR = r + d.h / 2, midC = c + d.w / 2;
  let cell = null;
  if (midR > -0.3 && midR < state.rows + 0.3 && midC > -0.3 && midC < state.cols + 0.3) {
    const near = (v, size) => Math.max(0, Math.min(size - 1, Math.round(v)));
    const fit = nearestFit(d.id, r, c);
    cell = fit ? { r: fit.r, c: fit.c } : { r: near(r, state.rows), c: near(c, state.cols) };
  }
  d.overTray = !cell && inside(e, $('tray'));
  $('tray').classList.toggle('over', d.overTray && d.source === 'board');
  if (cell?.r === state.hoverCell?.r && cell?.c === state.hoverCell?.c) return;
  state.hoverCell = cell;
  renderRule();
  renderBoard();
}

function endDrag() {
  const d = state.dragging;
  const cell = state.hoverCell;
  state.dragging = null;
  state.hoverCell = null;
  floatEl?.remove();
  floatEl = null;
  pressed?.classList.remove('pressed');
  pressed = null;
  $('tray').classList.remove('over');
  return { d, cell };
}

export function initInput() {
  document.addEventListener('contextmenu', e => {
    const id = e.target.closest('[data-id]')?.dataset.id;
    if (id) e.preventDefault();
    if (!id || e.pointerType === 'touch' || state.dragging) return;
    state.selectedId = id;
    rotateSelected();
  });

  document.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button || state.dragging || document.querySelector('dialog[open]')) return;
    if (!e.target.closest('#btnHint')) clearHint();
    const hit = e.target.closest('[data-id]');
    if (!hit) return;
    const { id, source } = hit.dataset;
    if (isLocked(id)) return say(`${itemDef(id).name} fica onde está`);
    logAction();
    pressed = hit;
    hit.classList.add('pressed');
    state.dragging = { id, source, startX: e.clientX, startY: e.clientY, touch: e.pointerType !== 'mouse', active: false };
    // O elemento tocado é redesenhado durante o arrasto; a captura fica num que não some.
    $('app').setPointerCapture(e.pointerId);
  });

  window.addEventListener('pointermove', e => {
    const d = state.dragging;
    if (!d || !e.isPrimary) return;
    if (!d.active) {
      const dx = e.clientX - d.startX, dy = e.clientY - d.startY;
      if (Math.hypot(dx, dy) < 8) return;
      // O primeiro movimento decide e trava: de lado rola a fileira até soltar o dedo, para cima pega a peça.
      const tray = $('tray');
      if (d.touch && d.source === 'tray' && tray.scrollWidth > tray.clientWidth && Math.abs(dx) > Math.abs(dy)) return void endDrag();
      startFloat(d);
    }
    moveFloat(d, e);
  });

  window.addEventListener('pointerup', e => {
    if (!e.isPrimary) return;
    waitThenHint();
    if (!state.dragging) return;
    const { d, cell } = endDrag();
    if (!d.active) {
      if (state.selectedId === d.id) rotateSelected(); else select(d.id);
    } else if (cell) put(d.id, { ...cell, deg: getRot(d.id) });
    else if (d.overTray && d.source === 'board') removeSelected(d.id);
    else renderAll();
  });

  // Ligação, gesto do sistema: a peça volta para onde estava.
  window.addEventListener('pointercancel', () => {
    // Sem peça no ar, foi só a fileira rolando: redesenhar interromperia a rolagem.
    if (state.dragging && endDrag().d.active) renderAll();
  });

  $('gridBoard').addEventListener('click', e => {
    const id = state.selectedId;
    if (!id || isLocked(id) || e.target.closest('.piece')) return;
    const rect = $('gridBoard').getBoundingClientRect();
    const s = rect.width / state.cols;
    put(id, fitCovering(id, { r: Math.floor((e.clientY - rect.top) / s), c: Math.floor((e.clientX - rect.left) / s) }));
  });

  $('tray').addEventListener('click', e => {
    const slot = e.target.closest('.slot');
    // Item já na mala: mostra onde ele está. Clique de teclado (detail 0) também seleciona.
    if (slot?.dataset.ref) select(slot.dataset.ref);
    else if (slot && e.detail === 0) select(slot.dataset.id);
  });

  window.addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]')) return;
    if (e.key.toLowerCase() === 'r' && !e.ctrlKey && !e.metaKey) rotateSelected();
    else if (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); undoMove(); }
    else if (e.key === 'Delete') removeSelected();
  });
}
