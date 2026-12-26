// Ki -> Sho -> Ten -> Ketsu
import { DAYS } from './days.js';
import { state, day, ten } from './state.js';
import { setupAct, setupTen, closeTen, pickTen, setPlaced, kiSolved, blocker, remember } from './rules.js';
import { renderAll, renderHeader, say, clearFlash } from './render.js';
import { clearHint, waitThenHint } from './hint.js';
import { clearRevealTimers, openKetsu } from './ketsu.js';
import { sceneSvg } from './scenes.js';
import { SFX } from './audio.js';
import { $, replay } from './dom.js';

let kiTimer = null;

export function startDay(idx, act = 'ki', tenIdx = pickTen(DAYS[idx].tens)) {
  clearRevealTimers();
  clearHint(); // antes de trocar o dia: ele redesenha com as peças do dia atual
  Object.assign(state, { dayIdx: idx, tenIdx, rots: {}, broughtIds: [] });
  loadAct(act);
}

export function loadAct(act) {
  clearTimeout(kiTimer);
  kiTimer = null;
  clearHint();
  clearFlash();
  $('case').classList.remove('solved');
  setupAct(act);
  renderAll();
  waitThenHint();
}

export function checkKiAutoAdvance() {
  if (state.act !== 'ki' || kiTimer || !kiSolved()) return;
  clearHint();
  SFX.kiChord();
  $('case').classList.add('solved');
  say('Regra entendida! Abrindo a mala completa...');
  kiTimer = setTimeout(() => loadAct('sho'), 1000);
}

export function advance() {
  if (state.act === 'ki') return loadAct('sho');
  const b = blocker();
  if (b) {
    // Em vez de um botão morto, aponta o que está faltando.
    SFX.buzz();
    replay($('btnPrimary'), 'nudge');
    replay(b.kind === 'rule' ? $('rule') : $('tray'), 'nudge');
    return;
  }
  clearHint();
  clearFlash();
  if (state.act === 'sho') enterTen(); else enterKetsu();
}

function enterTen() {
  SFX.stamp();
  setupTen();
  $('tenScene').innerHTML = sceneSvg(day().id, ten().id);
  $('tenTitle').textContent = ten().name;
  $('tenText').innerHTML = `${ten().story}<br><br><b>${ten().effect}</b>`;
  renderAll();
  $('tenDialog').showModal();
}

// O que mudou só pisca depois que o aviso sai da frente.
export function revealTwist() {
  replay($('app'), 'fresh');
  setTimeout(() => $('app').classList.remove('fresh'), 2700);
  const moved = state.pending.length - (ten().spawn?.length ?? 0);
  say(moved ? `${moved} ${moved === 1 ? 'item deslocado' : 'itens deslocados'} pela área bloqueada!` : ten().short);
}

function enterKetsu() {
  closeTen();
  state.act = 'ketsu';
  state.selectedId = null;
  renderHeader();
  openKetsu();
}

export function applyExample() {
  const act = state.act === 'ten' ? ten() : day()[state.act];
  if (!act) return;
  clearHint();
  remember();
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
