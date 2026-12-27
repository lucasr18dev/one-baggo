// Selos da tela final, e a memória de quais a pessoa já ganhou.
export const SEALS = [
  { id: 'g_zero', title: 'Mala Cirúrgica',   desc: 'Atravessou o perrengue (Ten) com 0 cortes.', check: cuts => cuts.length === 0 },
  { id: 'g_cut',  title: 'Desapego Forçado', desc: 'Sacrificou algo querido pra fechar o zíper.', check: cuts => cuts.length > 0 }
];

// Mesma chave do v04: não renomear, ou o álbum salvo se perde.
const STORAGE_KEY = 'onebag_grid_v4_seals';

export const album = loadAlbum();

function loadAlbum() {
  try {
    const arr = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return new Set(Array.isArray(arr) ? arr : []);
  } catch {
    return new Set();
  }
}

export function saveAlbum() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...album]));
  } catch {}
}

// O título já vem escrito no badge; o arquivo leva o id do selo.
export const sealHtml = s =>
  `<img src="img/badges/${s.id}.webp" alt="${s.title}" width="240" height="328"><span>${s.desc}</span>`;
