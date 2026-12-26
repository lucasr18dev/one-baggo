import { DAYS } from './days.js';
import { svgIcon } from './art.js';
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

export const sealHtml = s =>
  `${svgIcon(s.icon, 'seal-icon')}<div class="seal-title">${s.title}</div><div class="seal-desc">${s.desc}</div>`;

export function openAlbum() {
  $('albumContent').replaceChildren(...DAYS.map(d => {
    const slots = d.seals.map((s, i) => album.has(s.id)
      ? `<div class="album-slot found">${sealHtml(s)}</div>`
      : `<div class="album-slot">#${i + 1}</div>`).join('');
    return el('album-section', `<div class="album-day-title">${d.title}</div><div class="album-grid">${slots}</div>`);
  }));
  const all = DAYS.flatMap(d => d.seals);
  $('albumCount').textContent = `${all.filter(s => album.has(s.id)).length} de ${all.length} descobertos`;
  $('albumOverlay').classList.add('show');
}
