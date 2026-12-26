// Arrastar, clicar e teclado. Peças e cartões são achados por data-id / data-source.
import { state, itemDef, isLocked, getRot, stripLists } from './state.js';
import { canPlace, evaluate } from './rules.js';
import { miniSvg } from './art.js';
import { renderAll, renderActions, renderWeightBar } from './render.js';
import { renderBoard } from './board.js';
import { renderPanel } from './panel.js';
import { checkKiAutoAdvance } from './flow.js';
import { SFX } from './audio.js';
import { $, el, showToast } from './dom.js';

let floatEl = null;

function cellFromPoint(x, y) {
  const rect = $('gridBoard').getBoundingClientRect();
  if (x < rect.left - 16 || x > rect.right + 16 || y < rect.top - 16 || y > rect.bottom + 16) return null;
  return {
    r: Math.max(0, Math.min(state.rows - 1, Math.floor(((y - rect.top) / rect.height) * state.rows))),
    c: Math.max(0, Math.min(state.cols - 1, Math.floor(((x - rect.left) / rect.width) * state.cols)))
  };
}

function overSacrifice(e) {
  const rect = $('sacrificeZone')?.getBoundingClientRect();
  return !!rect && e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
}

function tryPlace(id, cell) {
  const p = { ...cell, deg: getRot(id) };
  if (!canPlace(id, p)) { SFX.buzz(); return false; }
  stripLists(id);
  state.placed[id] = p;
  if (evaluate().rulesOk) SFX.snap(); else SFX.buzz();
  return true;
}

function dropOnSacrifice(id) {
  if (itemDef(id).base) {
    SFX.buzz();
    showToast('Item obrigatório — não pode deixar para trás.');
    return;
  }
  delete state.placed[id];
  stripLists(id);
  state.sacrificed.push(id);
  SFX.snap();
}

function dropOutside(id) {
  delete state.placed[id];
  if (state.act !== 'ten') state.tray.push(id);
  else if (itemDef(id).base) state.pending.push(id);
  else state.sacrificed.push(id);
  SFX.rotate();
}

export function rotateSelected() {
  const id = state.selectedId;
  if (!id || isLocked(id)) return;
  const deg = (getRot(id) + 90) % 360;
  const p = state.placed[id];
  if (p && !canPlace(id, { ...p, deg })) {
    SFX.buzz();
    showToast('Sem espaço para girar aqui.');
  } else {
    if (p) p.deg = deg;
    state.rots[id] = deg;
    SFX.rotate();
  }
  renderAll();
  checkKiAutoAdvance();
}

function selectAndRotate(e, selector) {
  const id = e.target.closest(selector)?.dataset.id;
  if (!id || isLocked(id)) return;
  e.preventDefault();
  state.selectedId = id;
  rotateSelected();
}

export function initInput() {
  document.addEventListener('dblclick', e => selectAndRotate(e, '[data-id]'));
  document.addEventListener('contextmenu', e => selectAndRotate(e, '[data-source="board"]'));

  document.addEventListener('pointerdown', e => {
    const hit = e.target.closest('[data-id]');
    if (!hit || e.button === 2 || isLocked(hit.dataset.id)) return;
    e.preventDefault();
    const { id, source } = hit.dataset;
    state.selectedId = id;
    state.dragging = { id, source, startX: e.clientX, startY: e.clientY, active: false };
    SFX.rotate();
    renderActions();
    renderBoard();
    renderPanel();
  });

  window.addEventListener('pointermove', e => {
    const d = state.dragging;
    if (d) {
      if (!d.active && Math.hypot(e.clientX - d.startX, e.clientY - d.startY) > 6) {
        d.active = true;
        floatEl = el('drag-float', miniSvg(d.id, getRot(d.id)));
        document.body.append(floatEl);
      }
      if (!d.active) return;
      floatEl.style.left = e.clientX + 'px';
      floatEl.style.top = e.clientY + 'px';
      state.hoverCell = cellFromPoint(e.clientX, e.clientY);
      $('sacrificeZone')?.classList.toggle('drag-over', overSacrifice(e));
    } else {
      if (!state.selectedId) return;
      const cell = cellFromPoint(e.clientX, e.clientY);
      if (cell?.r === state.hoverCell?.r && cell?.c === state.hoverCell?.c) return;
      state.hoverCell = cell;
    }
    renderWeightBar();
    renderBoard();
  });

  window.addEventListener('pointerup', e => {
    const d = state.dragging;
    state.dragging = null;
    floatEl?.remove();
    floatEl = null;
    if (!d?.active) return;

    const cell = cellFromPoint(e.clientX, e.clientY);
    if (overSacrifice(e)) dropOnSacrifice(d.id);
    else if (cell) tryPlace(d.id, cell);
    else if (d.source === 'board') dropOutside(d.id);

    state.hoverCell = null;
    renderAll();
    checkKiAutoAdvance();
  });

  $('gridBoard').addEventListener('click', e => {
    if (!state.selectedId || e.target.closest('.piece')) return;
    const cell = cellFromPoint(e.clientX, e.clientY);
    if (!cell || !tryPlace(state.selectedId, cell)) return;
    renderAll();
    checkKiAutoAdvance();
  });

  window.addEventListener('keydown', e => {
    if (!state.selectedId || !['r', 'R', ' '].includes(e.key)) return;
    e.preventDefault();
    rotateSelected();
  });
}
