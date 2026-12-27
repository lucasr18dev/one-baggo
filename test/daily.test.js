import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ARCHETYPES, TRIP_PHOTOS } from '../js/archetypes.js';
import { ICONS } from '../js/icons.js';
import { mainHue } from '../js/flags.js';
import { DAILIES } from '../js/daily-data.js';
import { dailyDay } from '../js/daily.js';
import { state } from '../js/state.js';
import {
  setupAct, setupTen, setPlaced, canPlace, evaluate, blocker, place, takeOut, suggestMove,
  closeTen, score, stars, starGoal
} from '../js/rules.js';
import { makeGrid, connected, best } from '../tools/solver.js';
import { generate, tripOf } from '../tools/gerar.js';

function open(i, act = 'sho') {
  Object.assign(state, { day: dailyDay(i), rots: {} });
  setupAct(act);
}

const liveCells = () => Array.from({ length: state.rows * state.cols }, (_, i) => [Math.floor(i / state.cols), i % state.cols])
  .filter(([r, c]) => !state.deadCells.some(d => d[0] === r && d[1] === c));

function legal(id, p) {
  if (!canPlace(id, p)) return false;
  return evaluate({ ...state.placed, [id]: p }).rulesOk;
}

function assertValid(label) {
  for (const [id, p] of Object.entries(state.placed)) assert.ok(canPlace(id, p), `${label}: ${id} não cabe`);
  assert.equal(evaluate().rulesOk, true, `${label}: quebra a regra`);
}

test('a pool de viagens está bem preenchida', () => {
  assert.equal(new Set(ARCHETYPES.map(a => a.id)).size, ARCHETYPES.length);
  const places = ARCHETYPES.flatMap(a => Object.keys(a.places));
  assert.equal(new Set(places).size, places.length, 'lugar repetido');
  for (const a of ARCHETYPES) {
    assert.ok(a.name && a.twist && a.story && places.length, a.id);
    assert.ok(Object.values(a.places).every(code => /^[a-z]{2}$/.test(code)), `${a.id}: código de país`);
    assert.ok({ hole: true, spawn: !!a.item, limit: a.rule === 'weight', retag: ['liquid_elec', 'access'].includes(a.rule) }[a.effect], `${a.id}: ${a.effect} não vale em ${a.rule}`);
    if (a.item) assert.ok(ICONS[a.item.icon], `${a.id}: falta o ícone ${a.item.icon}`);
  }
  for (const key of Object.keys(TRIP_PHOTOS)) assert.ok(places.includes(key) || ARCHETYPES.some(a => a.id === key), `foto sem viagem: ${key}`);
});

test('a cor da tela sai da bandeira', () => {
  const paint = (...parts) => parts.flatMap(([n, ...rgb]) => Array(n).fill([...rgb, 255]).flat());
  assert.equal(mainHue(paint([9, 255, 255, 255], [2, 216, 0, 39])), 349);            // Japão: só o vermelho conta
  assert.equal(mainHue(paint([6, 216, 0, 39], [4, 0, 150, 0])), 120);                 // Portugal: o verde ganha do vermelho
  assert.equal(mainHue(paint([5, 255, 255, 255], [5, 0, 0, 0])), null);
});

test('todo desafio do lote é válido pelas regras do próprio jogo', () => {
  DAILIES.forEach((data, i) => {
    const { trip, visit } = tripOf(i);
    assert.deepEqual([data.trip, data.visit], [trip.id, visit], `${data.date}: a pool mudou, rode npm run gerar`);
    open(i);
    assert.equal(state.day.rule, trip.rule);
    for (const [field, effects] of Object.entries({ hole: ['hole', 'retag'], spawn: ['spawn'], limit: ['limit'], retag: ['retag'] }))
      assert.equal(field in data, effects.includes(trip.effect), `${data.date}: ${field} não combina com ${trip.effect}`);
    const { best, sho, ten, items } = state.day;
    const g1 = makeGrid(liveCells());
    const poolArea = sho.tray.reduce((sum, id) => sum + items[id].cells.length, 0);
    assert.ok(g1.list.length >= 24 && g1.list.length <= 48 && connected(g1), data.date);
    assert.ok(sho.tray.length >= 10 && sho.tray.length <= 15, data.date);
    assert.ok(poolArea >= g1.list.length * 1.35 && poolArea <= g1.list.length * 1.75, data.date);
    assert.equal(new Set(data.pool.map(p => p[0])).size, data.pool.length, `${data.date}: objeto repetido`);

    // A solução guardada passa nos dois atos, perde peças de lugar no imprevisto e vale o ótimo.
    setPlaced(sho.example);
    state.tray = sho.tray.filter(id => !state.placed[id]);
    assertValid(`${data.date} Sho`);
    setupTen();
    if (trip.effect === 'spawn') assert.ok(liveCells().every(([r, c]) => [0, 90, 180, 270].every(deg => !legal('new', { r, c, deg }))), `${data.date}: a peça nova já cabia`);
    else if (trip.effect !== 'limit') assert.ok(state.pending.length, `${data.date}: o imprevisto não mexe em nada`);
    assert.ok(connected(makeGrid(liveCells())), data.date);
    setPlaced(ten.example);
    state.pending = [];
    assertValid(`${data.date} Ten`);
    assert.equal(blocker(), null);
    assert.deepEqual(Object.keys(state.placed).filter(id => id !== 'new').sort(), Object.keys(sho.example).sort());
    assert.equal(score(), best);
    assert.equal(stars(score(), state.day), 3);
    assert.ok(stars(data.greedy[1], state.day) < 3, `${data.date}: ganância não pode dar 3 estrelas`);
  });
});

test('seguir só as dicas sempre termina o desafio', () => {
  for (let i = 0; i < 40; i++) {
    open(i);
    for (let n = 0, move; n < 30 && (move = suggestMove()); n++) assert.ok(move.p ? place(move.id, move.p) : takeOut(move.id));
    assert.equal(blocker(), null);
    setupTen();
    let n = 0;
    for (; blocker() && n < 40; n++) {
      const move = suggestMove();
      assert.ok(move.p ? place(move.id, move.p) : takeOut(move.id));
    }
    assert.equal(blocker(), null, `${DAILIES[i].date}: as dicas não resolvem`);
  }
});

test('pontos: descarte custa um quinto e o que ficou em casa não conta', () => {
  open(0);
  const [a, b, c] = state.day.sho.tray;
  const value = id => state.day.items[id].value;
  state.placed = { [a]: {}, [b]: {} };
  state.tray = [c];
  assert.equal(score(), value(a) + value(b));
  state.act = 'ten';
  state.placed = { [a]: {} };
  state.pending = [b];
  assert.equal(score(), value(a) - value(b) / 5);
  closeTen();
  assert.equal(score(), value(a) - value(b) / 5);
  assert.equal(starGoal(0, { best: 100 }), 60);
  assert.deepEqual([59, 60, 83, 95].map(p => stars(p, { best: 100 })), [0, 1, 2, 3]);
});

// Confere o solver contra força bruta escrita de outro jeito, usando o validador do jogo.
test('o solver acha o mesmo ótimo que a força bruta', () => {
  const mask = ['###', '#.#', '###', '##.'];
  const cells = mask.flatMap((row, r) => [...row].flatMap((ch, c) => ch === '#' ? [[r, c]] : []));
  const dead = mask.flatMap((row, r) => [...row].flatMap((ch, c) => ch === '#' ? [] : [[r, c]]));
  const shapes = [[[0, 0], [0, 1]], [[0, 0], [0, 1], [1, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1]]];
  const tags = { liquid_elec: ['liquid', 'elec', 'liquid', undefined, 'elec'], brace: ['fragile', 'fragile', undefined, undefined, 'fragile'],
    access: ['access', undefined, 'access', 'access', undefined], weight: [] };
  for (const rule of Object.keys(tags)) {
    const pool = shapes.map((s, i) => ({ id: 'p' + i, cells: s, tag: tags[rule][i], value: [15, 20, 25, 30, 10][i], weight: [3, 4, 5, 6, 2][i] }));
    const maxWeight = rule === 'weight' ? 13 : Infinity;
    state.day = { rule, items: Object.fromEntries(pool.map(p => [p.id, { ...p, tags: p.tag ? [p.tag] : [] }])), sho: { dead } };
    Object.assign(state, { act: 'sho', rows: 4, cols: 3, deadCells: dead, maxWeight, placed: {}, retagged: null });
    let top = 0;
    (function walk(i, value) {
      if (i === pool.length) { if (value > top && evaluate().rulesOk) top = value; return; }
      walk(i + 1, value);
      for (const deg of i % 2 ? [0, 90, 180, 270] : [0, 90]) for (const [r, c] of cells.flatMap(([r, c]) => [[r, c], [r, c - 1]])) {
        const p = { r, c, deg };
        if (c < 0 || !canPlace('p' + i, p)) continue;
        state.placed['p' + i] = p;
        walk(i + 1, value + pool[i].value);
        delete state.placed['p' + i];
      }
    })(0, 0);
    assert.equal(best(pool, makeGrid(cells), { rule, maxWeight }).value, top, rule);
  }
});

test('o lote salvo é o que o gerador produz hoje', () => {
  for (const i of [0, 1, 2, 3]) assert.deepEqual(JSON.parse(JSON.stringify(generate(i).day)), DAILIES[i]);
});
