import { state } from './state.js';
import { BRASILIA, TOKYO, serverNow, gameDay, untilReset, dailyIndex } from './clock.js';
import { dailyDay } from './daily.js';
import { startDay, advance, revealTwist } from './flow.js';
import { initInput, rotateSelected, removeSelected, undoMove } from './input.js';
import { showHint } from './hint.js';
import { renderPager } from './panel.js';
import { revealAllSeals } from './ketsu.js';
import { svgIcon } from './art.js';
import { flagImg } from './flags.js';
import { initLog, logAction, logCount } from './log.js';
import { SFX } from './audio.js';
import { $, replay } from './dom.js';

function renderMute() {
  $('btnMute').innerHTML = svgIcon(SFX.enabled ? 'volume-2' : 'volume-x');
  $('btnMute').setAttribute('aria-label', SFX.enabled ? 'Desligar som' : 'Ligar som');
}

$('btnMute').onclick = () => { SFX.enabled = !SFX.enabled; renderMute(); SFX.rotate(); };
$('btnUndo').onclick = undoMove;
$('btnRotate').onclick = rotateSelected;
$('btnOut').onclick = () => removeSelected();
$('btnHint').onclick = () => { logCount('dicas'); logAction(); showHint(); };

for (const [btn, dir] of [['btnPrev', -1], ['btnNext', 1]]) {
  $(btn).innerHTML = svgIcon('play');
  $(btn).onclick = () => $('tray').scrollBy({ left: dir * $('tray').clientWidth, behavior: 'smooth' });
}
$('tray').onscroll = renderPager;

// Fechar a mala não tem volta: só confirma segurando. O tempo é o mesmo do .holding no CSS.
const cta = $('btnPrimary');
let holdTimer = null;
let held = false;
const letGo = () => { clearTimeout(holdTimer); cta.classList.remove('holding'); };
cta.onpointerdown = e => {
  held = false;
  if (e.button || !cta.matches('.hold')) return;
  cta.classList.add('holding');
  holdTimer = setTimeout(() => { letGo(); held = true; advance(); }, 800);
};
cta.onpointerup = cta.onpointerleave = cta.onpointercancel = letGo;
cta.onclick = e => {
  // detail 0 é teclado ou leitor de tela, que não têm como segurar.
  if (!e.detail) return advance();
  if (held) return; // o clique que sobra quando o dedo solta
  if (cta.matches('.hold')) replay(cta, 'nudge'); else advance();
};

$('btnTenOk').onclick = () => $('tenDialog').close();
$('tenDialog').onclose = revealTwist;

$('ketsuDialog').oncancel = e => e.preventDefault();
$('ketsuBody').onclick = e => { if (!e.target.closest('button')) revealAllSeals(); };
$('btnReplay').onclick = () => { $('ketsuDialog').close(); startDay(state.day, 'sho'); };

$('btnCredits').onclick = () => $('creditsDialog').showModal();
$('btnCloseCredits').innerHTML = svgIcon('x');

let ticking = null;
let zone = BRASILIA; // fica só na memória: recarregar a página volta para Brasília

// Pergunta a hora ao servidor e acerta a data e o cronômetro; devolve null sem conexão.
async function readToday() {
  try {
    const now = await serverNow();
    const start = performance.now(); // conta o tempo que passa sem olhar a hora do aparelho
    const tick = () => {
      const time = new Date(now.getTime() + performance.now() - start);
      $('today').textContent = gameDay(time, zone).split('-').reverse().join('/');
      $('countdown').textContent = untilReset(time, zone);
    };
    tick();
    $('reset').hidden = false;
    clearInterval(ticking);
    ticking = setInterval(tick, 1000);
    return gameDay(now, zone);
  } catch {
    return null;
  }
}
readToday();
// Com o celular bloqueado a contagem pode parar: ao voltar, acerta de novo.
document.addEventListener('visibilitychange', () => { if (!document.hidden && $('home')) readToday(); });

// Easter egg do dev: joga pelo horário de Tóquio, 12 horas na frente. Outro toque desfaz.
$('btnTokyo').innerHTML = flagImg('jp');
$('btnTokyo').onclick = () => {
  zone = zone === TOKYO ? BRASILIA : TOKYO;
  $('btnTokyo').setAttribute('aria-pressed', zone === TOKYO);
  $('creditsDialog').close();
  readToday();
};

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
