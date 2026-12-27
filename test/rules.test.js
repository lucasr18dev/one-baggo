import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { WARMUPS } from '../js/warmups.js';
import { OBJECTS } from '../js/pieces.js';
import { TRIP_PHOTOS } from '../js/archetypes.js';
import { SEALS } from '../js/album.js';
import { state } from '../js/state.js';
import { TAGS } from '../js/art.js';
import { ICONS } from '../js/icons.js';
import { TOKYO, serverNow, gameDay, untilReset, dailyIndex } from '../js/clock.js';
import {
  setupAct, setupTen, setPlaced, canPlace, evaluate, kiSolved, rotateCells,
  closeTen, place, takeOut, rotate, canRotate, undo, nearestFit, fitCovering, blocker, suggestMove
} from '../js/rules.js';

// Uma mala pequena, escrita à mão, para as mecânicas que não dependem do sorteio.
const ITEMS = {
  cam:   { name: 'Câmera', cells: [[0,0],[0,1],[1,0]],       weight: 7, tags: ['elec'] },
  shell: { name: 'Anorak', cells: [[0,0],[0,1],[0,2],[1,1]], weight: 9, tags: [] },
  coat:  { name: 'Casaco', cells: [[0,0],[0,1],[1,0],[1,1]], weight: 8, tags: [] },
  new:   { name: 'Rede',   cells: [[0,0],[0,1]],             weight: 3, tags: [], base: true }
};

function open(rule, ten = {}) {
  state.day = { rule, items: ITEMS, ten, sho: { rows: 5, cols: 6, maxWeight: 52, dead: [[0,0],[3,5],[4,5]], init: {}, tray: ['cam', 'shell', 'coat'] } };
  state.rots = {};
  setupAct('sho');
}

function startTen(rule, ten, layout) {
  open(rule, ten);
  setPlaced(layout);
  state.tray = [];
  setupTen();
}

function warmUp(rule) {
  Object.assign(state, { day: { rule, ...WARMUPS[rule] }, rots: {} });
  setupAct('ki');
}

function assertFits() {
  for (const [id, p] of Object.entries(state.placed)) assert.ok(canPlace(id, p), `${id} não cabe`);
}

for (const [rule, { ki }] of Object.entries(WARMUPS)) {
  test(`${rule}: aquecimento começa sem solução, e o exemplo e as dicas resolvem`, () => {
    warmUp(rule);
    assertFits();
    assert.equal(kiSolved(), false);
    setPlaced(ki.example);
    assertFits();
    assert.equal(kiSolved(), true);

    warmUp(rule);
    for (let i = 0; i < 30 && !kiSolved(); i++) {
      const move = suggestMove();
      assert.ok(move.p ? place(move.id, move.p) : takeOut(move.id));
    }
    assert.equal(kiSolved(), true, 'as dicas não chegaram ao fim');
  });
}

test('desafio diário: muda à meia-noite de Brasília, em qualquer fuso', () => {
  assert.equal(gameDay(new Date('2026-12-28T02:59:59Z')), '2026-12-27');
  assert.equal(gameDay(new Date('2026-12-28T03:00:00Z')), '2026-12-28');
  assert.deepEqual(['2026-12-28T02:59:59Z', '2026-12-28T03:00:00Z', '2026-12-27T14:23:36Z'].map(t => untilReset(new Date(t))), ['00:00:00', '23:59:59', '12:36:23']);
  const noon = new Date('2026-12-27T15:00:00Z'); // meio-dia em Brasília já é o dia seguinte em Tóquio
  assert.deepEqual([gameDay(noon), gameDay(noon, TOKYO), untilReset(noon, TOKYO)], ['2026-12-27', '2026-12-28', '23:59:59']);
  assert.deepEqual(['2026-12-26', '2026-12-27', '2027-12-26', '2020-01-01'].map(dailyIndex), [0, 1, 365, 0]);
});

test('a hora vem do servidor, e resposta sem hora é erro', async t => {
  const reply = headers => t.mock.method(globalThis, 'fetch', async () => new Response(null, { headers }));
  reply({ Date: 'Sun, 27 Dec 2026 14:23:36 GMT' });
  assert.equal((await serverNow()).toISOString(), '2026-12-27T14:23:36.000Z');
  reply({});
  await assert.rejects(serverNow());
});

test('bloqueio derruba só as peças atingidas; a que sobra não trava e vira corte', () => {
  startTen('brace', { dead: [[2,2],[2,3]] }, { cam: [0,4,0], shell: [2,1,0] });
  assert.deepEqual(state.pending, ['shell']);
  assert.deepEqual(Object.keys(state.placed), ['cam']);
  assert.equal(canPlace('shell', { r: 2, c: 1, deg: 0 }), false);
  assert.equal(canPlace('shell', { r: 0, c: 0, deg: 0 }), false, 'a célula fixa continua bloqueada');
  assert.equal(blocker(), null);
  closeTen();
  assert.deepEqual(state.sacrificed, ['shell']);
});

test('peso cai, zíper novo vale e a peça obrigatória nova trava a saída', () => {
  startTen('weight', { maxWeight: 12 }, { cam: [0,4,0], shell: [2,1,0] });
  assert.equal(state.maxWeight, 12);
  assert.deepEqual(blocker(), { kind: 'rule' });
  startTen('weight', {}, { cam: [0,4,0] });
  assert.equal(state.maxWeight, 52);
  startTen('access', { retag: 'coat' }, { coat: [1,2,0] });
  assert.deepEqual([...evaluate().accessFail], ['coat']);
  startTen('liquid_elec', { spawn: ['new'] }, { cam: [0,4,0] });
  assert.deepEqual(blocker(), { kind: 'missing', id: 'new' });
});

test('canPlace recusa sobreposição e saída da grade', () => {
  warmUp('liquid_elec');
  assert.equal(canPlace('power', { r: 1, c: 1, deg: 0 }), false);
  assert.equal(canPlace('power', { r: 0, c: 3, deg: 0 }), false);
  assert.equal(canPlace('power', { r: 0, c: 3, deg: 90 }), true);
});

test('quatro giros devolvem a forma original', () => {
  const l = [[0, 0], [0, 1], [1, 0]];
  assert.deepEqual(rotateCells(l, 90), [[0, 1], [1, 1], [0, 0]]);
  assert.deepEqual(rotateCells(rotateCells(l, 270), 90), l);
});

test('no Ten, obrigatório volta a pendente e o resto fica para trás', () => {
  startTen('liquid_elec', { spawn: ['new'] }, { cam: [0,4,0] });
  place('new', { r: 2, c: 0, deg: 0 });
  takeOut('new');
  takeOut('cam');
  assert.deepEqual(state.pending, ['new']);
  assert.deepEqual(state.sacrificed, ['cam']);
});

test('desfazer volta encaixe, giro e retirada', () => {
  open('liquid_elec');
  assert.equal(undo(), false);
  rotate('cam');
  place('cam', { r: 1, c: 0, deg: 90 });
  takeOut('cam');
  undo(); undo(); undo();
  assert.deepEqual(state.placed, {});
  assert.equal(state.rots.cam ?? 0, 0);
  assert.ok(state.tray.includes('cam'));
});

test('encaixe magnético e giro na borda', () => {
  warmUp('liquid_elec');
  assert.deepEqual(nearestFit('wash', 0.4, -0.3), { r: 0, c: 0, deg: 0 });
  assert.equal(nearestFit('wash', 9, 9), null);
  setPlaced({ wash: [1, 3, 0] });
  assert.equal(rotate('wash'), true);
  assert.deepEqual(state.placed.wash, { r: 1, c: 2, deg: 90 });
  setPlaced({ wash: [0, 0, 0] });
  assert.deepEqual(fitCovering('wash', { r: 3, c: 3 }), { r: 2, c: 3, deg: 0 });
  assert.equal(canRotate('power'), true);
  assert.equal(canRotate('wash'), false, 'peça fixa');
  open('access');
  assert.equal(canRotate('coat'), false, 'peça quadrada');
});

test('todo selo, foto e ícone usado existe', () => {
  const files = [...SEALS.map(s => `img/badges/${s.id}.webp`), ...Object.values(TRIP_PHOTOS)];
  for (const file of files) assert.ok(existsSync(new URL('../' + file, import.meta.url)), file);
  const items = [...Object.values(OBJECTS), ...Object.values(WARMUPS).flatMap(w => Object.values(w.items)), ...Object.values(TAGS)];
  for (const { icon } of items) assert.ok(ICONS[icon], icon);
});
