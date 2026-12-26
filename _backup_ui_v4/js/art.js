import { day, itemDef, itemTags } from './state.js';
import { rotateCells } from './rules.js';

const ICONS = {
  drop:   '<path d="M12 2.5C9 7 6 10.2 6 13.5a6 6 0 0 0 12 0c0-3.3-3-6.5-6-11z" stroke="currentColor" stroke-width="2" fill="none"/>',
  bolt:   '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
  umb:    '<path d="M12 4a8 8 0 0 1 8 8H4a8 8 0 0 1 8-8zm0 8v7a2 2 0 0 1-4 0" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M2 19h20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  cam:    '<path d="M4 8h3l2-2h6l2 2h3v10H4z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/><circle cx="12" cy="13" r="3" stroke="currentColor" stroke-width="2" fill="none"/>',
  bottle: '<path d="M9 3h6v3l2 3v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9l2-3V3z" stroke="currentColor" stroke-width="2" fill="none"/>',
  coat:   '<path d="M8 4h8l4 5-3 2-1-2v11H8V9L7 11 4 9z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
  cube:   '<rect x="4" y="6" width="16" height="12" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M4 11h16" stroke="currentColor" stroke-width="2"/>',
  book:   '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4z" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 17h11" stroke="currentColor" stroke-width="2"/>',
  pass:   '<rect x="5" y="3" width="14" height="18" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="11" r="3" stroke="currentColor" stroke-width="2" fill="none"/>',
  boot:   '<path d="M7 4h6v9l5 2v4H6v-4l1-2V4z" stroke="currentColor" stroke-width="2" fill="none" stroke-linejoin="round"/>',
  sung:   '<circle cx="7" cy="13" r="3" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="17" cy="13" r="3" stroke="currentColor" stroke-width="2" fill="none"/><path d="M10 13h4" stroke="currentColor" stroke-width="2"/>',
  plug:   '<path d="M9 3v5m6-5v5M7 8h10v4a5 5 0 0 1-10 0V8zm5 9v4" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  lens:   '<circle cx="12" cy="12" r="7" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2" fill="none"/>',
  radio:  '<rect x="6" y="7" width="12" height="13" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M9 7V3m3 9h3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  flame:  '<path d="M12 3c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3 0-5 1-8z" stroke="currentColor" stroke-width="2" fill="none"/>',
  kit:    '<rect x="4" y="6" width="16" height="13" rx="2" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 10v5m-2.5-2.5h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  meds:   '<rect x="4" y="8" width="16" height="8" rx="4" stroke="currentColor" stroke-width="2" fill="none"/><path d="M12 8v8" stroke="currentColor" stroke-width="2"/>',
  phones: '<path d="M5 13a7 7 0 0 1 14 0v5h-3v-5M5 13v5h3v-5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  check:  '<path d="M5 12l5 5L20 7" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  cut:    '<circle cx="6" cy="6" r="2.5" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="6" cy="18" r="2.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 8l12 10M8 16L20 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  wind:   '<path d="M3 9h12a3 3 0 1 0-3-3M3 15h15a2.5 2.5 0 1 1-2.5 2.5" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  compass:'<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="2" fill="none"/><path d="M15 9l-2 5-5 2 2-5 5-2z" stroke="currentColor" stroke-width="2" fill="none"/>',
  feather:'<path d="M19 5c-6 0-11 4-13 11l3 3c7-2 11-7 11-14h-1zM6 16L3 21" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>'
};

export function svgIcon(name, cls = 'p-icon') {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.cube}</svg>`;
}

export function fmtKg(dg) {
  return (dg / 10).toFixed(1).replace('.', ',') + ' kg';
}

const RULE_COLORS = {
  liquid_elec: { liquid: '#1f8f82', elec: '#2b6cb0' },
  brace: { fragile: '#b4740d' },
  access: { access: '#1f8a65' }
};

export function pieceColor(id) {
  const colors = RULE_COLORS[day().rule];
  if (!colors) return '#445160';
  const tag = Object.keys(colors).find(t => itemTags(id).includes(t));
  return colors[tag] || '#424e5c';
}

export function miniSvg(id, deg) {
  const shape = rotateCells(itemDef(id).cells, deg);
  const s = 9;
  const w = (Math.max(...shape.map(p => p[1])) + 1) * s;
  const h = (Math.max(...shape.map(p => p[0])) + 1) * s;
  const rects = shape.map(([r, c]) => `<rect x="${c*s+0.5}" y="${r*s+0.5}" width="${s-1}" height="${s-1}" rx="1.5" fill="${pieceColor(id)}" stroke="rgba(255,255,255,0.28)" stroke-width="0.6"/>`).join('');
  return `<svg width="${Math.min(38, w)}" height="${Math.min(30, h)}" viewBox="0 0 ${w} ${h}">${rects}</svg>`;
}
