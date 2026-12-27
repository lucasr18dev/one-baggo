// O dia do jogo é o de Brasília, pela hora do servidor. O relógio do aparelho não entra na conta.
export const BRASILIA = 'America/Sao_Paulo';
export const TOKYO = 'Asia/Tokyo'; // só no botão escondido dos créditos
export const DAILY_START = '2026-12-26'; // data do primeiro desafio do lote

// Todo servidor web carimba a hora no cabeçalho Date, inclusive o GitHub Pages: não precisa de API de terceiros.
export async function serverNow() {
  const res = await fetch('./', { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(8000) });
  const now = Date.parse(res.headers.get('Date') ?? '');
  if (Number.isNaN(now)) throw new Error('resposta sem hora');
  return new Date(now);
}

// '2026-12-27'. O sueco é o formato de data que já sai em ano-mês-dia.
export const gameDay = (now, timeZone = BRASILIA) => now.toLocaleDateString('sv-SE', { timeZone });

// 'HH:MM:SS' até a meia-noite; o último segundo do dia é 00:00:00.
export function untilReset(now, timeZone = BRASILIA) {
  const time = now.toLocaleTimeString('sv-SE', { timeZone });
  return new Date(864e5 - 1000 - Date.parse(`1970-01-01T${time}Z`)).toISOString().slice(11, 19);
}

// Quantos dias se passaram desde o primeiro desafio.
export const dailyIndex = day => Math.max(0, (Date.parse(day) - Date.parse(DAILY_START)) / 864e5);
