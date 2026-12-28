// Ki -> Sho -> Ten -> Ketsu
import { state, ten } from './state.js';
import { setupAct, setupTen, closeTen, kiSolved, blocker } from './rules.js';
import { renderAll, renderHeader, say, clearFlash } from './render.js';
import { reveal } from './panel.js';
import { clearHint, waitThenHint } from './hint.js';
import { clearRevealTimers, openKetsu } from './ketsu.js';
import { logStart, logPhase, logCount } from './log.js';
import { SFX } from './audio.js';
import { $, replay } from './dom.js';

let kiTimer = null;

export function startDay(day, act = 'ki') {
  clearRevealTimers();
  clearHint(); // antes de trocar o dia: ele redesenha com as peças do dia atual
  Object.assign(state, { day, rots: {}, broughtIds: [], hinted: false });
  logStart();
  loadAct(act);
}

export function loadAct(act) {
  clearTimeout(kiTimer);
  kiTimer = null;
  clearHint();
  clearFlash();
  $('case').classList.remove('solved');
  setupAct(act);
  logPhase(act);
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
    logCount('bloqueios');
    // Em vez de um botão morto, aponta o que está faltando.
    SFX.buzz();
    replay($('btnPrimary'), 'nudge');
    if (b.kind === 'missing') reveal(b.id);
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
  logPhase('aviso');
  $('tenTitle').textContent = ten().name;
  $('tenText').innerHTML = `${ten().story}<br><br><b>${ten().effect}</b>`;
  renderAll();
  $('tenDialog').showModal();
}

// O que mudou só pisca depois que o aviso sai da frente.
export function revealTwist() {
  logPhase('ten');
  replay($('app'), 'fresh');
  setTimeout(() => $('app').classList.remove('fresh'), 2700);
  const moved = state.pending.length - (ten().spawn?.length ?? 0);
  say(moved ? `${moved} ${moved === 1 ? 'item deslocado' : 'itens deslocados'} pela área bloqueada!` : ten().effect);
}

function enterKetsu() {
  closeTen();
  state.act = 'ketsu';
  state.selectedId = null;
  renderHeader();
  openKetsu();
  logPhase('fim');
}
