// Monta o dia que o jogo joga: o desafio gravado pelo gerador + a viagem da pool + o aquecimento da regra.
import { WARMUPS } from './warmups.js';
import { SHAPES, OBJECTS, RULE_TAGS } from './pieces.js';
import { ARCHETYPES } from './archetypes.js';
import { DAILIES } from './daily-data.js';
import { fmtKg } from './art.js';
import { DAILY_START } from './clock.js';

const RETAG = { liquid_elec: 'agora é líquido', access: 'agora precisa tocar uma borda' };
const lost = data => `${data.hole.length} células somem da mala.`;
const EFFECTS = {
  hole: lost,
  spawn: (data, items) => `Entra um item obrigatório: ${items.new.name}.`,
  limit: data => `O teto de peso cai de ${fmtKg(data.maxWeight)} para ${fmtKg(data.limit)}.`,
  retag: (data, items, rule) => `${items[data.retag].name}: ${RETAG[rule]}. ${lost(data)}`
};

export function dailyDay(index) {
  // shortcut: acabou o lote, recomeça do primeiro; rode `npm run gerar` antes disso.
  const data = DAILIES[index % DAILIES.length];
  const trip = ARCHETYPES.find(a => a.id === data.trip);
  const warmup = WARMUPS[trip.rule];
  const places = Object.entries(trip.places);
  const [city, flag] = places[data.visit % places.length];
  const relevant = RULE_TAGS[trip.rule];

  const items = { ...warmup.items };
  const tray = data.pool.map(([object, shape, value, weight], i) => {
    const { tags, ...look } = OBJECTS[object];
    items['p' + i] = { ...look, object, cells: SHAPES[shape], value, weight, tags: tags.filter(t => relevant.includes(t)) };
    return 'p' + i;
  });
  if (data.spawn) {
    const [shape, weight] = data.spawn;
    const { tag, ...look } = trip.item;
    items.new = { ...look, cells: SHAPES[shape], weight, tags: tag ? [tag] : [], base: true };
  }

  const dead = data.mask.flatMap((row, r) => [...row].flatMap((ch, c) => ch === '#' ? [] : [[r, c]]));
  const effect = EFFECTS[trip.effect](data, items, trip.rule);

  return {
    id: trip.id, name: trip.name, city, flag, items, best: data.best,
    date: new Date(Date.parse(DAILY_START) + index * 864e5).toISOString().slice(0, 10), // e não data.date, que se repete quando o lote recomeça
    label: `${data.date.slice(8)}/${data.date.slice(5, 7)}`,
    rule: trip.rule, ruleText: warmup.ruleText, ki: warmup.ki,
    sho: { rows: data.mask.length, cols: data.mask[0].length, dead, maxWeight: data.maxWeight, init: {}, tray, example: data.sho },
    ten: { name: trip.twist, story: trip.story, effect,
      spawn: data.spawn ? ['new'] : [], dead: data.hole, retag: data.retag, maxWeight: data.limit, example: data.ten },
    log: { seed: data.seed, imprevisto: trip.effect, ingenuo: data.greedy[1] } // só para log.js
  };
}
