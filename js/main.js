import { state } from './state.js';
import { serverNow, brasiliaDay, untilReset, dailyIndex } from './clock.js';
import { dailyDay } from './daily.js';
import { startDay, advance, revealTwist } from './flow.js';
import { initInput, rotateSelected, removeSelected, undoMove } from './input.js';
import { showHint } from './hint.js';
import { revealAllSeals } from './ketsu.js';
import { svgIcon } from './art.js';
import { initLog, logAction, logCount } from './log.js';
import { SFX } from './audio.js';
import { $ } from './dom.js';

function renderMute() {
  $('btnMute').innerHTML = svgIcon(SFX.enabled ? 'volume-2' : 'volume-x');
  $('btnMute').setAttribute('aria-label', SFX.enabled ? 'Desligar som' : 'Ligar som');
}

$('btnMute').onclick = () => { SFX.enabled = !SFX.enabled; renderMute(); SFX.rotate(); };
$('btnUndo').onclick = undoMove;
$('btnRotate').onclick = rotateSelected;
$('btnOut').onclick = () => removeSelected();
$('btnHint').onclick = () => { logCount('dicas'); logAction(); showHint(); };
$('btnPrimary').onclick = advance;

$('btnTenOk').onclick = () => $('tenDialog').close();
$('tenDialog').onclose = revealTwist;

$('ketsuDialog').oncancel = e => e.preventDefault();
$('ketsuBody').onclick = e => { if (!e.target.closest('button')) revealAllSeals(); };
$('btnReplay').onclick = () => { $('ketsuDialog').close(); startDay(state.day, 'sho'); };

$('btnCredits').onclick = () => $('creditsDialog').showModal();
$('btnCloseCredits').innerHTML = svgIcon('x');

let ticking = null;

// Pergunta a hora ao servidor e acerta a data e o cronômetro; devolve null sem conexão.
async function readToday() {
  try {
    const now = await serverNow();
    const start = performance.now(); // conta o tempo que passa sem olhar a hora do aparelho
    const tick = () => {
      const time = new Date(now.getTime() + performance.now() - start);
      $('today').textContent = brasiliaDay(time).split('-').reverse().join('/');
      $('countdown').textContent = untilReset(time);
    };
    tick();
    $('reset').hidden = false;
    clearInterval(ticking);
    ticking = setInterval(tick, 1000);
    return brasiliaDay(now);
  } catch {
    return null;
  }
}
readToday();
// Com o celular bloqueado a contagem pode parar: ao voltar, acerta de novo.
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('home')) readToday(); });

$('btnDaily').onclick = async () => {
  const btn = $('btnDaily');
  btn.disabled = true;
  // De novo no toque: a tela pode estar aberta desde ontem.
  const day = await readToday();
  btn.disabled = false;
  if (!day) { btn.textContent = 'Sem conexão. Tentar de novo'; return; }
  clearInterval(ticking);
  $('home').remove();
  $('app').hidden = false;
  initInput();
  initLog();
  startDay(dailyDay(dailyIndex(day)));
};

renderMute();
