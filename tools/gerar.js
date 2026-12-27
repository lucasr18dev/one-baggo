// Gera o lote de desafios diários: npm run gerar [dias]. Mesma data, mesmo desafio.
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { ARCHETYPES } from '../js/archetypes.js';
import { SHAPES, OBJECTS, RULE_TAGS } from '../js/pieces.js';
import { DAILY_START } from '../js/clock.js';
import { DISCARD_TAX, rotateCells } from '../js/rules.js';
import { makeGrid, connected, best, pack, worth } from './solver.js';

const AREA = [24, 40]; // acima de 7×6 a célula fica menor que o dedo no celular
const TENSION = ['V3', 'T4', 'S4', 'Z4', 'L4', 'J4', 'U5', 'T5', 'W5'];
const EASY = ['I2', 'I2', 'I3', 'V3', 'O4', 'L4', 'J4', 'I4'];
const BAIT = ['V5', 'W5', 'T5', 'L5', 'J5', 'P5', 'Q5', 'R6'];
const HOLES = ['I3', 'V3', 'I4', 'O4', 'L4', 'J4', 'T4', 'S4', 'Z4', 'P5', 'Q5', 'R6'];
const NEW = ['O4', 'T4', 'S4', 'Z4', 'L4', 'J4', 'P5', 'Q5', 'T5', 'V5']; // menor que isso, cabe sem custar pontos

function random(seed) { // mulberry32
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const deadEnds = grid => grid.near.filter(n => n.length < 2).length;
const sound = grid => grid.list.length > 0 && connected(grid) && deadEnds(grid) <= 2;

// Retângulo base com 1 a 3 cortes ou abas, espelhados em ~60% dos dias.
function bagShape(rnd) {
  const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const rows = int(5, 6), cols = int(6, 7);
  const mirror = rnd() < .6 ? (rnd() < .7 ? 'h' : 'v') : '';
  const live = Array.from({ length: rows }, () => Array(cols).fill(true));
  const paint = (r, c, h, w, on) => {
    for (let i = r; i < r + h; i++) for (let j = c; j < c + w; j++) {
      const spots = [[i, j]];
      if (mirror === 'h') spots.push([i, cols - 1 - j]);
      if (mirror === 'v') spots.push([rows - 1 - i, j]);
      for (const [y, x] of spots) if (live[y]?.[x] !== undefined) live[y][x] = on;
    }
  };
  if (rnd() < .3) { // corpo mais baixo com uma aba saindo por cima
    paint(0, 0, 1, cols, false);
    paint(0, int(0, cols - 3), 1, int(2, 3), true);
  }
  for (let n = int(1, 3); n > 0; n--) {
    const h = int(1, 2), w = int(1, 2);
    if (rnd() < .75) paint(rnd() < .5 ? 0 : rows - h, rnd() < .5 ? 0 : cols - w, h, w, false); // canto
    else paint(int(1, rows - h - 1), int(1, cols - w - 1), h, w, false); // furo
  }
  const used = (line) => line.some(Boolean);
  const keepCols = live[0].map((_, c) => used(live.map(row => row[c])));
  return live.filter(used).map(row => row.filter((_, c) => keepCols[c]));
}

function buildPool(rnd, area, rule, taken) {
  const pick = list => list[Math.floor(rnd() * list.length)];
  const relevant = RULE_TAGS[rule];
  const names = Object.keys(OBJECTS).filter(n => OBJECTS[n].icon !== taken); // sem dois ícones iguais no dia
  const tagIn = name => OBJECTS[name].tags.find(t => relevant.includes(t));
  const shuffled = names.map(n => [rnd(), n]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

  const size = 10 + Math.floor(rnd() * 6);
  const hard = Math.round(size * .35), bait = size > 11 ? 3 : 2;
  const roles = [...Array(hard).fill(TENSION), ...Array(bait).fill(BAIT), ...Array(size - hard - bait).fill(EASY)];
  const shapes = roles.map(list => ({ list, shape: pick(list) }));
  const total = shapes.reduce((sum, s) => sum + SHAPES[s.shape].length, 0);
  if (total < area * 1.35 || total > area * 1.75) return null;

  // Peça de tensão leva a propriedade que a regra do dia vigia; as outras são neutras.
  const tagged = shuffled.filter(tagIn), plain = shuffled.filter(n => !tagIn(n));
  let mine = tagged.slice(0, hard);
  if (rule === 'liquid_elec') {
    const of = t => shuffled.filter(n => tagIn(n) === t);
    mine = [...of('liquid').slice(0, hard >> 1), ...of('elec').slice(0, hard - (hard >> 1))];
  }
  if (rule === 'weight') mine = plain.splice(0, hard);
  const rest = plain.slice(0, size - mine.length);
  if (mine.length < hard || rest.length < size - hard) return null;

  const bySize = group => group.sort((a, b) => SHAPES[a.shape].length - SHAPES[b.shape].length);
  const byName = group => group.sort((a, b) => names.indexOf(a) - names.indexOf(b));
  const match = (group, objects) => {
    byName(objects);
    return bySize(group).map(({ list, shape }, i) => {
      const cells = SHAPES[shape];
      const box = d => Math.max(...cells.map(c => c[d])) + 1;
      const awkward = 1 - cells.length / (box(0) * box(1));
      // Quanto mais chata de encaixar, mais paga por célula; ±20% por dia para a ordem não virar receita.
      const rate = (.8 + awkward) * (list === TENSION ? 1.3 : list === BAIT ? 1.15 : 1) * (.8 + rnd() * .4);
      const heavy = list === TENSION ? 2.2 + rnd() * .8 : 1 + rnd() * .6;
      return {
        object: objects[i], shape, cells, tag: tagIn(objects[i]),
        value: 5 * Math.max(1, Math.round(cells.length * rate * 1.5)), // múltiplo de 5: a taxa de 1/5 dá sempre inteiro
        weight: rule === 'weight' ? Math.round(cells.length * heavy) : 0
      };
    });
  };
  const pool = [...match(shapes.filter(s => s.list === TENSION), mine), ...match(shapes.filter(s => s.list !== TENSION), rest)];
  pool.forEach((p, i) => { p.id = 'p' + i; });

  return pool;
}

function makeHole(rnd, bag, cells, g1) {
  const pick = list => list[Math.floor(rnd() * list.length)];
  const [r0, c0] = pick(cells);
  const hole = rotateCells(SHAPES[pick(HOLES)], pick([0, 90, 180, 270])).map(([r, c]) => [r + r0, c + c0]);
  const share = hole.length / cells.length;
  if (hole.some(([r, c]) => !bag[r]?.[c]) || share < .1 || share > .2) return null;
  const grid = makeGrid(cells.filter(([r, c]) => !hole.some(h => h[0] === r && h[1] === c)));
  if (!sound(grid)) return null;
  const newEdges = grid.list.filter((c, i) => grid.edge[i] && !g1.edge[g1.at.get(c[0] * 100 + c[1])]).length;
  return newEdges < 2 ? null : { hole, grid };
}

// Um sorteio completo. Devolve o desafio, ou null se algum filtro de qualidade reprovar.
function attempt(seed, { id: trip, rule, effect, item }) {
  const rnd = random(seed);
  const pick = list => list[Math.floor(rnd() * list.length)];

  const bag = bagShape(rnd);
  const cells = bag.flatMap((row, r) => row.flatMap((on, c) => on ? [[r, c]] : []));
  const g1 = makeGrid(cells);
  if (cells.length < AREA[0] || cells.length > AREA[1] || cells.length === bag.length * bag[0].length || !sound(g1)) return null;
  const pool = buildPool(rnd, cells.length, rule, item?.icon);
  if (!pool) return null;
  const maxWeight = rule === 'weight' ? Math.round(cells.length * 1.5) : undefined;

  // Mudar a propriedade de uma peça só embaralha a mala; perder espaço junto é o que cobra de quem a encheu.
  let hole, spawn, limit, retag, g2 = g1, must = [], after = pool;
  if (effect === 'hole' || effect === 'retag') {
    const made = makeHole(rnd, bag, cells, g1);
    if (!made) return null;
    ({ hole, grid: g2 } = made);
  }
  if (effect === 'spawn') {
    const shape = pick(NEW);
    const weight = rule === 'weight' ? Math.round(SHAPES[shape].length * 1.5) : 0;
    spawn = [shape, weight];
    must = [{ id: 'new', cells: SHAPES[shape], tag: item.tag, value: 0, weight }];
  }
  if (effect === 'limit') limit = Math.round(maxWeight * (.7 + rnd() * .12));
  if (effect === 'retag') {
    const target = pick(pool.filter(p => !p.tag && p.cells.length > 2));
    if (!target) return null;
    retag = target.id;
    after = pool.map(p => p === target ? { ...p, tag: RULE_TAGS[rule][0] } : p);
  }
  const then = { rule, maxWeight: limit ?? maxWeight, must };
  const before = pieces => pool.filter(p => pieces.some(q => q.id === p.id));

  // De trás para a frente: o ótimo do fim é o teto do desafio inteiro, porque levar só ele não paga descarte.
  const end = best(after, g2, { ...then, want: 3 });
  if (!end || end.ways < 3) return null;
  // Se o ótimo do fim também cabe na mala inicial, o teto é alcançável e a prova está completa.
  // E o imprevisto tem que mexer nessa mala. O teto de peso não move peças: quem o cobra é o filtro da ganância.
  let tries = 0;
  const breaks = (grid, fixed) => pack([...must, ...end.pieces], grid, rule, { fixed }) === null;
  const stirred = fixed => tries++ > 200 ? undefined : breaks(g2, fixed) && (!retag || breaks(g1, fixed));
  const start = pack(before(end.pieces), g1, rule, effect === 'limit' ? {} : { accept: stirred });
  if (!start) return null;

  // Quem enche a mala sem pensar no imprevisto termina, mas longe das 3 estrelas.
  const greedy = best(pool, g1, { rule, maxWeight });
  const left = greedy && best(after.filter(p => greedy.pieces.some(q => q.id === p.id)), g2, then);
  if (!left) return null;
  const survived = left.value - DISCARD_TAX * (greedy.value - left.value);
  if (survived > end.value * .85) return null;

  return {
    trip, seed, mask: bag.map(row => row.map(on => on ? '#' : '.').join('')), hole, spawn, limit, retag, maxWeight,
    pool: pool.map(p => [p.object, p.shape, p.value, ...(rule === 'weight' ? [p.weight] : [])]),
    best: worth(end.pieces), greedy: [greedy.value, survived], sho: start, ten: end.layout
  };
}

// A regra muda todo dia; dentro de cada regra, as viagens seguem a ordem de archetypes.js.
const RULES = [...new Set(ARCHETYPES.map(a => a.rule))];
export function tripOf(index) {
  const trips = ARCHETYPES.filter(a => a.rule === RULES[index % RULES.length]);
  const turn = Math.floor(index / RULES.length);
  return { trip: trips[turn % trips.length], visit: Math.floor(turn / trips.length) };
}

export function generate(index) {
  const date = new Date(Date.parse(DAILY_START) + index * 864e5).toISOString().slice(0, 10);
  const { trip, visit } = tripOf(index);
  for (let n = 0; ; n++) {
    const day = attempt(index * 1e6 + n, trip);
    if (day) return { day: { date, visit, ...day }, tries: n + 1 };
  }
}

// Cada dia não depende dos outros: metade dos núcleos puxa dias de uma fila comum e o resultado é o mesmo.
if (!isMainThread) {
  if (workerData?.queue) for (let i; (i = Atomics.add(workerData.queue, 0, 1)) < workerData.count;) parentPort.postMessage([i, generate(i)]);
} else if (process.argv[1]?.endsWith('gerar.js')) {
  const count = Number(process.argv[2] ?? 365);
  const queue = new Int32Array(new SharedArrayBuffer(4));
  const days = [];
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() >> 1) }, () => new Promise((done, fail) => {
    new Worker(new URL(import.meta.url), { workerData: { queue, count } })
      .on('message', ([i, { day, tries }]) => {
        days[i] = day;
        console.log(`${day.date} ${day.trip}: ótimo ${day.best}, ganância ${day.greedy[1]}, ${tries} tentativas`);
      }).on('error', fail).on('exit', done);
  })));
  writeFileSync(new URL('../js/daily-data.js', import.meta.url),
    `// Gerado por tools/gerar.js. Não edite à mão: rode npm run gerar.\nexport const DAILIES = [\n${days.map(d => '  ' + JSON.stringify(d)).join(',\n')}\n];\n`);
}
