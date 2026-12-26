import { state, day, itemDef } from './state.js';
import { cellsOf, extrasCount, isDead } from './rules.js';
import { pieceColor } from './art.js';
import { album, saveAlbum, sealHtml } from './album.js';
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
  document.querySelectorAll('#ketsuSeals .seal-stamp').forEach(s => s.classList.add('shown'));
}

function bagSvg() {
  const s = 22;
  const rect = (r, c, attrs) => `<rect x="${c*s}" y="${r*s}" width="${s-2}" height="${s-2}" rx="3" ${attrs}/>`;
  let rects = '';
  for (let r = 0; r < state.rows; r++) {
    for (let c = 0; c < state.cols; c++) {
      rects += rect(r, c, isDead(r, c) ? 'fill="#2c3440" stroke="#4a5568"' : 'fill="#1b222c" stroke="#2c3642"');
    }
  }
  for (const [id, p] of Object.entries(state.placed)) {
    for (const [r, c] of cellsOf(id, p)) {
      rects += rect(r, c, `fill="${pieceColor(id)}" stroke="rgba(255,255,255,0.28)" stroke-width="0.8"`);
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
    + (cutNames ? ` — mas ${cutNames} ficou no caminho.` : '. Nenhum corte necessário: a mala fechou exata.');
}

function renderStamps(earned, newIds) {
  const rots = [-2, 1.5, -1, 2];
  const stamps = earned.map((seal, i) => {
    const node = el('seal-stamp', (newIds.has(seal.id) ? '<span class="seal-new">NOVO</span>' : '') + sealHtml(seal));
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

  $('ketsuTitle').textContent = d.title;
  $('ketsuMini').innerHTML = bagSvg();
  renderStamps(earned, newIds);
  $('ketsuNarrative').textContent = sentence;
  $('ketsuUndisc').innerHTML = hidden
    ? '<div class="sil-chip">?</div>'.repeat(hidden) + `<span class="undisc-text">${hidden} história(s) ainda não descoberta(s) neste destino</span>`
    : '<span class="undisc-text" style="color:var(--access)">Todas as histórias deste destino estão no seu álbum.</span>';
  $('ketsuAscii').textContent = ascii;
  reportText = `ONEBAG // GRID v4 — ${d.title}\n${ascii}\nSelos: ${earned.map(s => s.title).join(' · ')}\n"${sentence}"\nCortes: ${cutNames || 'nenhum'}`;
  $('ketsuOverlay').classList.add('show');
}
