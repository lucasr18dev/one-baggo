import { DAYS } from './days.js';
import { state } from './state.js';
import { startDay, loadAct, advance, applyExample } from './flow.js';
import { initInput, rotateSelected } from './input.js';
import { clearRevealTimers, revealAllSeals, reportText } from './ketsu.js';
import { album, saveAlbum, openAlbum } from './album.js';
import { SFX } from './audio.js';
import { $, el, showToast } from './dom.js';

function leaveKetsu(idx, act) {
  $('ketsuOverlay').classList.remove('show');
  startDay(idx, act);
}

$('daySelector').onclick = e => {
  const btn = e.target.closest('[data-day]');
  if (btn) { SFX.rotate(); startDay(Number(btn.dataset.day)); }
};
$('gridHead').onclick = e => {
  if (e.target.closest('.skip-btn')) { SFX.rotate(); loadAct('sho'); }
};
$('btnRotate').onclick = rotateSelected;
$('btnExample').onclick = applyExample;
$('btnPrimary').onclick = advance;
$('btnTenOk').onclick = () => $('tenOverlay').classList.remove('show');
$('ketsuModalBody').onclick = e => { if (!e.target.closest('button')) revealAllSeals(); };
$('btnReplay').onclick = () => leaveKetsu(state.dayIdx, 'sho');
$('btnNextDay').onclick = () => leaveKetsu((state.dayIdx + 1) % DAYS.length, 'ki');
$('btnCopy').onclick = () => {
  // execCommand em vez de navigator.clipboard: funciona também em http pela rede local.
  const ta = el('', '', 'textarea');
  ta.value = reportText;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.append(ta);
  ta.select();
  const copied = document.execCommand('copy');
  ta.remove();
  showToast(copied ? 'Relato copiado!' : 'Não foi possível copiar.');
};
$('btnAlbum').onclick = openAlbum;
$('btnCloseAlbum').onclick = () => $('albumOverlay').classList.remove('show');
$('btnClearAlbum').onclick = () => {
  album.clear();
  saveAlbum();
  openAlbum();
  showToast('Álbum limpo.');
};
$('btnMute').onclick = () => {
  SFX.enabled = !SFX.enabled;
  $('btnMute').textContent = SFX.enabled ? 'Som' : 'Mudo';
  $('btnMute').classList.toggle('on', SFX.enabled);
};

initInput();
startDay(0);
