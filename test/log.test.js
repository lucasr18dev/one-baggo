import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { dailyDay } from '../js/daily.js';
import { state } from '../js/state.js';
import { setupAct, setupTen, setPlaced, closeTen } from '../js/rules.js';
import { logStart, logPhase, logCount, logAction, logRow } from '../js/log.js';

globalThis.location = { protocol: 'http:' }; // fora do https o log não envia nada

function begin(i) {
  Object.assign(state, { day: dailyDay(i), rots: {}, hinted: false });
  setupAct('sho');
  logStart();
  logPhase('sho');
}

// A planilha de mentira: só o que tools/planilha.gs usa.
function script() {
  const rows = [];
  const sheet = {
    appendRow: row => rows.push([...row]),
    setFrozenRows() {},
    getLastRow: () => rows.length,
    getRange: (r, c, h, w) => ({
      getValues: () => rows.slice(r - 1, r - 1 + h).map(row => row.slice(c - 1, c - 1 + w)),
      setValues: values => values.forEach((row, i) => { rows[r - 1 + i] = [...row]; })
    })
  };
  let made = false;
  const context = vm.createContext({
    ContentService: { createTextOutput: text => text },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    SpreadsheetApp: {
      flush() {},
      getActiveSpreadsheet: () => ({ getSheetByName: () => made ? sheet : null, insertSheet: () => { made = true; return sheet; } })
    }
  });
  vm.runInContext(readFileSync(new URL('../tools/planilha.gs', import.meta.url), 'utf8'), context);
  return { rows, post: data => context.doPost({ postData: { contents: JSON.stringify(data) } }) };
}

test('partida ótima: pontos, fases e contagens', () => {
  begin(1); // peso + corte do teto
  assert.equal(logRow().parou_em, 'sho');
  assert.equal(logRow().pontos, null);
  assert.equal(logRow().derrubadas, null);
  logCount('desfazer');
  setPlaced(state.day.sho.example);
  setupTen();
  logPhase('aviso');
  logAction(); // ainda lendo o aviso: não conta
  assert.equal(logRow().s_hesitou, null);
  logPhase('ten');
  logAction();
  closeTen();
  logPhase('fim');
  const row = logRow();
  assert.equal(row.pontos, row.melhor);
  assert.equal(row.estrelas, 3);
  assert.deepEqual([row.regra, row.imprevisto, row.ingenuo, row.seed], ['weight', 'limit', 155, 1000118]);
  assert.deepEqual([row.desfazer_sho, row.desfazer_ten], [1, 0]);
  assert.equal(row.atingido, 0, 'a mala ótima já cabia no teto novo');
  assert.equal(typeof row.s_hesitou, 'number');
});

test('teto que cai numa mala cheia conta como atingido, mesmo sem derrubar nada', () => {
  begin(1);
  const { items, sho } = state.day;
  let weight = 0;
  for (const id of sho.tray) {
    if (weight > 31) break;
    state.placed[id] = { r: 0, c: 0, deg: 0 };
    weight += items[id].weight;
  }
  state.deadCells = []; // a posição não importa aqui, só o peso
  setupTen();
  logPhase('aviso');
  assert.deepEqual([logRow().atingido, logRow().derrubadas], [1, 0]);
});

test('planilha: colunas iguais às do log, uma linha por partida, vale o envio mais novo', () => {
  begin(0);
  const { rows, post } = script();
  const row = logRow();
  post({ ...row, envio: 1, parou_em: 'ten' });
  assert.deepEqual([...rows[0]].sort(), [...Object.keys(row), 'recebido'].sort());
  const col = name => rows[0].indexOf(name);
  post({ ...row, envio: 3, parou_em: 'fim' });
  post({ ...row, envio: 2, parou_em: 'ten' }); // chegou atrasado
  assert.equal(rows.length, 2);
  assert.equal(rows[1][col('parou_em')], 'fim');
  post({ ...row, partida: 'poutra', viagem: '=IMPORTXML("x")' });
  assert.equal(rows[2][col('viagem')], `'=IMPORTXML("x")`);
  post({ partida: '=1+1' });
  assert.equal(rows.length, 3);
});
