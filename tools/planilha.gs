/**
 * Recebe o log de js/log.js e grava uma linha por partida na aba "Partidas".
 * Não roda no jogo: cole em Extensões > Apps Script de uma planilha Google. Passos no README.
 *
 * @OnlyCurrentDoc
 */

// As chaves de logRow(), em js/log.js. `recebido` é a hora do Google.
const COLUMNS = [
  'partida', 'envio', 'jogador', 'data', 'tentativa', 'viagem', 'regra', 'seed', 'imprevisto', 'ingenuo',
  'parou_em', 'pontos', 'melhor', 'estrelas',
  's_ki', 's_sho', 's_aviso', 's_ten', 's_hesitou',
  'atingido', 'derrubadas', 'descartadas',
  'desfazer_sho', 'desfazer_ten', 'bloqueios_sho', 'bloqueios_ten', 'dicas_sho', 'dicas_ten',
  'recebido'
];

// Abra o endereço no navegador para conferir se a publicação funcionou.
function doGet() {
  return ContentService.createTextOutput('Baggit: log no ar.');
}

function doPost(e) {
  const reply = ContentService.createTextOutput('ok');
  const body = e.postData.contents;
  if (body.length > 2000) return reply;
  const data = JSON.parse(body);
  if (!/^p[a-z0-9]{1,12}$/.test(data.partida)) return reply;
  const row = COLUMNS.map(name => name === 'recebido' ? new Date() : clean(data[name]));

  const lock = LockService.getScriptLock(); // dois amigos terminando juntos
  lock.waitLock(20000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = book.getSheetByName('Partidas');
    if (!sheet) {
      sheet = book.insertSheet('Partidas');
      sheet.appendRow(COLUMNS);
      sheet.setFrozenRows(1);
    }
    // A mesma partida pode chegar várias vezes, até fora de ordem: vale o envio mais novo.
    const known = sheet.getRange(1, 1, sheet.getLastRow(), 2).getValues();
    const at = known.findIndex(([id]) => id === data.partida);
    if (at < 0) sheet.appendRow(row);
    else if (known[at][1] < data.envio) sheet.getRange(at + 1, 1, 1, row.length).setValues([row]);
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return reply;
}

// O endereço é público: texto de fora não pode virar fórmula.
function clean(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return value;
  const text = String(value).slice(0, 40);
  return /^[=+\-@']/.test(text) ? "'" + text : text;
}
