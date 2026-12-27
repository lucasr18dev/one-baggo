import { state, day, ten, itemDef } from './state.js';
import { score, tripResult } from './rules.js';
import { starsHtml } from './render.js';
import { SEALS, album, saveAlbum, recordDay, sealHtml } from './album.js';
import { sceneSvg } from './scenes.js';
import { SFX } from './audio.js';
import { $, el } from './dom.js';

let revealTimers = [];

export function clearRevealTimers() {
  revealTimers.forEach(clearTimeout);
  revealTimers = [];
}

export function revealAllSeals() {
  clearRevealTimers();
  document.querySelectorAll('#ketsuSeals .seal').forEach(s => s.classList.add('shown'));
}

function chronicle() {
  const { best } = day();
  const points = score();
  const packed = Object.keys(state.placed).length;
  const cuts = state.sacrificed.map(id => itemDef(id).name);
  return `<b class="points">${points} pontos</b>`
    + (points >= best ? '<b>Solução ótima!</b>' : `${Math.round(points / best * 100)}% do melhor possível (${best})`)
    + `<br><br>Diante de <b>${ten().name}</b>, você embarcou com ${packed} ${packed === 1 ? 'item' : 'itens'}`
    + (cuts.length ? ` e descartou <b>${cuts.join(', ')}</b>.` : ' e zero descarte.');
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
  const trip = { ...tripResult(), ...recordDay(d) };
  const earned = SEALS.filter(s => s.check(trip));

  const newIds = new Set(earned.map(s => s.id).filter(id => !album.has(id)));
  newIds.forEach(id => album.add(id));
  saveAlbum();

  $('ketsuScene').innerHTML = sceneSvg(d);
  const got = trip.stars;
  $('ketsuTitle').innerHTML = starsHtml(got);
  $('ketsuTitle').setAttribute('aria-label', `${got} de 3 estrelas`);
  const isNew = s => newIds.has(s.id);
  renderStamps([...earned.filter(isNew), ...earned.filter(s => !isNew(s) && !s.once)], newIds);
  $('ketsuNarrative').innerHTML = chronicle();
  $('ketsuDialog').showModal();
  $('ketsuBody').scrollTop = 0;
}
