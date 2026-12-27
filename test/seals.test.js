import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { SEALS, recordDay } from '../js/album.js';
import { DAILIES } from '../js/daily-data.js';
import { dailyDay } from '../js/daily.js';
import { state } from '../js/state.js';
import { setupAct, setupTen, setPlaced, closeTen, takeOut, tripResult } from '../js/rules.js';

const FIRST_DAY = { first: true, streak: 1, countries: 1 };
const won = (extra = FIRST_DAY) => {
  const trip = { ...tripResult(), ...extra };
  return SEALS.filter(s => s.check(trip)).map(s => s.id);
};

// Joga o dia i com a solução ótima gravada; `drop` descarta uma peça no imprevisto.
function play(i, { empty = false, drop } = {}) {
  Object.assign(state, { day: dailyDay(i), rots: {}, hinted: false });
  setupAct('sho');
  if (!empty) setPlaced(state.day.sho.example);
  state.tray = [];
  setupTen();
  if (!empty) {
    setPlaced(state.day.ten.example);
    state.pending = [];
  }
  if (drop) takeOut(drop);
  closeTen();
}

test('cada selo tem um arquivo, e cada arquivo tem um selo', () => {
  const files = readdirSync(new URL('../img/badges/', import.meta.url)).map(f => f.replace('.webp', ''));
  assert.deepEqual(files.sort(), SEALS.map(s => s.id).sort());
});

test('mala vazia não ganha selo em dia nenhum', () => {
  DAILIES.forEach((d, i) => {
    play(i, { empty: true });
    assert.deepEqual(won(), [], d.date);
  });
});

test('todo selo do dia pode ser ganho no ano, e o ótimo sempre dá os três da perfeição', () => {
  const days = {};
  DAILIES.forEach((d, i) => {
    play(i);
    const ids = won();
    for (const id of ['g_perfect', 'g_first', 'g_zero']) assert.ok(ids.includes(id), `${d.date}: ${id}`);
    const cheapest = Object.keys(state.placed).filter(id => id !== 'new').sort((a, b) => state.day.items[a].value - state.day.items[b].value)[0];
    play(i, { drop: cheapest });
    const cut = won();
    assert.ok(!cut.includes('g_zero') && !cut.includes('g_perfect'), d.date);
    if (cut.includes('g_cut')) ids.push('g_cut');
    for (const id of ids) days[id] = (days[id] ?? 0) + 1;
  });
  for (const s of SEALS.filter(s => !s.once)) assert.ok(days[s.id] >= 12, `${s.id}: ${days[s.id] ?? 0} dias`);
  if (process.env.VER) console.log(days);
});

test('De Primeira: não vale com dica nem na segunda vez', () => {
  play(0);
  assert.ok(won().includes('g_first'));
  assert.ok(!won({ ...FIRST_DAY, first: false }).includes('g_first'));
  state.hinted = true;
  assert.ok(!won().includes('g_first'));
});

test('Modo Avião: laptop levado e descartado não ficou em casa', () => {
  const i = DAILIES.findIndex(d => d.pool.some(([o], k) => o === 'laptop' && 'p' + k in d.sho));
  play(i);
  assert.equal(tripResult().leftHome('laptop'), false);
  play(i, { drop: Object.keys(state.placed).find(id => state.day.items[id].object === 'laptop') });
  assert.equal(tripResult().leftHome('laptop'), false);
});

test('histórico: 7 dias seguidos e 25 países', () => {
  const days = {};
  const dayOf = i => dailyDay(i);
  let last;
  for (let i = 0; i < 6; i++) last = recordDay(dayOf(i), days);
  assert.deepEqual([last.first, last.streak], [true, 6]);
  assert.equal(recordDay(dayOf(5), days).first, false);
  assert.equal(recordDay(dayOf(5), days).streak, 6, 'refazer não soma dia');
  assert.equal(recordDay(dayOf(6), days).streak, 7);
  assert.equal(recordDay(dayOf(8), days).streak, 1, 'pulou um dia');
  play(0);
  assert.ok(won({ first: true, streak: 7, countries: 1 }).includes('g_week'));
  assert.ok(!won({ first: true, streak: 6, countries: 24 }).some(id => ['g_week', 'g_world'].includes(id)));
  assert.ok(won({ first: true, streak: 1, countries: 25 }).includes('g_world'));
  // O lote recomeça depois de um ano, mas a data continua andando.
  assert.equal(dailyDay(DAILIES.length).date, '2027-12-26');
  DAILIES.forEach((d, i) => assert.equal(dailyDay(i).date, d.date));
});
