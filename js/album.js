// Selos da tela final, e a memória de quais a pessoa já ganhou e de que dias já jogou.
// `check` recebe a viagem terminada: tripResult() (rules.js) + recordDay() (aqui embaixo).
const good = t => t.stars >= 2;
const onDay = (t, rule, ...objects) => good(t) && t.rule === rule && objects.every(t.has);
const packed = (t, ...objects) => good(t) && objects.every(t.has);

export const SEALS = [
  // Pontuação e encaixe
  { id: 'g_perfect', title: 'Mala Perfeita',          desc: 'Fez a pontuação máxima do dia.',               check: t => t.points >= t.best },
  { id: 'g_first',   title: 'De Primeira',            desc: '3 estrelas na primeira tentativa, sem dica.',  check: t => t.stars === 3 && t.first && !t.hinted },
  { id: 'th_light',  title: 'Minimalista Shoestring', desc: '3 estrelas com até 5 itens.',                  check: t => t.stars === 3 && t.items <= 5 },
  { id: 'g_zero',    title: 'Mala Cirúrgica',         desc: '2 estrelas sem descartar nada.',               check: t => good(t) && !t.cuts },
  { id: 'g_cut',     title: 'Desapego Forçado',       desc: 'Descartou algo e ainda fez 2 estrelas.',       check: t => good(t) && t.cuts > 0 },
  { id: 'g_full',    title: 'Nem uma Meia',           desc: 'Terminou sem nenhum espaço vazio.',            check: t => t.free === 0 },
  { id: 'g_gram',    title: 'No Grama',               desc: 'Chegou exatamente ao limite de peso.',         check: t => t.rule === 'weight' && t.spare === 0 },
  { id: 'g_planb',   title: 'Plano B',                desc: 'O imprevisto tirou 3 itens, e todos voltaram.', check: t => t.displaced >= 3 && t.allBack },

  // O que foi na mala
  { id: 'tk_nomad',  title: 'Escritório Remoto',      desc: 'Laptop na mala e 2 estrelas.',                 check: t => packed(t, 'laptop') },
  { id: 'ls_analog', title: 'Modo Avião',             desc: 'Deixou o Laptop em casa e fez 2 estrelas.',    check: t => good(t) && t.leftHome('laptop') },
  { id: 'th_sun',    title: 'Pele Intacta',           desc: 'Protetor na mala e 2 estrelas.',               check: t => packed(t, 'lotion') },
  { id: 'th_reef',   title: 'Rei do Hostel',          desc: 'Sandália na mala e 2 estrelas.',               check: t => packed(t, 'sandal') },
  { id: 'pt_safe',   title: 'Médico de Refúgio',      desc: 'Curativos na mala e 2 estrelas.',              check: t => packed(t, 'kit') },
  { id: 'pt_nav',    title: 'Rota Técnica',           desc: 'Rádio/GPS, Câmera e 2 estrelas.',              check: t => packed(t, 'radio', 'camera') },
  { id: 'tk_shield', title: 'Parede de Tecido',       desc: 'Corta-Vento, Cube e 2 estrelas.',              check: t => packed(t, 'jacket', 'cube') },
  { id: 'pt_camp',   title: 'Café no Vento',          desc: 'Fogareiro, Garrafa e 2 estrelas.',             check: t => packed(t, 'stove', 'bottle') },
  { id: 'ls_zen',    title: 'Saguão em Paz',          desc: 'Fones em dia de acesso rápido e 2 estrelas.',  check: t => onDay(t, 'access', 'phones') },
  { id: 'pt_ice',    title: 'Olhos no Glaciar',       desc: 'Óculos em dia de frágeis e 2 estrelas.',       check: t => onDay(t, 'brace', 'glasses') },
  { id: 'th_sky',    title: 'Tomada de Cinema',       desc: 'Drone em dia de peso e 2 estrelas.',           check: t => onDay(t, 'weight', 'drone') },
  { id: 'tk_album',  title: 'Álbum de Rua',           desc: 'Câmera em dia de líquidos e 2 estrelas.',      check: t => onDay(t, 'liquid_elec', 'camera') },
  { id: 'tk_hydro',  title: 'Zero Vending',           desc: 'Garrafa e um eletrônico em dia de líquidos, com 2 estrelas.', check: t => onDay(t, 'liquid_elec', 'bottle') && t.elec },

  // Constância. `once`: depois de ganho continua valendo todo dia, então só aparece na estreia.
  { id: 'g_week',    title: 'Semana na Estrada',      desc: 'Jogou 7 dias seguidos.',                       check: t => t.streak >= 7, once: true },
  { id: 'g_world',   title: 'Volta ao Mundo',         desc: 'Passou por 25 países.',                        check: t => t.countries >= 25, once: true }
];

// Mesma chave do v04: não renomear, ou o álbum salvo se perde.
const ALBUM_KEY = 'onebag_grid_v4_seals';
const HISTORY_KEY = 'baggit_history'; // { '2026-12-27': 'jp' }: dias terminados e o país de cada um

export function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

const savedAlbum = load(ALBUM_KEY);
export const album = new Set(Array.isArray(savedAlbum) ? savedAlbum : []);
export const saveAlbum = () => save(ALBUM_KEY, [...album]);

const history = { ...load(HISTORY_KEY) };

// Anota o dia terminado e conta o que os selos de constância pedem.
export function recordDay({ date, flag }, days = history) {
  const first = !days[date];
  days[date] = flag;
  if (days === history) save(HISTORY_KEY, history);
  let streak = 0;
  for (let t = Date.parse(date); days[new Date(t).toISOString().slice(0, 10)]; t -= 864e5) streak++;
  return { first, streak, countries: new Set(Object.values(days)).size };
}

// O título já vem escrito no badge; o arquivo leva o id do selo.
export const sealHtml = s =>
  `<img src="img/badges/${s.id}.webp" alt="${s.title}" width="240" height="328"><span>${s.desc}</span>`;
