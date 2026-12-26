import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DAYS } from '../js/days.js';
import { state } from '../js/state.js';
import { setupAct, setupTen, setPlaced, canPlace, evaluate, kiSolved, extrasCount, rotateCells } from '../js/rules.js';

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
