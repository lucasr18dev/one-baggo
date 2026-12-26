// Ki -> Sho -> Ten -> Ketsu
import { state, day } from './state.js';
import { setupAct, setupTen, setPlaced, kiSolved } from './rules.js';
import { renderAll, renderHeader } from './render.js';
import { clearRevealTimers, openKetsu } from './ketsu.js';
import { SFX } from './audio.js';
import { $ } from './dom.js';

let kiTimer = null;

export function startDay(idx, act = 'ki') {
  clearRevealTimers();
  Object.assign(state, { dayIdx: idx, rots: {}, broughtIds: [] });
  loadAct(act);
}

export function loadAct(act) {
  clearTimeout(kiTimer);
  kiTimer = null;
  $('boardFrame').classList.remove('ki-pass');
  setupAct(act);
  renderAll();
}

export function checkKiAutoAdvance() {
  if (state.act !== 'ki' || kiTimer || !kiSolved()) return;
  SFX.kiChord();
  $('boardFrame').classList.add('ki-pass');
  kiTimer = setTimeout(() => loadAct('sho'), 700);
}

export function advance() {
  if (state.act === 'sho') enterTen();
  else if (state.act === 'ten') enterKetsu();
}

function enterTen() {
  SFX.stamp();
  setupTen();
  $('tenTitle').textContent = day().title;
  $('tenText').textContent = day().ten.text;
  $('tenOverlay').classList.add('show');
  renderAll();
}

function enterKetsu() {
  state.act = 'ketsu';
  state.selectedId = null;
  renderHeader();
  openKetsu();
}

export function applyExample() {
  const act = day()[state.act];
  if (!act) return;
  setPlaced(act.example);
  const missing = ids => ids.filter(id => !state.placed[id]);
  if (state.act === 'ten') {
    state.pending = [];
    state.sacrificed = missing(state.broughtIds);
  } else {
    state.tray = missing(act.tray);
  }
  SFX.snap();
  renderAll();
  checkKiAutoAdvance();
}
