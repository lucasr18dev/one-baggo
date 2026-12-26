import { DAYS } from './days.js';
import { state } from './state.js';
import { dailyTrip } from './rules.js';
import { startDay, advance, applyExample, revealTwist } from './flow.js';
import { initInput, rotateSelected, removeSelected, undoMove } from './input.js';
import { showHint } from './hint.js';
import { revealAllSeals, reportText } from './ketsu.js';
import { album, saveAlbum, renderTrips } from './album.js';
import { svgIcon } from './art.js';
import { SFX } from './audio.js';
import { $, el } from './dom.js';

function leaveKetsu(...trip) {
  $('ketsuDialog').close();
  startDay(...trip);
}

function renderMute() {
  $('btnMute').innerHTML = svgIcon(SFX.enabled ? 'volume-2' : 'volume-x');
  $('btnMute').setAttribute('aria-label', SFX.enabled ? 'Desligar som' : 'Ligar som');
}

$('btnMute').onclick = () => { SFX.enabled = !SFX.enabled; renderMute(); SFX.rotate(); };
$('btnUndo').onclick = undoMove;
$('btnRotate').onclick = rotateSelected;
$('btnOut').onclick = () => removeSelected();
$('btnHint').onclick = () => showHint();
$('btnPrimary').onclick = advance;

$('btnTenOk').onclick = () => $('tenDialog').close();
$('tenDialog').onclose = revealTwist;

$('ketsuDialog').oncancel = e => e.preventDefault();
$('ketsuBody').onclick = e => { if (!e.target.closest('button')) revealAllSeals(); };
$('btnReplay').onclick = () => leaveKetsu(state.dayIdx, 'sho', state.tenIdx);
$('btnNextDay').onclick = () => leaveKetsu((state.dayIdx + 1) % DAYS.length);
$('btnCopy').onclick = () => {
  // execCommand em vez de navigator.clipboard: funciona também em http pela rede local.
  const ta = el('offscreen', '', 'textarea');
  ta.value = reportText;
  $('ketsuDialog').append(ta); // fora do dialog aberto nada recebe foco
  ta.select();
  const copied = document.execCommand('copy');
  ta.remove();
  $('btnCopy').textContent = copied ? 'Copiado!' : 'Não deu para copiar';
  setTimeout(() => { $('btnCopy').textContent = 'Copiar relato'; }, 2000);
};

// Apagar o álbum não tem volta: pede um segundo toque.
let clearArmed = null;
function armClear(on) {
  clearTimeout(clearArmed);
  clearArmed = on ? setTimeout(() => armClear(false), 4000) : null;
  $('btnClearAlbum').textContent = on ? 'Toque de novo para apagar tudo' : 'Limpar álbum';
}
$('btnClearAlbum').onclick = () => {
  if (!clearArmed) return armClear(true);
  album.clear();
  saveAlbum();
  renderTrips();
  armClear(false);
};

$('btnTrips').onclick = () => { armClear(false); renderTrips(); $('tripsDialog').showModal(); };
$('btnCloseTrips').innerHTML = svgIcon('x');
$('btnCloseTrips').onclick = () => $('tripsDialog').close();
$('btnExample').onclick = () => { $('tripsDialog').close(); applyExample(); };
$('tripsList').onclick = e => {
  const btn = e.target.closest('[data-day]');
  if (!btn) return;
  $('tripsDialog').close();
  SFX.rotate();
  startDay(Number(btn.dataset.day));
};

$('btnCredits').onclick = () => $('creditsDialog').showModal();
$('btnCloseCredits').innerHTML = svgIcon('x');

$('btnDaily').onclick = () => {
  const { dayIdx, tenIdx } = dailyTrip();
  $('home').remove();
  $('app').hidden = false;
  initInput();
  startDay(dayIdx, 'ki', tenIdx);
};

renderMute();
