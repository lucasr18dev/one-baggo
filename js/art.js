import { day, itemDef, itemTags } from './state.js';
import { rotateCells } from './rules.js';

const line = d => `<path d="${d}" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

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
  feather:'<path d="M19 5c-6 0-11 4-13 11l3 3c7-2 11-7 11-14h-1zM6 16L3 21" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  pouch:  line('M5 9h14l1 9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2l1-9zM9 9V7a3 3 0 0 1 6 0v2M9 13h6'),
  battery:line('M4 8h13v8H4zM20 11v2M8 11v2M12 11v2'),
  glass:  line('M7 3h10l-1 7a4 4 0 0 1-8 0L7 3zM12 14v6M8 21h8M12 4l-1 3 2 2'),
  zip:    line('M12 3v7M8 4h2M14 4h2M8 8h2M14 8h2M10 11h4v6a2 2 0 0 1-4 0z'),
  tag:    line('M4 4h8l8 8-8 8-8-8zM8.5 8.5h.01'),
  scale:  line('M4 20h16l-2-11H6zM9 9a3 3 0 0 1 6 0M12 16l2-3'),
  alert:  line('M12 4v10M12 19h.01'),
  undo:   line('M9 5L4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3'),
  rotate: line('M20 5v5h-5M20 10a8 8 0 1 0 .5 5'),
  out:    line('M12 14V3M8 7l4-4 4 4M5 11v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8'),
  hint:   line('M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 4H9c0-2 0-3-1-4z'),
  sound:  line('M4 10v4h4l5 4V6L8 10H4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12'),
  mute:   line('M4 10v4h4l5 4V6L8 10H4zM16 10l5 5M21 10l-5 5'),
  close:  line('M6 6l12 12M18 6L6 18'),
  down:   line('M6 9l6 6 6-6')
};

export function svgIcon(name, cls = 'icon') {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.cube}</svg>`;
}

export const kg = dg => (dg / 10).toFixed(1).replace('.', ',');
export const fmtKg = dg => kg(dg) + ' kg';

// Cada propriedade tem sempre a mesma cor E o mesmo ícone: a cor nunca informa sozinha.
export const TAGS = {
  liquid:  { icon: 'drop',  label: 'Líquido',    color: '#1c74d0', ink: '#fff' },
  elec:    { icon: 'bolt',  label: 'Eletrônico', color: '#ffc62b', ink: '#2b2110' },
  fragile: { icon: 'glass', label: 'Frágil',     color: '#d9520b', ink: '#fff' },
  access:  { icon: 'zip',   label: 'Zíper',      color: '#7443cf', ink: '#fff' }
};
const PLAIN = { color: '#6d7887', ink: '#fff' };
const RULE_TAGS = { liquid_elec: ['liquid', 'elec'], brace: ['fragile'], access: ['access'], weight: [] };

// Propriedade da peça que importa hoje, ou undefined.
export const tagOf = id => TAGS[RULE_TAGS[day().rule].find(t => itemTags(id).includes(t))];

function look(id) {
  if (day().rule !== 'weight') return tagOf(id) ?? PLAIN;
  // Mais pesado, mais escuro.
  const k = (itemDef(id).weight - 4) / 14;
  return { color: `hsl(212 ${30 + k * 14}% ${76 - k * 52}%)`, ink: k < 0.35 ? '#1d2733' : '#fff' };
}
export const pieceColor = id => look(id).color;

// Silhueta contínua em unidades de 100 por célula, com o ícone na célula de maior peso visual.
export function pieceSvg(id, deg, { weight = false } = {}) {
  const shape = rotateCells(itemDef(id).cells, deg);
  const has = (r, c) => shape.some(s => s[0] === r && s[1] === c);
  const h = Math.max(...shape.map(s => s[0])) + 1;
  const w = Math.max(...shape.map(s => s[1])) + 1;
  const box = (r, c, bh, bw) => `M${c * 100 + 14} ${r * 100 + 14}h${bw * 100 - 28}v${bh * 100 - 28}h${28 - bw * 100}z`;
  let d = '';
  for (const [r, c] of shape) {
    const right = has(r, c + 1), below = has(r + 1, c);
    d += box(r, c, 1, 1) + (right ? box(r, c, 1, 2) : '') + (below ? box(r, c, 2, 1) : '')
      + (right && below && has(r + 1, c + 1) ? box(r, c, 2, 2) : '');
  }

  const near = ([r, c]) => shape.filter(([a, b]) => Math.abs(a - r) + Math.abs(b - c) === 1);
  const mid = ([r, c]) => [c * 100 + 50, r * 100 + 50];
  const block = h > 1 && w > 1 && shape.length === h * w;
  const strip = h === 1 || w === 1;
  const hub = shape.reduce((a, b) => near(b).length > near(a).length ? b : a);
  let at = strip || block ? [w * 50, h * 50] : mid(hub);
  let size = block ? 112 : 70;
  let text = null;
  if (weight && block) { size = 88; at = [w * 50, h * 50 - 26]; text = [w * 50, h * 50 + 58]; }
  else if (weight && strip) { const o = h > 1 ? [0, 38] : [40, 0]; text = [at[0] + o[0], at[1] + o[1]]; at = [at[0] - o[0], at[1] - o[1]]; }
  else if (weight) text = mid(near(hub)[0]);

  const { color, ink } = look(id);
  return `<svg class="piece-art" viewBox="0 0 ${w * 100} ${h * 100}" style="--w:${w};aspect-ratio:${w}/${h};color:${ink}" aria-hidden="true">
    <path class="pa-edge" d="${d}"/>
    <path d="${d}" fill="${color}" stroke="${color}" stroke-width="14" stroke-linejoin="round"/>
    <svg x="${at[0] - size / 2}" y="${at[1] - size / 2}" width="${size}" height="${size}" viewBox="0 0 24 24">${ICONS[itemDef(id).icon]}</svg>
    ${text ? `<text x="${text[0]}" y="${text[1]}" fill="currentColor" font-size="36" font-weight="800" text-anchor="middle" dominant-baseline="central">${kg(itemDef(id).weight)}</text>` : ''}
  </svg>`;
}
