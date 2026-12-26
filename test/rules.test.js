import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAYS } from '../js/days.js';
import { state } from '../js/state.js';
import {
  setupAct, setupTen, setPlaced, canPlace, evaluate, kiSolved, extrasCount, rotateCells,
  place, takeOut, rotate, canRotate, undo, nearestFit, fitCovering, blocker, suggestMove
} from '../js/rules.js';

function assertFits() {
  for (const [id, p] of Object.entries(state.placed)) assert.ok(canPlace(id, p), `${id} não cabe`);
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

  test(`${d.id}: exemplo do Sho fecha a mala`, () => {
    setupAct('sho');
    assertFits();
    setPlaced(d.sho.example);
    assertFits();
    assert.ok(extrasCount() >= 3);
    assert.equal(evaluate().rulesOk, true);
  });

  test(`${d.id}: exemplo do Ten resolve a reviravolta`, () => {
    setupAct('sho');
    setPlaced(d.sho.example);
    setupTen();
    setPlaced(d.ten.example);
    assertFits();
    assert.equal(evaluate().rulesOk, true);
    const base = Object.keys(d.items).filter(id => d.items[id].base);
    for (const id of base) assert.ok(state.placed[id], `${id} é obrigatório`);
  });
});

test('rasgo do dia 3 ejeta só as peças atingidas', () => {
  state.dayIdx = 2;
  setupAct('sho');
  setPlaced({ lente: [0, 0, 0], shell: [2, 2, 0], fleece: [4, 0, 0] });
  setupTen();
  assert.deepEqual(state.pending, ['shell']);
  assert.deepEqual(Object.keys(state.placed), ['lente', 'fleece']);
  assert.equal(canPlace('shell', { r: 2, c: 2, deg: 0 }), false);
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

DAYS.forEach((d, i) => {
  test(`${d.id}: seguir só as dicas resolve Ki, Sho e Ten`, () => {
    state.dayIdx = i;
    setupAct('ki');
    followHints(kiSolved);
    setupAct('sho');
    followHints(() => !blocker());
    setupTen();
    followHints(() => !blocker());
  });

  test(`${d.id}: dicas também resolvem o Ten a partir da mala cheia do exemplo`, () => {
    state.dayIdx = i;
    setupAct('sho');
    setPlaced(d.sho.example);
    setupTen();
    followHints(() => !blocker());
  });
});

test('mala sem item obrigatório não fecha', () => {
  state.dayIdx = 0;
  setupAct('sho');
  setPlaced(DAYS[0].sho.example);
  state.tray = [];
  assert.equal(blocker(), null);
  takeOut('wash');
  assert.deepEqual(blocker(), { kind: 'missing', id: 'wash' });
});

test('no Ten, obrigatório volta a pendente e extra fica para trás', () => {
  state.dayIdx = 0;
  setupAct('sho');
  setPlaced(DAYS[0].sho.example);
  setupTen();
  takeOut('wash');
  takeOut('cam');
  assert.deepEqual(state.pending, ['umb', 'wash']);
  assert.deepEqual(state.sacrificed, ['cam']);
});

test('desfazer volta encaixe, giro e retirada', () => {
  state.dayIdx = 0;
  setupAct('sho');
  const before = structuredClone(state.placed);
  assert.equal(undo(), false);
  rotate('cam');
  place('cam', { r: 0, c: 0, deg: 90 });
  takeOut('wash');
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
  assert.equal(canRotate('wash'), true);
  assert.equal(canRotate('jacket'), false);
});
