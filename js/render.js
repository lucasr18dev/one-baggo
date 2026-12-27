import { state, day, itemDef, isBase, isLocked } from './state.js';
import { flagImg, wearFlag } from './flags.js';
import { evaluate, simPlaced, extrasCount, blocker, canRotate, score, stars, starGoal } from './rules.js';
import { TAGS, svgIcon, kg, fmtKg } from './art.js';
import { renderBoard } from './board.js';
import { renderPanel, itemMeta } from './panel.js';
import { $, el } from './dom.js';

const ACTS = [['ki', 'Aquecimento'], ['sho', 'Fazer a mala'], ['ten', 'Imprevisto'], ['ketsu', 'Lembranças']];

export function renderAll() {
  renderHeader();
  renderRule();
  renderCoach();
  renderBoard();
  renderActions();
  renderPanel();
}

let shownTrip = '';

export function renderHeader() {
  $('app').dataset.act = state.act;
  const { label, name, city, flag } = day();
  wearFlag(flag);
  const trip = `<small>${label} · ${name}</small><b><span>${city}</span>${flagImg(flag)}</b>`;
  // Redesenhar a cada jogada faria a bandeira piscar.
  if (trip !== shownTrip) $('trip').innerHTML = shownTrip = trip;
  const cur = ACTS.findIndex(a => a[0] === state.act);
  $('steps').innerHTML = `<span>${ACTS[cur][1]}</span><i>${ACTS.map((_, i) => `<b class="${i < cur ? 'done' : i === cur ? 'now' : ''}"></b>`).join('')}</i>`;
  $('steps').setAttribute('aria-label', `Etapa ${cur + 1} de ${ACTS.length}: ${ACTS[cur][1]}`);
}

const chip = t => `<span class="chip" style="--c:${TAGS[t].color};--k:${TAGS[t].ink}">${svgIcon(TAGS[t].icon)}</span>`;
export const starsHtml = n => [0, 1, 2].map(i => svgIcon('star', i < n ? 'icon star won' : 'icon star')).join('');
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

export function renderRule() {
  const ev = evaluate(simPlaced());
  const { rule, ruleText, sho } = day();
  const box = $('rule');
  box.className = 'rule' + (ev.rulesOk ? '' : ' bad');

  if (rule === 'weight') {
    // A escala fica fixa: quando o limite cai, dá para ver a marca andar.
    const pct = v => Math.min(100, v / (sho.maxWeight * 1.2) * 100) + '%';
    if (!box.querySelector('.scale')) {
      box.innerHTML = `<div class="scale-top"><span></span><b></b></div><div class="scale"><i></i><u></u></div>`;
    }
    box.querySelector('span').textContent = ev.weightOk ? ruleText : `Passou ${fmtKg(ev.weight - state.maxWeight)} do limite`;
    box.querySelector('b').textContent = `${kg(ev.weight)} / ${fmtKg(state.maxWeight)}`;
    box.querySelector('i').style.width = pct(ev.weight);
    box.querySelector('u').style.left = pct(state.maxWeight);
    return;
  }
  const loose = Object.values(ev.braceCounts).filter(n => n < 2).length;
  const [chips, error] = {
    liquid_elec: [chip('liquid') + `<span class="versus">${svgIcon('x')}</span>` + chip('elec'), 'Faísca! Líquido encostado em eletrônico'],
    brace: [chip('fragile'), count(loose, 'item frágil precisa', 'itens frágeis precisam') + ' de 2 apoios'],
    access: [chip('access'), count(ev.accessFail.size, 'item com zíper', 'itens com zíper') + ' longe da borda']
  }[rule];
  box.innerHTML = `<span class="chips">${chips}</span><span>${ev.rulesOk ? ruleText : error}</span>`;
}

let flash = null;
let flashTimer = null;

// Resposta curta a uma ação, no mesmo lugar onde ficam as instruções.
export function say(msg) {
  flash = msg;
  clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { flash = null; renderCoach(); }, 2600);
  renderCoach();
}

export function clearFlash() {
  flash = null;
  clearTimeout(flashTimer);
}

// No Sho as estrelas ficam de fora: o imprevisto ainda vai mudar a conta.
function scoreText() {
  const points = score();
  if (state.act === 'sho') return `<b>${points} pontos na mala</b><br>O que ficar na bandeja não volta mais.`;
  const got = stars(points, day());
  const next = got < 3 ? `Faltam ${starGoal(got, day()) - points} para a próxima estrela` : 'Tudo no lugar!';
  return `<b>${starsHtml(got)} ${points} pontos</b><br>${next}`;
}

export function renderCoach() {
  const id = state.selectedId;
  let html = '';
  if (flash) html = `<b>${flash}</b>`;
  else if (id && state.act !== 'ki') {
    html = `<b>${itemDef(id).name}</b> · ${itemMeta(id)}${isBase(id) ? ` · <span class="need">${svgIcon('tag')} obrigatório</span>` : ''}`
      + (canRotate(id) ? '<br>Toque de novo para girar' : '');
  } else if (state.act === 'ki') html = day().ki.hint;
  else if (state.act !== 'ketsu') html = scoreText();
  $('coach').innerHTML = `<span>${html}</span>`;
}

export function renderActions() {
  const id = state.selectedId;
  const inBag = !!state.placed[id];
  const tool = (btn, icon, label, on) => {
    $(btn).innerHTML = `${svgIcon(icon)}<span>${label}</span>`;
    $(btn).disabled = !on;
  };
  tool('btnUndo', 'undo-2', 'Desfazer', state.history.length);
  tool('btnRotate', 'rotate-cw', 'Girar', id && canRotate(id));
  tool('btnOut', 'package-minus', state.act === 'ten' ? 'Deixar' : 'Tirar', inBag && !isLocked(id) && !isBase(id));
  tool('btnHint', 'lightbulb', 'Dica', true);

  const cta = $('btnPrimary');
  if (state.act === 'ki') {
    cta.className = 'cta skip';
    cta.textContent = 'Pular aquecimento';
    return;
  }
  const b = blocker();
  const extras = extrasCount();
  cta.className = 'cta' + (b ? '' : ' ready');
  cta.setAttribute('aria-disabled', !!b);
  cta.style.setProperty('--done', state.act === 'sho' ? Math.min(1, extras / 3) : 0);
  cta.textContent = !b ? (state.act === 'sho' ? `Fechar a mala com ${count(extras, 'item', 'itens')}` : 'Seguir viagem')
    : b.kind === 'missing' ? `Falta na mala: ${itemDef(b.id).name}`
    : 'Resolva o alerta para seguir';
}
