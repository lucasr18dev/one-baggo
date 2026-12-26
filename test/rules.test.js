import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { DAYS, GLOBAL_SEALS } from '../js/days.js';
import { state } from '../js/state.js';
import { TAGS } from '../js/art.js';
import { ICONS } from '../js/icons.js';
import { PHOTOS } from '../js/scenes.js';
import {
  setupAct, setupTen, setPlaced, canPlace, evaluate, kiSolved, extrasCount, rotateCells,
  pickTen, dailyTrip, closeTen, place, takeOut, rotate, canRotate, undo, nearestFit, fitCovering, blocker, suggestMove
} from '../js/rules.js';

function assertFits() {
  for (const [id, p] of Object.entries(state.placed)) assert.ok(canPlace(id, p), `${id} não cabe`);
}

function startTen(dayIdx, tenIdx, layout = DAYS[dayIdx].sho.example) {
  Object.assign(state, { dayIdx, tenIdx });
  setupAct('sho');
  setPlaced(layout);
  state.tray = [];
  setupTen();
}

DAYS.forEach((d, i) => {
  test(`${d.id}: Ki começa sem solução e o exemplo resolve`, () => {
    state.dayIdx = i;
    setupAct('ki');
    assertFits();
    assert.equal(kiSolved(), false);
    setPlaced(d.ki.example);
    assertFits();
    assert.equal(kiSolved(), true);
  });

  test(`${d.id}: exemplo do Sho fecha a mala com todos os extras`, () => {
    setupAct('sho');
    assertFits();
    assert.equal(blocker(), null);
    setPlaced(d.sho.example);
    assertFits();
    assert.equal(extrasCount(), d.sho.tray.length);
    assert.equal(evaluate().rulesOk, true);
  });

  d.tens.forEach((ten, t) => test(`${d.id}/${ten.id}: exemplo do Ten resolve o imprevisto`, () => {
    startTen(i, t);
    const { umb, luva, ...shoBase } = d.items;
    setPlaced(ten.example);
    assertFits();
    assert.equal(evaluate().rulesOk, true);
    const must = [...Object.keys(shoBase).filter(id => d.items[id].base), ...(ten.spawn ?? [])];
    for (const id of must) assert.ok(state.placed[id], `${id} é obrigatório`);
  }));
});

test('desafio diário: muda à meia-noite local e passa por todos os imprevistos', () => {
  const at = (d, h) => JSON.stringify(dailyTrip(new Date(2026, 11, d, h)));
  assert.equal(at(26, 0), at(26, 23));
  assert.deepEqual(dailyTrip(new Date(2026, 11, 26)), { dayIdx: 0, tenIdx: 0 });
  assert.deepEqual(dailyTrip(new Date(2026, 11, 27)), { dayIdx: 1, tenIdx: 0 });
  assert.deepEqual(dailyTrip(new Date(2020, 0, 1)), { dayIdx: 0, tenIdx: 0 });
  const days = new Set(Array.from({ length: 8 }, (_, i) => at(26 + i, 12)));
  assert.equal(days.size, DAYS.reduce((sum, d) => sum + d.tens.length, 0));
});

test('sorteio do imprevisto respeita os pesos', () => {
  const [a, b] = DAYS[0].tens;
  assert.deepEqual([a.odds, b.odds], [55, 45]);
  assert.deepEqual([0, 0.549, 0.551, 0.9999].map(roll => pickTen(DAYS[0].tens, roll)), [0, 0, 1, 1]);
});

test('bloqueio derruba só as peças atingidas; extra não trava e vira corte', () => {
  state.dayIdx = 2;
  state.tenIdx = 0;
  setupAct('sho');
  setPlaced({ lente: [0, 4, 0], shell: [2, 1, 0], fleece: [4, 2, 0] });
  setupTen();
  assert.deepEqual(state.pending, ['shell']);
  assert.deepEqual(Object.keys(state.placed), ['lente', 'fleece']);
  assert.equal(canPlace('shell', { r: 2, c: 1, deg: 0 }), false);
  assert.equal(canPlace('shell', { r: 0, c: 0, deg: 0 }), false, 'a célula fixa continua bloqueada');
  assert.equal(blocker(), null);
  closeTen();
  assert.deepEqual(state.sacrificed, ['shell']);
});

test('peso cai, zíper novo vale e a peça obrigatória nova trava a saída', () => {
  startTen(1, 0);
  assert.equal(state.maxWeight, 41);
  assert.deepEqual(blocker(), { kind: 'rule' });
  startTen(1, 1);
  assert.equal(state.maxWeight, 52);
  startTen(3, 0, { pass: [4, 4, 0], casaco: [2, 2, 0] });
  assert.deepEqual([...evaluate().accessFail], ['casaco']);
  startTen(0, 0);
  assert.deepEqual(blocker(), { kind: 'missing', id: 'umb' });
});

test('canPlace recusa sobreposição e saída da grade', () => {
  state.dayIdx = 0;
  setupAct('ki');
  assert.equal(canPlace('power', { r: 1, c: 1, deg: 0 }), false);
  assert.equal(canPlace('power', { r: 0, c: 3, deg: 0 }), false);
  assert.equal(canPlace('power', { r: 0, c: 3, deg: 90 }), true);
});

test('quatro giros devolvem a forma original', () => {
  const l = [[0, 0], [0, 1], [1, 0]];
  assert.deepEqual(rotateCells(l, 90), [[0, 1], [1, 1], [0, 0]]);
  assert.deepEqual(rotateCells(rotateCells(l, 270), 90), l);
});

function followHints(done) {
  for (let i = 0; i < 30 && !done(); i++) {
    const move = suggestMove();
    assert.ok(move, 'sem dica com o ato em aberto');
    assert.ok(move.p ? place(move.id, move.p) : takeOut(move.id));
  }
  assert.ok(done(), 'as dicas não chegaram ao fim');
}

DAYS.forEach((d, i) => d.tens.forEach((ten, t) => {
  test(`${d.id}/${ten.id}: seguir só as dicas resolve Ki, Sho e Ten`, () => {
    Object.assign(state, { dayIdx: i, tenIdx: t });
    setupAct('ki');
    followHints(kiSolved);
    setupAct('sho');
    for (let n = 0, move; n < 20 && (move = suggestMove()); n++) assert.ok(place(move.id, move.p));
    assert.equal(blocker(), null);
    assert.ok(extrasCount() >= 3, 'as dicas do Sho levam poucos extras');
    setupTen();
    followHints(() => !blocker());
  });

  test(`${d.id}/${ten.id}: dicas também resolvem o Ten a partir da mala cheia`, () => {
    startTen(i, t);
    followHints(() => !blocker());
  });
}));

test('obrigatório não sai da mala antes do Ten', () => {
  state.dayIdx = 0;
  setupAct('sho');
  assert.equal(takeOut('wash'), false);
  assert.ok(state.placed.wash);
  assert.equal(state.history.length, 0);
});

test('no Ten, obrigatório volta a pendente e extra fica para trás', () => {
  startTen(0, 0);
  takeOut('wash');
  takeOut('cam');
  assert.deepEqual(state.pending, ['umb', 'wash']);
  assert.deepEqual(state.sacrificed, ['cam']);
});

test('desfazer volta encaixe, giro e retirada', () => {
  state.dayIdx = 0;
  setupAct('sho');
  state.rots = {};
  const before = structuredClone(state.placed);
  assert.equal(undo(), false);
  rotate('cam');
  place('cam', { r: 0, c: 0, deg: 90 });
  takeOut('cam');
  undo(); undo(); undo();
  assert.deepEqual(state.placed, before);
  assert.equal(state.rots.cam ?? 0, 0);
  assert.ok(state.tray.includes('cam'));
});

test('encaixe magnético e giro na borda', () => {
  state.dayIdx = 0;
  setupAct('ki');
  assert.deepEqual(nearestFit('wash', 0.4, -0.3), { r: 0, c: 0, deg: 0 });
  assert.equal(nearestFit('wash', 9, 9), null);
  setPlaced({ wash: [1, 3, 0] });
  assert.equal(rotate('wash'), true);
  assert.deepEqual(state.placed.wash, { r: 1, c: 2, deg: 90 });
  setPlaced({ wash: [0, 0, 0] });
  assert.deepEqual(fitCovering('wash', { r: 3, c: 3 }), { r: 2, c: 3, deg: 0 });
  assert.equal(canRotate('power'), true);
  assert.equal(canRotate('wash'), false, 'peça fixa');
  state.dayIdx = 3;
  assert.equal(canRotate('casaco'), false, 'peça quadrada');
});

test('todo selo tem o badge em img/badges', () => {
  for (const s of [...DAYS.flatMap(d => d.seals), ...GLOBAL_SEALS]) {
    assert.ok(existsSync(new URL(`../img/badges/${s.id}.webp`, import.meta.url)), s.id);
  }
});

test('todo ícone usado existe em js/icons.js', () => {
  const defs = DAYS.flatMap(d => [...Object.values(d.items), ...d.seals]);
  const names = [...defs, ...GLOBAL_SEALS, ...Object.values(TAGS)].map(x => x.icon);
  for (const name of names) assert.ok(ICONS[name], name);
});

test('todo dia tem cena, e toda foto existe em img/scenes', () => {
  for (const d of DAYS) assert.ok(PHOTOS[d.id], d.id);
  for (const src of Object.values(PHOTOS)) assert.ok(existsSync(new URL('../' + src, import.meta.url)), src);
});
