import { state, day, itemDef, itemTags, getRot } from './state.js';
import { svgIcon, fmtKg, miniSvg } from './art.js';
import { $, el } from './dom.js';

function cardMeta(id) {
  const { rule } = day();
  const it = itemDef(id);
  const has = tag => itemTags(id).includes(tag);
  const label = {
    weight: () => fmtKg(it.weight),
    liquid_elec: () => has('liquid') ? 'Líquido' : has('elec') ? 'Eletrônico' : 'Neutro',
    brace: () => has('fragile') ? 'Frágil' : 'Calço',
    access: () => has('access') ? 'Zíper (borda)' : 'Interno'
  }[rule]();
  return it.base ? `${label} · Base` : label;
}

function card(id, source) {
  const it = itemDef(id);
  const node = el('tray-card' + (state.selectedId === id ? ' selected' : '') + (source === 'sacrificed' ? ' sacrificed' : ''), `
    <div class="mini-box">${miniSvg(id, getRot(id))}</div>
    <div class="tc-body">
      <div class="tc-name">${svgIcon(it.icon)} ${it.name}</div>
      <div class="tc-meta">${cardMeta(id)}</div>
    </div>`);
  node.dataset.id = id;
  node.dataset.source = source;
  return node;
}

function cardList(source, emptyMsg) {
  const ids = state[source];
  const list = el('tray-list', ids.length ? '' : `<div class="empty-msg">${emptyMsg}</div>`);
  list.append(...ids.map(id => card(id, source)));
  return list;
}

function title(label, count, color) {
  const node = el('tray-title', `<span>${label}</span><span>${count}</span>`);
  if (color) node.style.color = color;
  return node;
}

export function renderPanel() {
  const panel = $('rightPanel');
  if (state.act === 'ki') {
    panel.replaceChildren(title('Peça na bandeja', state.tray.length), cardList('tray', 'Ajuste as peças na grade.'));
  } else if (state.act === 'sho') {
    panel.replaceChildren(title('Bandeja (extras)', state.tray.length), cardList('tray', 'Todos os extras estão na mala.'),
      el('tray-note', 'O que ficar na mesa fica em casa.'));
  } else if (state.act === 'ten') {
    panel.replaceChildren();
    if (state.pending.length) {
      const zone = el('ten-zone pending');
      zone.append(title(day().ten.type === 'force_insert' ? 'Encaixar agora' : 'Realocar', state.pending.length, 'var(--fragile)'), cardList('pending'));
      panel.append(zone);
    }
    const zone = el('ten-zone sacrifice');
    zone.id = 'sacrificeZone';
    zone.append(title('Deixar para trás', state.sacrificed.length, 'var(--danger)'),
      cardList('sacrificed', 'Arraste um item opcional aqui se precisar sacrificar.'));
    panel.append(zone);
  }
}
