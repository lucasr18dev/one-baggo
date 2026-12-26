import { state, day, itemDef } from './state.js';
import { cellsOf, extrasCount, isDead } from './rules.js';
import { pieceColor } from './art.js';
import { album, saveAlbum, sealHtml, hiddenSeals } from './album.js';
import { DAYS } from './days.js';
import { sceneSvg } from './scenes.js';
import { SFX } from './audio.js';
import { $, el } from './dom.js';

let revealTimers = [];
export let reportText = '';

export function clearRevealTimers() {
  revealTimers.forEach(clearTimeout);
  revealTimers = [];
}

export function revealAllSeals() {
  clearRevealTimers();
  document.querySelectorAll('#ketsuSeals .seal').forEach(s => s.classList.add('shown'));
}

function bagSvg() {
  const s = 22;
  const rect = (r, c, attrs) => `<rect x="${c*s}" y="${r*s}" width="${s-2}" height="${s-2}" rx="3" ${attrs}/>`;
  let rects = '';
  for (let r = 0; r < state.rows; r++) {
    for (let c = 0; c < state.cols; c++) {
      rects += rect(r, c, isDead(r, c) ? 'fill="#8d8474"' : 'fill="#e4dccb"');
    }
  }
  for (const [id, p] of Object.entries(state.placed)) {
    for (const [r, c] of cellsOf(id, p)) {
      rects += rect(r, c, `fill="${pieceColor(id)}"`);
    }
  }
  const w = state.cols * s, h = state.rows * s;
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${rects}</svg>`;
}

function bagAscii() {
  const map = Array.from({ length: state.rows }, () => Array(state.cols).fill('⬛'));
  for (const [r, c] of state.deadCells) map[r][c] = '✖';
  for (const [id, p] of Object.entries(state.placed)) {
    for (const [r, c] of cellsOf(id, p)) map[r][c] = itemDef(id).base ? '🟦' : '🟩';
  }
  return map.map(row => row.join('')).join('\n');
}

function narrative(bagSeals, cutNames) {
  const [first = 'seguiu só com o essencial dentro da mala', ...rest] = bagSeals.map(s => s.phrase);
  return first.charAt(0).toUpperCase() + first.slice(1)
    + (rest.length ? ' e ' + rest.join(', ') : '')
    + (cutNames ? `. No caminho ficou: ${cutNames}.` : '. Nenhum corte necessário: a mala fechou exata.');
}

function renderStamps(earned, newIds) {
  const rots = [-2, 1.5, -1, 2];
  const stamps = earned.map((seal, i) => {
    const node = el('seal', (newIds.has(seal.id) ? '<span class="seal-new">Nova</span>' : '') + sealHtml(seal));
    node.style.setProperty('--rot', `${rots[i % rots.length]}deg`);
    return node;
  });
  $('ketsuSeals').replaceChildren(...stamps);
  revealTimers = stamps.map((node, i) => setTimeout(() => {
    node.classList.add('shown');
    SFX.stamp();
  }, 200 + i * 360));
}

export function openKetsu() {
  clearRevealTimers();
  const d = day();
  const ctx = { has: id => !!state.placed[id], cuts: state.sacrificed, extrasCount: extrasCount() };
  const bagSeals = d.seals.filter(s => s.kind === 'bag' && s.check(ctx)).slice(0, 3);
  const earned = [...bagSeals, ...d.seals.filter(s => s.kind === 'end' && s.check(ctx))];

  const newIds = new Set(earned.map(s => s.id).filter(id => !album.has(id)));
  newIds.forEach(id => album.add(id));
  saveAlbum();

  const cutNames = state.sacrificed.map(id => itemDef(id).name).join(', ');
  const sentence = narrative(bagSeals, cutNames);
  const ascii = bagAscii();
  const hidden = d.seals.filter(s => !album.has(s.id)).length;

  $('ketsuScene').innerHTML = sceneSvg(d.id);
  $('ketsuTitle').textContent = `${d.city}, dia ${state.dayIdx + 1}`;
  $('ketsuMini').innerHTML = bagSvg();
  renderStamps(earned, newIds);
  $('ketsuNarrative').textContent = sentence;
  $('ketsuHidden').innerHTML = hidden
    ? `<h3>${hidden === 1 ? 'Falta 1 história' : `Faltam ${hidden} histórias`} em ${d.city}</h3><p>Outra mala conta outra viagem. As pistas:</p>${hiddenSeals(d)}`
    : `<h3>Você descobriu todas as histórias de ${d.city}</h3>`;
  const next = DAYS[(state.dayIdx + 1) % DAYS.length];
  $('btnNextDay').textContent = `Próximo destino: ${next.city}`;
  reportText = `ONEBAG // GRID v4 — ${d.title}\n${ascii}\nSelos: ${earned.map(s => s.title).join(' · ')}\n"${sentence}"\nCortes: ${cutNames || 'nenhum'}`;
  $('ketsuDialog').showModal();
  $('ketsuBody').scrollTop = 0;
}
