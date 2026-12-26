import { DAYS } from './days.js';
import { state, day, isLocked } from './state.js';
import { evaluate, simPlaced, extrasCount } from './rules.js';
import { fmtKg } from './art.js';
import { renderBoard } from './board.js';
import { renderPanel } from './panel.js';
import { $, el } from './dom.js';

const ACTS = ['ki', 'sho', 'ten', 'ketsu'];

export function renderAll() {
  renderHeader();
  renderGridHead();
  renderWeightBar();
  renderBoard();
  renderActions();
  renderPanel();
}

export function renderHeader() {
  $('daySelector').replaceChildren(...DAYS.map((d, i) => {
    const b = el('day-btn' + (i === state.dayIdx ? ' active' : ''), d.pill, 'button');
    b.dataset.day = i;
    return b;
  }));

  const cur = ACTS.indexOf(state.act);
  document.querySelectorAll('#actBar .act-pill').forEach((pill, i) => {
    pill.className = 'act-pill' + (i < cur ? ' done' : i === cur ? ` active ${state.act}` : '');
  });

  $('ruleDot').style.background = day().ruleColor;
  $('ruleText').textContent = day().ruleText;
}

function renderGridHead() {
  const head = $('gridHead');
  if (state.act === 'ki') {
    head.replaceChildren(el('hint-msg', day().ki.hint), el('skip-btn', 'Pular intro →', 'button'));
  } else if (state.act === 'sho') {
    const extras = extrasCount();
    const dots = [0, 1, 2].map(i => `<span class="dot${i < extras ? ' filled' : ''}"></span>`).join('');
    const margin = extras > 3 ? `<span class="margin-pill">+${extras - 3} margem</span>` : '';
    head.replaceChildren(el('extras-meter', `<span>Extras</span><span class="dots">${dots}</span>${margin}`));
  } else if (state.act === 'ten') {
    const msg = el('hint-msg', day().ten.text);
    msg.style.color = 'var(--fragile)';
    head.replaceChildren(msg);
  }
}

export function renderWeightBar() {
  const show = day().rule === 'weight';
  $('weightWrap').classList.toggle('show', show);
  if (!show) return;
  const { weight, weightOk } = evaluate(simPlaced());
  const over = weightOk ? '' : ' over';
  $('weightReadout').textContent = `${fmtKg(weight)} / ${fmtKg(state.maxWeight)}`;
  $('weightTop').className = 'weight-top' + over;
  $('weightFill').className = 'weight-fill' + over;
  $('weightFill').style.width = Math.min(100, Math.round((weight / state.maxWeight) * 100)) + '%';
}

export function renderActions() {
  $('btnRotate').disabled = !state.selectedId || isLocked(state.selectedId);
  const primary = $('btnPrimary');
  primary.style.display = state.act === 'ki' ? 'none' : 'inline-block';
  if (state.act === 'ki') return;

  const ready = state.act === 'sho' ? extrasCount() >= 3 : state.pending.length === 0;
  const ok = ready && evaluate().rulesOk;
  primary.textContent = state.act === 'sho' ? 'Fechar mala' : 'Confirmar viagem';
  primary.disabled = !ok;
  primary.classList.toggle('ready', ok);
}
