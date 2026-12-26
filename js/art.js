import { day, itemDef, itemTags } from './state.js';
import { rotateCells } from './rules.js';
import { ICONS } from './icons.js';

// Traço padrão da Lucide, dentro ou fora de uma peça.
const strokes = name => `<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</g>`;

export function svgIcon(name, cls = 'icon') {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${strokes(name)}</svg>`;
}

export const kg = dg => (dg / 10).toFixed(1).replace('.', ',');
export const fmtKg = dg => kg(dg) + ' kg';

// Cada propriedade tem sempre a mesma cor E o mesmo ícone: a cor nunca informa sozinha.
export const TAGS = {
  liquid:  { icon: 'droplet',  label: 'Líquido',    color: '#1c74d0', ink: '#fff' },
  elec:    { icon: 'zap',  label: 'Eletrônico', color: '#ffc62b', ink: '#2b2110' },
  fragile: { icon: 'wine', label: 'Frágil',     color: '#d9520b', ink: '#fff' },
  access:  { icon: 'hand-grab',   label: 'Zíper',      color: '#7443cf', ink: '#fff' }
};
const PLAIN = { color: '#6d7887', ink: '#fff' };
const RULE_TAGS = { liquid_elec: ['liquid', 'elec'], brace: ['fragile'], access: ['access'], weight: [] };

// Propriedade da peça que importa hoje, ou undefined.
export const tagOf = id => TAGS[RULE_TAGS[day().rule].find(t => itemTags(id).includes(t))];

function look(id) {
  if (day().rule !== 'weight') return tagOf(id) ?? PLAIN;
  // Mais pesado, mais escuro.
  const k = (itemDef(id).weight - 4) / 14;
  return { color: `hsl(212 ${30 + k * 14}% ${78 - k * 42}%)`, ink: k < 0.45 ? '#1d2733' : '#fff' };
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
    <svg x="${at[0] - size / 2}" y="${at[1] - size / 2}" width="${size}" height="${size}" viewBox="0 0 24 24">${strokes(itemDef(id).icon)}</svg>
    ${text ? `<text x="${text[0]}" y="${text[1]}" fill="currentColor" font-size="36" font-weight="800" text-anchor="middle" dominant-baseline="central">${kg(itemDef(id).weight)}</text>` : ''}
  </svg>`;
}
