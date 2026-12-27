import { RULE_TAGS } from './pieces.js';

export const state = {
  day: null,       // desafio em jogo (daily.js)
  act: 'ki',       // 'ki' | 'sho' | 'ten' | 'ketsu'
  rows: 4,
  cols: 4,
  maxWeight: null,
  deadCells: [],   // [r, c]
  placed: {},      // id -> { r, c, deg }
  tray: [],        // bandeja do Ki/Sho
  pending: [],     // Ten: peças que precisam entrar
  sacrificed: [],  // Ten: peças deixadas para trás
  broughtIds: [],  // extras que estavam na mala ao entrar no Ten
  displaced: [],   // extras que o imprevisto tirou do lugar
  hinted: false,   // pediu dica fora do aquecimento
  rots: {},        // última rotação de cada peça
  selectedId: null,
  hoverCell: null,
  dragging: null,  // { id, source, startX, startY, active, ... }
  hint: null,      // jogada sugerida: { id, p } ou { id, p: null } para tirar da mala
  history: [],     // estados anteriores, para o Desfazer
  retagged: null   // peça que ganhou no Ten a propriedade da regra do dia
};

export const day = () => state.day;
export const ten = () => state.day.ten;
export const itemDef = id => day().items[id];

export function itemTags(id) {
  const tags = itemDef(id).tags;
  return state.retagged === id ? [...tags, RULE_TAGS[day().rule][0]] : tags;
}

export const isBase = id => !!itemDef(id).base;

export function isLocked(id) {
  return state.act === 'ki' && !!day().ki.locked?.includes(id);
}

export function getRot(id) {
  return state.placed[id]?.deg ?? state.rots[id] ?? 0;
}

// Peça sendo manipulada: a arrastada ou, sem arrasto, a selecionada.
export function heldId() {
  return state.dragging?.active ? state.dragging.id : state.selectedId;
}

export function stripLists(id) {
  for (const list of ['tray', 'pending', 'sacrificed']) {
    state[list] = state[list].filter(x => x !== id);
  }
}
