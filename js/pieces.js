// Banco fixo do desafio diário. O gerador (tools/gerar.js) grava só as chaves: renomear uma exige gerar o lote de novo.

// Sem espelhar: L e J, S e Z são peças diferentes.
export const SHAPES = {
  I2: [[0,0],[0,1]],
  I3: [[0,0],[0,1],[0,2]],
  V3: [[0,0],[0,1],[1,0]],
  I4: [[0,0],[0,1],[0,2],[0,3]],
  O4: [[0,0],[0,1],[1,0],[1,1]],
  T4: [[0,0],[0,1],[0,2],[1,1]],
  S4: [[0,1],[0,2],[1,0],[1,1]],
  Z4: [[0,0],[0,1],[1,1],[1,2]],
  L4: [[0,0],[1,0],[2,0],[2,1]],
  J4: [[0,1],[1,1],[2,0],[2,1]],
  P5: [[0,0],[0,1],[1,0],[1,1],[2,0]],
  Q5: [[0,0],[0,1],[1,0],[1,1],[2,1]],
  U5: [[0,0],[0,2],[1,0],[1,1],[1,2]],
  T5: [[0,0],[0,1],[0,2],[1,1],[2,1]],
  V5: [[0,0],[1,0],[2,0],[2,1],[2,2]],
  W5: [[0,0],[1,0],[1,1],[2,1],[2,2]],
  L5: [[0,0],[1,0],[2,0],[3,0],[3,1]],
  J5: [[0,1],[1,1],[2,1],[3,0],[3,1]],
  R6: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]]
};

// Do menor para o maior: o gerador dá as formas maiores aos objetos maiores.
export const OBJECTS = {
  pill:     { name:'Remédios',     icon:'pill',              tags:['access'] },
  passport: { name:'Passaporte',   icon:'book-user',         tags:['access'] },
  docs:     { name:'Documentos',   icon:'wallet',            tags:['access'] },
  plug:     { name:'Adaptador',    icon:'plug',              tags:['access', 'elec'] },
  glasses:  { name:'Óculos',       icon:'glasses',           tags:['fragile'] },
  glove:    { name:'Luvas',        icon:'hand',              tags:[] },
  power:    { name:'Powerbank',    icon:'battery-full',      tags:['elec'] },
  lotion:   { name:'Protetor',     icon:'tube-lotion',       tags:['liquid'] },
  book:     { name:'Livro',        icon:'book',              tags:[] },
  lens:     { name:'Lente',        icon:'aperture',          tags:['fragile'] },
  scarf:    { name:'Cachecol',     icon:'snowflake',         tags:[] },
  kit:      { name:'Curativos',    icon:'briefcase-medical', tags:[] },
  bottle:   { name:'Garrafa',      icon:'milk',              tags:['liquid'] },
  phones:   { name:'Fones',        icon:'headphones',        tags:['access', 'elec'] },
  wash:     { name:'Nécessaire',   icon:'toothbrush',        tags:['liquid'] },
  camera:   { name:'Câmera',       icon:'camera',            tags:['elec', 'fragile'] },
  radio:    { name:'Rádio/GPS',    icon:'satellite-dish',    tags:['elec', 'fragile'] },
  sandal:   { name:'Sandália',     icon:'footprints',        tags:[] },
  stove:    { name:'Fogareiro',    icon:'flame',             tags:[] },
  umbrella: { name:'Guarda-chuva', icon:'umbrella',          tags:['liquid', 'access'] },
  pillow:   { name:'Travesseiro',  icon:'feather',           tags:[] },
  shirt:    { name:'Roupas',       icon:'shirt',             tags:[] },
  jacket:   { name:'Corta-Vento',  icon:'jacket',            tags:[] },
  drone:    { name:'Drone',        icon:'drone',             tags:['elec', 'fragile'] },
  cube:     { name:'Cube',         icon:'package',           tags:[] },
  laptop:   { name:'Laptop',       icon:'laptop',            tags:['elec', 'fragile'] }
};

// Propriedades que valem em cada regra; as outras não existem naquele dia.
export const RULE_TAGS = { liquid_elec: ['liquid', 'elec'], brace: ['fragile'], access: ['access'], weight: [] };
