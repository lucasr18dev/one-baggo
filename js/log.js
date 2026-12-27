// Resumo anônimo de cada partida, para a planilha de testes (tools/planilha.gs). Não aparece na tela.
import { state, day } from './state.js';
import { tripResult, blocker } from './rules.js';
import { load, save } from './album.js';

// Endereço do Apps Script, terminado em /exec. Vazio: nada é enviado.
const ENDPOINT = 'https://script.google.com/macros/s/AKfycbwgMwhQFatXNFLTi967rd1KzFdDRPqV1AQamfnLn3JKUS2ltygWTmriRmBwDx1cz8r-Dg/exec';

const KEY = 'baggit_log'; // { jogador, data, tentativa }
const newId = prefix => prefix + Math.random().toString(36).slice(2, 12);

let match = null;
let away = 0, leftAt = 0; // o tempo com o jogo fora da tela não conta
const clock = () => (performance.now() - away) / 1000;

export function logStart() {
  const { date } = day();
  const saved = load(KEY);
  const player = {
    jogador: saved?.jogador ?? newId('j'),
    data: date,
    tentativa: saved?.data === date ? saved.tentativa + 1 : 1
  };
  save(KEY, player);
  match = { id: newId('p'), player, phase: null, start: 0, seconds: {}, counts: {}, sends: 0 };
}

// Fases, em ordem: ki, sho, aviso (lendo o imprevisto), ten, fim.
export function logPhase(phase) {
  const now = clock();
  if (match.phase) match.seconds[match.phase] = now - match.start;
  Object.assign(match, { phase, start: now });
  if (phase === 'aviso') match.hit = blocker() || state.pending.length ? 1 : 0;
  if (phase === 'fim') send();
}

export function logCount(what) {
  const key = `${what}_${match.phase}`;
  match.counts[key] = (match.counts[key] ?? 0) + 1;
}

// Primeiro toque numa peça (ou na dica) depois de fechar o aviso.
export function logAction() {
  if (match.phase === 'ten') match.firstAction ??= clock() - match.start;
}

// As chaves são as colunas da planilha: mudou aqui, mude em tools/planilha.gs.
export function logRow() {
  const { phase, seconds, counts, firstAction, hit } = match;
  const d = day();
  const trip = phase === 'fim' ? tripResult() : null;
  const twisted = hit !== undefined;
  const round = s => s === undefined ? null : Math.round(s * 10) / 10;
  const time = name => round(name === phase ? clock() - match.start : seconds[name]);
  return {
    partida: match.id, envio: match.sends, ...match.player,
    viagem: d.id, regra: d.rule, ...d.log,
    parou_em: phase, pontos: trip?.points ?? null, melhor: d.best, estrelas: trip?.stars ?? null,
    s_ki: time('ki'), s_sho: time('sho'), s_aviso: time('aviso'), s_ten: time('ten'), s_hesitou: round(firstAction),
    atingido: hit ?? null, derrubadas: twisted ? state.displaced.length : null, descartadas: twisted ? state.sacrificed.length : null,
    desfazer_sho: counts.desfazer_sho ?? 0, desfazer_ten: counts.desfazer_ten ?? 0,
    bloqueios_sho: counts.bloqueios_sho ?? 0, bloqueios_ten: counts.bloqueios_ten ?? 0,
    dicas_sho: counts.dicas_sho ?? 0, dicas_ten: counts.dicas_ten ?? 0
  };
}

function send() {
  match.sends++;
  const row = JSON.stringify(logRow());
  // Jogando no computador de desenvolvimento, a linha só vai para o console.
  if (location.protocol !== 'https:') console.debug('log', row);
  else if (ENDPOINT) navigator.sendBeacon?.(ENDPOINT, row);
}

// Quem fecha o jogo no meio também conta. A planilha guarda só o último envio de cada partida.
export function initLog() {
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { away += performance.now() - leftAt; return; }
    leftAt = performance.now();
    if (match.phase !== 'fim') send();
  });
}
