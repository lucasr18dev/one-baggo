import { DAYS, GLOBAL_SEALS } from './days.js';
import { state } from './state.js';
import { svgIcon } from './art.js';
import { sceneSvg } from './scenes.js';
import { $, el } from './dom.js';

// Mesma chave do v04: não renomear, ou o álbum salvo se perde.
const STORAGE_KEY = 'onebag_grid_v4_seals';

export const album = loadAlbum();

function loadAlbum() {
  try {
    const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function saveAlbum() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...album]));
  } catch {}
}

// O título já vem escrito no badge; o arquivo leva o id do selo.
export const sealHtml = s =>
  `<img src="img/badges/${s.id}.webp" alt="${s.title}" width="288" height="288"><span>${s.desc}</span>`;

// O ícone é a pista: aponta o item, sem contar a história.
export const hiddenSeals = d => `<div class="clues">${d.seals
  .filter(s => !album.has(s.id)).map(s => `<span class="clue">${svgIcon(s.icon)}</span>`).join('')}</div>`;

export function renderTrips() {
  $('tripsList').replaceChildren(...DAYS.map((d, i) => {
    const found = d.seals.filter(s => album.has(s.id));
    const here = i === state.dayIdx;
    return el('trip' + (here ? ' here' : ''), `
      <button class="trip-go" data-day="${i}">
        <span class="scene">${sceneSvg(d.id)}</span>
        <span class="trip-name"><b>${d.city}</b><small>${here ? 'Você está aqui. Toque para recomeçar' : `Dia ${i + 1}`}</small></span>
        <span class="trip-count">${found.length}/${d.seals.length}</span>
      </button>
      <details><summary>Histórias</summary>
        <div>${d.dispatch}</div>
        <div class="seals small">${found.map(s => `<div class="seal shown">${sealHtml(s)}</div>`).join('')}</div>
        ${found.length < d.seals.length ? hiddenSeals(d) : ''}
      </details>`);
  }));
  const all = [...DAYS.flatMap(d => d.seals), ...GLOBAL_SEALS];
  $('albumCount').textContent = `${all.filter(s => album.has(s.id)).length} de ${all.length} histórias`;
}
