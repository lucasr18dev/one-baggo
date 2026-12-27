// Bandeja: cada item tem um lugar fixo, então ninguém precisa procurar de novo.
import { state, day, itemDef, isBase, isLocked, getRot } from './state.js';
import { discardCost } from './rules.js';
import { svgIcon, kg, fmtKg, pieceSvg, tagOf } from './art.js';
import { $, el } from './dom.js';

export function itemMeta(id) {
  const { value } = itemDef(id);
  return propertyText(id) + (value ? ` · ${value} pontos` : '');
}

function propertyText(id) {
  if (day().rule === 'weight') return fmtKg(itemDef(id).weight);
  return tagOf(id)?.label ?? { liquid_elec: 'Neutro', brace: 'Serve de apoio', access: 'Vai em qualquer lugar' }[day().rule];
}

function slot(id, cls = '', note = '') {
  const inBag = !!state.placed[id];
  const tag = tagOf(id);
  const mark = tag ? svgIcon(tag.icon) : day().rule === 'weight' ? kg(itemDef(id).weight) : '';
  const node = el(`slot ${cls}${inBag ? ' in-bag' : ''}${state.selectedId === id ? ' selected' : ''}`, `
    <span class="slot-art">${pieceSvg(id, getRot(id))}</span>
    <span class="slot-name">${itemDef(id).name}</span>
    ${itemDef(id).value ? `<span class="slot-pts">${itemDef(id).value}</span>` : ''}
    <span class="slot-mark">${inBag ? svgIcon('check') : note || mark}</span>`, 'button');
  if (state.dragging?.active && state.dragging.id === id) node.classList.add('lifted');
  node.setAttribute('aria-label', `${itemDef(id).name}, ${itemMeta(id)}${inBag ? ', na mala' : ''}`);
  if (inBag) node.dataset.ref = id;
  else Object.assign(node.dataset, { id, source: 'tray' });
  return node;
}

export function renderPanel() {
  const tray = $('tray');
  tray.style.setProperty('--rows', Math.ceil(day().sho.tray.length / 5));
  if (state.act === 'ten') {
    const slots = [...state.pending.map(id => isBase(id) ? slot(id, 'must', 'Entra') : slot(id)), ...state.sacrificed.map(id => slot(id, 'left', `-${discardCost(id)}`))];
    if (slots.length < 5) {
      const free = el('tray-empty', 'Arraste para cá o que vai ficar para trás');
      free.style.gridColumn = `span ${5 - slots.length}`;
      slots.push(free);
    }
    tray.replaceChildren(...slots);
    tray.hidden = false;
    return;
  }
  const act = day()[state.act];
  if (!act) return;
  tray.hidden = state.act === 'ki' && !act.tray.length;
  const ids = [...act.tray, ...Object.keys(act.init).filter(id => !isLocked(id))];
  tray.replaceChildren(...ids.map(id => slot(id, isBase(id) && !state.placed[id] ? 'must' : '')));
}
