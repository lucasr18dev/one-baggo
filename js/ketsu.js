import { state, day, ten, itemDef } from './state.js';
import { cellsOf, evaluate, isDead, isBuilt } from './rules.js';
import { pieceColor, fmtKg } from './art.js';
import { album, saveAlbum, sealHtml, hiddenSeals } from './album.js';
import { DAYS, GLOBAL_SEALS } from './days.js';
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

function bagEmoji() {
  const map = Array.from({ length: state.rows }, (_, r) => Array.from({ length: state.cols }, (_, c) =>
    isBuilt(r, c) ? '⬛' : isDead(r, c) ? '🟥' : '⬜'));
  for (const [id, p] of Object.entries(state.placed)) {
    for (const [r, c] of cellsOf(id, p)) map[r][c] = '🟩';
  }
  return map;
}

function chronicle() {
  const kept = Object.keys(state.placed).length;
  const cuts = state.sacrificed.map(itemDef);
  if (!cuts.length) return `Você sobreviveu a <b>${ten().name}</b> sem deixar uma única peça no chão do hostel. ${kept} itens entraram no zíper com precisão cirúrgica.`;
  return `Diante de <b>${ten().name}</b>, você manteve ${kept} itens firmes na mochila — e praticou o desapego mais doloroso do onebag com <b>${cuts.map(c => c.name).join(', ')}</b>.`
    + `<br><br><b>O que ficou para trás (relato de perrengue):</b>${cuts.map(c => `<br>• <b>${c.name}:</b> ${c.cutLine}`).join('')}`;
}

function report(earned) {
  const d = day();
  const map = bagEmoji();
  const used = map.flat().filter(x => x === '🟩').length;
  const free = map.flat().filter(x => x === '⬜').length;
  const weight = d.rule === 'weight' ? ` · ${fmtKg(evaluate().weight)}` : '';
  const cuts = state.sacrificed.length
    ? `Deixei pra trás: ${state.sacrificed.map(id => itemDef(id).name).join(', ')}`
    : '0 cortes — Mala Cirúrgica!';
  return [
    `ONEBAG // GRID v5 — ${d.flag} ${d.title}`,
    `${d.context} | Perrengue: ${ten().name}`,
    ...map.map(row => row.join('')),
    `${used}/${used + free} céls${weight} | ${cuts}`,
    `Selos: ${earned.map(s => `${s.emoji} ${s.title}`).join(' · ')}`,
    d.ethos.map(e => '#' + e.replaceAll(' ', '')).join(' ')
  ].join('\n');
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
  const ctx = { has: id => !!state.placed[id], cuts: state.sacrificed };
  const earned = [...d.seals, ...GLOBAL_SEALS].filter(s => s.check(ctx));

  const newIds = new Set(earned.map(s => s.id).filter(id => !album.has(id)));
  newIds.forEach(id => album.add(id));
  saveAlbum();

  const hidden = d.seals.filter(s => !album.has(s.id)).length;

  $('ketsuScene').innerHTML = sceneSvg(d.id, ten().id);
  $('ketsuTitle').textContent = state.sacrificed.length ? 'Embarcou com histórias.' : 'Embarque sem cortes!';
  $('ketsuMini').innerHTML = bagSvg();
  renderStamps(earned, newIds);
  $('ketsuNarrative').innerHTML = chronicle();
  const note = `<p>${state.sacrificed.length ? d.notes.cut : d.notes.zero}<br><br></p>`;
  $('ketsuHidden').innerHTML = note + (hidden
    ? `<h3>${hidden === 1 ? 'Falta 1 história' : `Faltam ${hidden} histórias`} em ${d.city}</h3><p>Outra mala conta outra viagem. As pistas:</p>${hiddenSeals(d)}`
    : `<h3>Você descobriu todas as histórias de ${d.city}</h3>`);
  const next = DAYS[(state.dayIdx + 1) % DAYS.length];
  $('btnNextDay').textContent = `Próximo destino: ${next.city}`;
  reportText = report(earned);
  $('ketsuDialog').showModal();
  $('ketsuBody').scrollTop = 0;
}
