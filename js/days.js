// ki.need: peças que precisam estar na grade, com a regra do dia cumprida, para passar do Ki.
export const DAYS = [
  {
    id: 'd1',
    city: 'Tóquio',
    title: 'Dia 1 · Tóquio · Sob chuva',
    rule: 'liquid_elec',
    ruleText: 'Líquido e eletrônico não podem se encostar',
    items: {
      wash:   { id:'wash',   name:'Nécessaire',    icon:'pouch',  cells:[[0,0],[1,0]],                         tags:['liquid'], base:true },
      power:  { id:'power',  name:'Powerbank',     icon:'battery',cells:[[0,0],[0,1]],                         tags:['elec'],   base:true },
      umb:    { id:'umb',    name:'Guarda-chuva',  icon:'umb',    cells:[[0,0],[0,1],[0,2],[0,3]],             tags:['liquid'], base:true, ten:true },
      laptop: { id:'laptop', name:'Laptop 14"',    icon:'laptop', cells:[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]], tags:['elec'] },
      cam:    { id:'cam',    name:'Câmera',        icon:'cam',    cells:[[0,0],[0,1],[1,0]],                   tags:['elec'] },
      bottle: { id:'bottle', name:'Garrafa',       icon:'bottle', cells:[[0,0],[1,0]],                         tags:['liquid'] },
      jacket: { id:'jacket', name:'Capa de Chuva', icon:'coat',   cells:[[0,0],[0,1],[1,0],[1,1]],             tags:[] },
      cube:   { id:'cube',   name:'Cube Roupas',   icon:'cube',   cells:[[0,0],[0,1],[0,2]],                   tags:[] },
      book:   { id:'book',   name:'Livro',         icon:'book',   cells:[[0,0],[0,1]],                         tags:[] }
    },
    ki: {
      rows: 4, cols: 4,
      hint: 'Arraste um dos itens para longe e pare a faísca.',
      need: ['wash', 'power'],
      init: { wash:[1,1,0], power:[1,2,0] },
      example: { wash:[0,0,0], power:[2,2,0] },
      tray: []
    },
    sho: {
      rows: 5, cols: 6,
      init: { power:[0,3,0], wash:[3,2,90] },
      tray: ['laptop','cam','bottle','jacket','cube','book'],
      example: { laptop:[0,0,0], cam:[0,3,0], power:[0,5,90], cube:[2,0,0], book:[2,4,0], jacket:[3,0,0], wash:[3,2,90], bottle:[3,4,90] }
    },
    ten: {
      type: 'force_insert',
      headline: 'A chuva virou temporal',
      text: 'O Guarda-chuva precisa entrar na mala agora.',
      todo: 'Encaixe o Guarda-chuva. Se faltar espaço, deixe algo para trás.',
      spawn: ['umb'],
      example: { laptop:[0,0,0], cam:[0,3,0], power:[0,5,90], cube:[2,0,0], book:[2,4,0], jacket:[3,0,0], wash:[3,2,90], bottle:[3,4,90], umb:[4,2,0] }
    },
    seals: [
      { id:'d1_album',    kind:'bag', icon:'cam',    title:'Álbum de Viagem',      desc:'Cada viela molhada virou enquadramento.',              phrase:'fotografou cada reflexo no asfalto',        check: c => c.has('cam') },
      { id:'d1_office',   kind:'bag', icon:'laptop', title:'Escritório Ambulante', desc:'Trabalhou num café apertado ouvindo a chuva.',        phrase:'abriu o laptop no primeiro café seco',      check: c => c.has('laptop') },
      { id:'d1_analog',   kind:'bag', icon:'book',   title:'Modo Analógico',       desc:'Trocou a tela por páginas e chá quente.',             phrase:'desconectou de tudo entre capítulos',       check: c => c.has('book') && !c.has('laptop') },
      { id:'d1_storm',    kind:'bag', icon:'umb',    title:'Pronto pra Tempestade',desc:'Atravessou o temporal seco e hidratado.',             phrase:'enfrentou a chuva sem perder o passo',      check: c => c.has('jacket') && c.has('bottle') },
      { id:'d1_surgical', kind:'end', icon:'check',  title:'Mala Cirúrgica',       desc:'Encaixou o guarda-chuva sem largar nada.',            check: c => c.cuts.length === 0 },
      { id:'d1_cut',      kind:'end', icon:'cut',    title:'Desapego Forçado',     desc:'Deixou algo no caminho para fechar o zíper.',         check: c => c.cuts.length > 0 }
    ]
  },
  {
    id: 'd2',
    city: 'Lisboa',
    title: 'Dia 2 · Lisboa · Voo low-cost',
    rule: 'weight',
    ruleText: 'A mala tem limite de peso',
    items: {
      pass:      { id:'pass',      name:'Passaporte', icon:'pass',   cells:[[0,0],[0,1]],                         weight:4,  tags:[], base:true },
      laptop:    { id:'laptop',    name:'Laptop',     icon:'laptop', cells:[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]], weight:16, tags:[], base:true },
      boots:     { id:'boots',     name:'Bota',       icon:'boot',   cells:[[0,0],[0,1],[1,0],[1,1]],             weight:16, tags:[] },
      cam:       { id:'cam',       name:'Câmera',     icon:'cam',    cells:[[0,0],[0,1],[1,0]],                   weight:9,  tags:[] },
      bottle:    { id:'bottle',    name:'Garrafa',    icon:'bottle', cells:[[0,0],[1,0]],                         weight:7,  tags:[] },
      book:      { id:'book',      name:'Livro',      icon:'book',   cells:[[0,0],[0,1]],                         weight:6,  tags:[] },
      tee:       { id:'tee',       name:'Camisetas',  icon:'coat',   cells:[[0,0],[0,1],[0,2]],                   weight:5,  tags:[] },
      sung:      { id:'sung',      name:'Óculos',     icon:'sung',   cells:[[0,0],[0,1]],                         weight:4,  tags:[] },
      extra_bad: { id:'extra_bad', name:'Bota Extra', icon:'boot',   cells:[[0,0],[0,1],[1,0],[1,1]],             weight:18, tags:[] },
      adapt_ok:  { id:'adapt_ok',  name:'Adaptador',  icon:'plug',   cells:[[0,0],[0,1]],                         weight:6,  tags:[] }
    },
    ki: {
      rows: 4, cols: 4, maxWeight: 30,
      hint: 'Pesou demais. Troque a Bota Extra pelo Adaptador.',
      need: ['laptop', 'adapt_ok'],
      locked: ['laptop'],
      init: { laptop:[0,0,0], extra_bad:[2,0,0] },
      example: { laptop:[0,0,0], adapt_ok:[2,0,0] },
      tray: ['adapt_ok']
    },
    sho: {
      rows: 5, cols: 5, maxWeight: 50,
      init: { laptop:[0,0,0], pass:[0,3,0] },
      tray: ['boots','cam','bottle','book','tee','sung'],
      example: { laptop:[0,0,0], pass:[0,3,0], boots:[2,0,0], cam:[2,2,0], tee:[4,0,0] }
    },
    ten: {
      type: 'shrink_weight',
      newMaxWeight: 38,
      headline: 'A franquia encolheu',
      text: 'A companhia baixou o limite de 5,0 kg para 3,8 kg.',
      todo: 'O limite agora é 3,8 kg. Escolha o que fica para trás.',
      example: { laptop:[0,0,0], pass:[0,3,0], book:[2,0,0], tee:[3,0,0], sung:[4,0,0] }
    },
    seals: [
      { id:'d2_boots',    kind:'bag', icon:'boot',    title:'Pé de Chumbo',     desc:'Não largou a bota nem diante da balança.',            phrase:'subiu as ladeiras de bota mesmo no limite', check: c => c.has('boots') },
      { id:'d2_minimal',  kind:'bag', icon:'feather', title:'Minimalista Raiz', desc:'Passou pela fila sorrindo com folga na balança.',     phrase:'passou rindo pelo medidor de bagagem',      check: c => !c.has('boots') && !c.has('cam') && c.extrasCount >= 1 },
      { id:'d2_cam',      kind:'bag', icon:'cam',     title:'Álbum Leve',       desc:'Registrou cada azulejo sem pesar nas costas.',        phrase:'levou a câmera para os mirantes',           check: c => c.has('cam') },
      { id:'d2_sun',      kind:'bag', icon:'sung',    title:'Sol & Pausa',      desc:'Livro no mirante, óculos no rosto e zero pressa.',    phrase:'parou para ler de frente para o rio',       check: c => c.has('sung') && c.has('book') },
      { id:'d2_surgical', kind:'end', icon:'check',   title:'Mala Cirúrgica',   desc:'A balança piscou verde sem nenhum corte.',             check: c => c.cuts.length === 0 },
      { id:'d2_cut',      kind:'end', icon:'cut',     title:'Desapego Forçado', desc:'A franquia levou pelo menos um item embora.',         check: c => c.cuts.length > 0 }
    ]
  },
  {
    id: 'd3',
    city: 'Patagônia',
    title: 'Dia 3 · Patagônia · Montanha',
    rule: 'brace',
    ruleText: 'Frágil precisa de 2 apoios: borda ou outra peça',
    items: {
      lente:  { id:'lente',  name:'Lente',      icon:'lens',  cells:[[0,0],[0,1],[1,0]],       tags:['fragile'], base:true },
      fleece: { id:'fleece', name:'Fleece',     icon:'cube',  cells:[[0,0],[0,1],[0,2]],       tags:[],          base:true },
      radio:  { id:'radio',  name:'GPS / Rádio',icon:'radio', cells:[[0,0],[0,1],[1,1]],       tags:['fragile'] },
      sung:   { id:'sung',   name:'Óculos',     icon:'sung',  cells:[[0,0],[0,1]],             tags:['fragile'] },
      shell:  { id:'shell',  name:'Cortavento', icon:'coat',  cells:[[0,0],[0,1],[1,0],[1,1]], tags:[] },
      cantil: { id:'cantil', name:'Cantil',     icon:'bottle',cells:[[0,0],[1,0],[2,0]],       tags:[] },
      stove:  { id:'stove',  name:'Fogareiro',  icon:'flame', cells:[[0,0],[0,1],[1,0]],       tags:[] },
      kit:    { id:'kit',    name:'Curativos',  icon:'kit',   cells:[[0,0],[0,1]],             tags:[] }
    },
    ki: {
      rows: 4, cols: 4,
      hint: 'A Lente está solta. Leve-a para um canto da mala.',
      need: ['lente'],
      init: { lente:[1,1,0] },
      example: { lente:[0,0,0] },
      tray: ['fleece']
    },
    sho: {
      rows: 5, cols: 6,
      init: { lente:[0,0,0], fleece:[4,0,0] },
      tray: ['radio','sung','shell','cantil','stove','kit'],
      example: { lente:[0,0,0], sung:[0,2,0], radio:[0,4,0], fleece:[1,2,0], shell:[2,0,0], kit:[4,0,0], cantil:[4,2,90], stove:[2,4,0] }
    },
    ten: {
      type: 'dead_zone',
      deadCells: [[2,2],[2,3],[3,2],[3,3]],
      headline: 'A mochila rasgou',
      text: 'O centro não segura mais nada, mas a beira do rasgo ainda serve de apoio.',
      todo: 'Refaça a mala em volta do rasgo.',
      example: { lente:[0,0,0], sung:[0,2,0], radio:[0,4,0], fleece:[1,2,0], shell:[2,0,0], kit:[4,0,0], cantil:[4,2,90], stove:[2,4,0] }
    },
    seals: [
      { id:'d3_camp',     kind:'bag', icon:'flame',   title:'Acampamento Improvisado', desc:'Café quente no vento gelado, longe do abrigo.',     phrase:'ferveu água no meio da trilha',              check: c => c.has('stove') && c.has('cantil') },
      { id:'d3_tech',     kind:'bag', icon:'compass', title:'Rota Técnica',            desc:'Sinal garantido onde o mapa comum já desistiu.',    phrase:'manteve o rumo mesmo sem sinal',             check: c => c.has('radio') },
      { id:'d3_wind',     kind:'bag', icon:'wind',    title:'Pronto pro Vento',        desc:'Rajada de frente, jaqueta fechada e passo firme.',  phrase:'encarou o vento sem recuar',                 check: c => c.has('sung') && c.has('shell') },
      { id:'d3_light',    kind:'bag', icon:'kit',     title:'Caminhada Leve',          desc:'Menos ferro nas costas, mais cuidado nos pés.',     phrase:'escolheu velocidade e cuidado na subida',    check: c => c.has('kit') && !c.has('stove') },
      { id:'d3_surgical', kind:'end', icon:'check',   title:'Mala Cirúrgica',          desc:'Contornou o rasgo sem perder equipamento.',         check: c => c.cuts.length === 0 },
      { id:'d3_cut',      kind:'end', icon:'cut',     title:'Desapego Forçado',        desc:'Precisou alívio rápido depois do rasgo.',           check: c => c.cuts.length > 0 }
    ]
  },
  {
    id: 'd4',
    city: 'Escala',
    title: 'Dia 4 · Escala Curta · Aeroporto',
    rule: 'access',
    ruleText: 'Item com zíper precisa tocar a borda da mala',
    items: {
      pass:   { id:'pass',   name:'Passaporte', icon:'pass',   cells:[[0,0],[0,1]],                         tags:['access'], base:true },
      casaco: { id:'casaco', name:'Casaco',     icon:'coat',   cells:[[0,0],[0,1],[1,0],[1,1]],             tags:[],         base:true },
      laptop: { id:'laptop', name:'Laptop',     icon:'laptop', cells:[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]], tags:[] },
      meds:   { id:'meds',   name:'Remédios',   icon:'meds',   cells:[[0,0],[0,1]],                         tags:['access'] },
      fones:  { id:'fones',  name:'Fones',      icon:'phones', cells:[[0,0],[1,0],[2,0]],                   tags:['access'] },
      power:  { id:'power',  name:'Powerbank',  icon:'battery',cells:[[0,0],[0,1],[1,0]],                   tags:['access'] },
      tenis:  { id:'tenis',  name:'Tênis',      icon:'boot',   cells:[[0,0],[0,1],[1,0],[1,1]],             tags:[] },
      livro:  { id:'livro',  name:'Livro',      icon:'book',   cells:[[0,0],[0,1]],                         tags:[] }
    },
    ki: {
      rows: 4, cols: 4,
      hint: 'Leve o Passaporte até a borda, à mão no zíper.',
      need: ['pass'],
      init: { pass:[1,1,0] },
      example: { pass:[0,1,0] },
      tray: []
    },
    sho: {
      rows: 5, cols: 6,
      init: { pass:[0,0,0], casaco:[1,2,0] },
      tray: ['laptop','meds','fones','power','tenis','livro'],
      example: { pass:[0,0,0], meds:[0,2,0], fones:[0,5,0], casaco:[1,2,0], power:[3,0,0], tenis:[3,4,0], livro:[1,0,90] }
    },
    ten: {
      type: 'retag_access',
      retagId: 'casaco',
      headline: 'Inspeção na conexão',
      text: 'Vão pedir o Casaco. Ele ganhou zíper e precisa ficar na borda.',
      todo: 'Leve o Casaco até a borda da mala.',
      example: { pass:[0,0,0], meds:[0,2,0], fones:[0,5,0], casaco:[1,0,0], laptop:[1,2,0], power:[3,0,0], tenis:[3,2,0], livro:[3,4,0] }
    },
    seals: [
      { id:'d4_lounge',   kind:'bag', icon:'phones', title:'Saguão em Paz',             desc:'Derrotou o tédio do portão de embarque.',           phrase:'ignorou o barulho do saguão em paz',         check: c => c.has('fones') && c.has('livro') },
      { id:'d4_connect',  kind:'bag', icon:'battery',title:'Sobrevivente de Conexão',   desc:'Bateria cheia e remédio fácil para qualquer atraso.',phrase:'saiu ileso da conexão apertada',            check: c => c.has('power') && c.has('meds') },
      { id:'d4_nomad',    kind:'bag', icon:'laptop', title:'Nômade de Portão',          desc:'Respondeu o último e-mail na chamada do grupo 2.',  phrase:'fechou pendências direto no portão',         check: c => c.has('laptop') && c.has('power') },
      { id:'d4_city',     kind:'bag', icon:'boot',   title:'Escala na Cidade',          desc:'Sem peso morto: 4 horas livres fora do terminal.',  phrase:'escapou do aeroporto para bater perna',      check: c => c.has('tenis') && !c.has('laptop') },
      { id:'d4_surgical', kind:'end', icon:'check',  title:'Mala Cirúrgica',            desc:'Passou na inspeção sem sacrificar nada.',           check: c => c.cuts.length === 0 },
      { id:'d4_cut',      kind:'end', icon:'cut',    title:'Desapego Forçado',          desc:'Algo ficou para trás no balcão da conexão.',        check: c => c.cuts.length > 0 }
    ]
  }
];
