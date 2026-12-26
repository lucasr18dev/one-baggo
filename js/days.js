// id: também escolhe as cores (style.css) e a cena (scenes.js).
// ki.need: peças que precisam estar na grade, com a regra do dia cumprida, para passar do Ki.
// sho.dead: células que a própria mochila bloqueia. Peça com `ten: true` só aparece no imprevisto.
// tens: imprevistos possíveis, sorteados pelo peso `odds`. Efeitos (combináveis):
//   spawn (peças que entram), dead (células perdidas), retag (peça que ganha zíper), maxWeight.
// ruleText em 1 linha no dia do peso, e hint/tenHint em até 2 linhas no celular: mais que isso, a grade muda de tamanho no meio do arrasto.
export const DAYS = [
  {
    id: 'd1',
    city: 'Tóquio',
    flag: '🇯🇵',
    title: 'Tóquio · Sakura Zensen',
    context: 'Média Climática · Primavera',
    ethos: ['solo travel', 'slow travel', 'onebag'],
    dispatch: '“Você jurou 14 dias de slow travel com 30L e um sonho. O Sakura Zensen resolveu que ia cair toró bem no trajeto do check-in.”',
    rule: 'liquid_elec',
    ruleText: 'Líquidos e eletrônicos não podem encostar lado a lado.',
    items: {
      wash:   { name:'Nécessaire',   icon:'toothbrush',   cells:[[0,0],[1,0]],                   tags:['liquid'], base:true },
      power:  { name:'Powerbank',    icon:'battery-full', cells:[[0,0],[0,1]],                   tags:['elec'],   base:true },
      umb:    { name:'Guarda-chuva', icon:'umbrella',     cells:[[0,0],[0,1],[0,2],[0,3]],       tags:['liquid'], base:true, ten:true },
      laptop: { name:'Laptop',       icon:'laptop',  cells:[[0,0],[0,1],[0,2],[1,0],[1,1]], tags:['elec'],
                cutLine:'o Slack caiu em silêncio por 5 dias — a paz mental subiu 400%, o chefe nem tanto.' },
      cam:    { name:'Câmera',       icon:'camera',     cells:[[0,0],[0,1],[1,0]],             tags:['elec'],
                cutLine:'você viu a sakura perfeita e jurou “guardar na memória”. Em dois dias já confundia com a foto do metrô.' },
      jacket: { name:'Corta-Vento',  icon:'jacket',    cells:[[0,0],[0,1],[1,1],[1,2]],       tags:[],
                cutLine:'comprou uma capa transparente de ¥ 300 na konbini e virou oficialmente uma sacola ambulante.' },
      cube:   { name:'Cube Roupas',  icon:'package',    cells:[[0,0],[0,1],[0,2],[1,1]],       tags:[],
                cutLine:'lavou a mesma camiseta na pia do hostel com secador de cabelo às 23h.' },
      bottle: { name:'Garrafa',      icon:'milk',  cells:[[0,0],[1,0],[2,0]],             tags:['liquid'],
                cutLine:'dependeu 100% de vending machine aleatória e descobriu chá de milho gelado às 7h da manhã.' }
    },
    ki: {
      rows: 4, cols: 4,
      hint: 'Afaste o Powerbank da Nécessaire — só 1 célula de respiro.',
      need: ['wash', 'power'],
      locked: ['wash'],
      init: { wash:[1,1,0], power:[1,2,0] },
      example: { wash:[1,1,0], power:[0,2,0] },
      tray: []
    },
    sho: {
      rows: 5, cols: 6, dead: [[0,5],[4,0]],
      hint: 'O que ficar na mesa fica em casa. Encher além dos 3 extras vira seguro contra o perrengue.',
      init: { power:[0,3,0], wash:[4,4,90] },
      tray: ['laptop','cam','jacket','cube','bottle'],
      example: { laptop:[0,0,0], cube:[1,2,0], jacket:[2,0,0], bottle:[4,1,90], cam:[1,4,180], power:[0,3,0], wash:[4,4,90] }
    },
    tenHint: 'Rearranje sem deixar líquido encostar em eletrônico. Se não couber, sacrifique um extra.',
    tens: [
      {
        id: 'umb', odds: 55,
        name: 'Pancada de Primavera',
        story: 'A previsão jurava 0% de chuva em Ueno. Três minutos fora da estação, abriu o céu — você comprou um guarda-chuva transparente de ¥ 600 que agora insiste em morar na sua mochila encharcado.',
        effect: 'Novo item obrigatório (LÍQUIDO): Guarda-chuva 1×4 entra na mala agora.',
        short: 'Guarda-chuva 1×4 (líquido) obrigatório.',
        spawn: ['umb'],
        example: { laptop:[0,0,0], umb:[3,2,0], cube:[1,3,180], jacket:[1,1,90], bottle:[4,1,90], cam:[0,3,0], power:[2,0,90], wash:[4,4,90] }
      },
      {
        id: 'yamanote', odds: 45,
        name: 'Yamanote às 18h',
        story: 'No vagão da Yamanote em Shinjuku, uma mochila de 80L encontrou a sua num abraço involuntário. A divisória interna entortou e 3 quadrados perderam o direito de existir.',
        effect: 'Área bloqueada: 3 células centrais viraram espaço amassado.',
        short: '3 células centrais amassadas.',
        dead: [[2,2],[2,3],[3,3]],
        example: { laptop:[0,0,0], cube:[1,4,90], jacket:[2,0,0], bottle:[4,1,90], cam:[0,3,90], power:[1,2,0], wash:[4,4,90] }
      }
    ],
    seals: [
      { id:'tk_album',  icon:'camera',    emoji:'📷', title:'Álbum de Rua',           desc:'Salvou a Câmera intacta sob chuva.',                check: c => c.has('cam') && !c.has('laptop') },
      { id:'tk_nomad',  icon:'laptop', emoji:'💻', title:'Escritório em Shinjuku', desc:'Manteve o Laptop longe de qualquer gota.',          check: c => c.has('laptop') },
      { id:'tk_shield', icon:'jacket',   emoji:'🧥', title:'Parede de Tecido',       desc:'Usou o Corta-Vento e o Cube como barreira seca.',   check: c => c.has('jacket') && c.has('cube') },
      { id:'tk_hydro',  icon:'milk', emoji:'🧃', title:'Zero Vending',           desc:'Carregou a Garrafa mesmo com eletrônicos na cola.', check: c => c.has('bottle') }
    ],
    notes: {
      zero: 'Nota · r/onebag (fictício): “30L fechada, eletrônicos secos e zero drama na catraca de Shinjuku. Postou a foto no Reddit e metade duvidou que coube.”',
      cut: 'Nota · Diário de campo (solo travel): “Toda viagem de primavera cobra um pedágio. O segredo do slow travel é rir do que ficou em cima do futon e comprar um onigiri.”'
    }
  },
  {
    id: 'd2',
    city: 'Tailândia',
    flag: '🇹🇭',
    title: 'Tailândia · Estação Seca',
    context: 'Média Climática · Janeiro',
    ethos: ['backpacking leve', 'shoestring', 'island hopping'],
    dispatch: '“Janeiro, sol forte e passagem low-cost sem mala despachada. Você achou que ia sobrar espaço — até lembrar da balança sorridente de Bangkok.”',
    rule: 'weight',
    ruleText: 'Teto de Peso',
    items: {
      pass:   { name:'Docs + Bahts', icon:'wallet',   cells:[[0,0],[0,1]],             weight:3,  tags:[], base:true },
      roupa:  { name:'Roupas Leves', icon:'shirt',   cells:[[0,0],[0,1],[1,0],[1,1]], weight:9,  tags:[], base:true },
      drone:  { name:'Drone',        icon:'drone',  cells:[[0,0],[0,1],[0,2],[1,1]], weight:11, tags:[],
                cutLine:'os monges, os turistas e a sua coluna agradeceram em silêncio — fim do zumbido na praia.' },
      cam:    { name:'Câmera',       icon:'camera',    cells:[[0,0],[0,1],[1,0]],       weight:7,  tags:[],
                cutLine:'sobrou o celular trincado e um filtro quente demais tentando salvar o pôr do sol em Krabi.' },
      sandal: { name:'Sandália',     icon:'footprints', cells:[[0,0],[0,1],[1,1],[1,2]], weight:5,  tags:[],
                cutLine:'virou meme no hostel descendo pro chuveiro de meia preta emprestada.' },
      agua:   { name:'Cantil 1L',    icon:'milk', cells:[[0,0],[1,0],[2,0]],       weight:8,  tags:[],
                cutLine:'passou a viagem negociando garrafinhas geladas no 7-Eleven a cada 200 metros.' },
      livro:  { name:'Livro',        icon:'book',   cells:[[0,0],[0,1]],             weight:5,  tags:[],
                cutLine:'no barco de 4h você encarou a parede e filosofou sobre o sentido de viajar sem PDF baixado.' },
      proto:  { name:'Protetor+Kit', icon:'tube-lotion',    cells:[[0,0],[0,1],[1,0]],       weight:4,  tags:[],
                cutLine:'ganhou o famoso bronzeado “mapa do Brasil nas costas” logo no segundo dia em Koh Lanta.' }
    },
    ki: {
      rows: 4, cols: 4, maxWeight: 16,
      hint: 'Tire o Drone pesado (1,1 kg) e coloque o Livro leve (0,5 kg) para fechar abaixo de 1,6 kg.',
      need: ['roupa', 'livro'],
      locked: ['roupa'],
      init: { roupa:[0,0,0], drone:[2,0,0] },
      example: { roupa:[0,0,0], livro:[2,0,0] },
      tray: ['livro']
    },
    sho: {
      rows: 5, cols: 6, maxWeight: 52, dead: [[0,5],[1,5],[4,0]],
      hint: 'Leve até 5,2 kg. O que ficar na mesa fica no hostel — e a balança do portão pode surpreender.',
      init: { roupa:[0,3,0], pass:[1,2,90] },
      tray: ['drone','cam','sandal','agua','livro','proto'],
      example: { drone:[0,0,0], roupa:[0,3,0], sandal:[2,0,0], agua:[2,3,0], cam:[2,4,0], proto:[3,4,180], livro:[4,1,0], pass:[1,2,90] }
    },
    tenHint: 'Ajuste o peso ou o espaço dentro do novo limite. A barra lá em cima mostra o estrago ao vivo.',
    tens: [
      {
        id: 'balanca', odds: 60,
        name: 'Balança do Portão',
        story: 'No portão doméstico, o atendente apontou pra balança portátil com aquele sorriso educado que significa “vai pagar excesso ou abrir a mala no chão”. A mala despachada custa mais que o voo.',
        effect: 'Teto cortado: 5,2 kg → 4,1 kg. (Aqui o corte é inevitável — escolha o que sacrificar!)',
        short: 'Limite caiu para 4,1 kg.',
        maxWeight: 41,
        example: { roupa:[0,0,0], sandal:[0,2,0], agua:[1,2,0], cam:[2,0,0], proto:[2,3,0], livro:[4,1,0], pass:[3,4,0] }
      },
      {
        id: 'drybag', odds: 40,
        name: 'Nó no Longtail Boat',
        story: 'Uma onda cruzou a proa do longtail boat e o barqueiro torceu sua mochila seca como um saco de arroz. Duas células centrais viraram dobra permanente.',
        effect: 'Área bloqueada: 2 células no centro. Mesmo teto de 5,2 kg — dá pra fechar com 0 cortes!',
        short: '2 células torcidas pelo saco estanque.',
        dead: [[2,2],[2,3]],
        example: { drone:[0,0,0], roupa:[2,4,0], sandal:[3,0,0], agua:[1,2,90], cam:[3,2,90], proto:[1,0,270], livro:[0,3,0], pass:[4,4,0] }
      }
    ],
    seals: [
      { id:'th_light', icon:'feather', emoji:'🪶', title:'Minimalista Shoestring', desc:'Embarcou sem o Drone pesado.',                        check: c => !c.has('drone') },
      { id:'th_sky',   icon:'drone',   emoji:'🚁', title:'Tomada de Cinema',       desc:'Bancou o peso do Drone inteiro até o portão.',        check: c => c.has('drone') },
      { id:'th_reef',  icon:'footprints',  emoji:'🩴', title:'Rei do Hostel',          desc:'Salvou a Sandália pro banheiro coletivo.',            check: c => c.has('sandal') },
      { id:'th_sun',   icon:'tube-lotion',     emoji:'🧴', title:'Pele Intacta',           desc:'Levou o Protetor+Kit sem esquecer no check-out.',     check: c => c.has('proto') }
    ],
    notes: {
      zero: 'Nota · r/solotravel (fictício): “Sobreviveu ao barco e ao embarque sem deixar nada pra trás. O único arrependimento foi não comprar mais pad thai antes do portão.”',
      cut: 'Nota · Hostel de Chiang Mai: “A caixa de ‘free stuff’ na recepção é alimentada 90% por gente que subestimou a balança da companhia regional.”'
    }
  },
  {
    id: 'd3',
    city: 'Patagônia',
    flag: '🇦🇷',
    title: 'Patagônia · Vento Austral',
    context: 'Média Climática · Outono',
    ethos: ['off-the-beaten-path', 'slow travel', 'thru-hiking leve'],
    dispatch: '“Quatro estações antes do almoço, ônibus noturno sem amortecedor e um vento que empurra até decisão de vida.”',
    rule: 'brace',
    ruleText: 'Todo item frágil precisa encostar em 2+ lados (borda, parede ou outra peça).',
    items: {
      lente:  { name:'Lente',        icon:'aperture',   cells:[[0,0],[0,1],[1,0]],       tags:['fragile'], base:true },
      fleece: { name:'Fleece',       icon:'shirt',   cells:[[0,0],[0,1],[0,2]],       tags:[],          base:true },
      luva:   { name:'Luva Térmica', icon:'hand',  cells:[[0,0],[0,1]],             tags:[],          base:true, ten:true },
      radio:  { name:'Rádio/GPS',    icon:'satellite-dish',  cells:[[0,0],[0,1],[1,1]],       tags:['fragile'],
                cutLine:'confiou no instinto e num print borrado do Maps. Achou a trilha errada e uma vista melhor.' },
      shell:  { name:'Anorak',       icon:'jacket',   cells:[[0,0],[0,1],[0,2],[1,1]], tags:[],
                cutLine:'enfrentou rajada de 70 km/h de moletom encharcado enquanto elogiava “o ar puro da montanha”.' },
      stove:  { name:'Fogareiro',    icon:'flame',  cells:[[0,0],[0,1],[1,1],[1,2]], tags:[],
                cutLine:'jantou pão frio no vento vendo outro viajante fazer miojo fumegante bem do seu lado.' },
      cantil: { name:'Cantil',       icon:'milk', cells:[[0,0],[1,0],[2,0]],       tags:[],
                cutLine:'passou o trajeto racionando três goles de água morna.' },
      oculos: { name:'Óculos Sol',   icon:'glasses',   cells:[[0,0],[0,1]],             tags:['fragile'],
                cutLine:'caminhou 6 km apertando o olho pro reflexo da neve como quem lê bula no escuro.' },
      kit:    { name:'Kit Curativo', icon:'briefcase-medical',    cells:[[0,0],[0,1],[1,0]],       tags:[],
                cutLine:'negociou esparadrapo por dois biscoitos com um casal canadense no refúgio.' }
    },
    ki: {
      rows: 4, cols: 4,
      hint: 'A Lente está solta no meio! Encoste em pelo menos 2 paredes até acender os pinos verdes.',
      need: ['lente'],
      init: { lente:[1,1,0] },
      example: { lente:[0,0,0] },
      tray: []
    },
    sho: {
      rows: 5, cols: 6, dead: [[0,0],[4,5],[3,5]],
      hint: 'Paredes internas também servem de calço. Monte a mochila antes que a mesa feche no terminal.',
      init: { lente:[0,4,0], fleece:[4,2,0] },
      tray: ['radio','shell','stove','cantil','oculos','kit'],
      example: { shell:[0,1,0], stove:[1,0,0], lente:[0,4,0], radio:[2,3,0], cantil:[2,0,0], fleece:[4,2,0], kit:[3,1,0], oculos:[1,5,90] }
    },
    tenHint: 'Mantenha cada frágil apoiado em ≥ 2 lados (paredes bloqueadas contam como apoio rígido!).',
    tens: [
      {
        id: 'ripio', odds: 50,
        name: 'Estrada de Rípio',
        story: 'Quilômetro 80 de estrada de cascalho: o bagageiro sacudiu tanto que a barra de ferro invadiu o meio da sua mochila. Lado bom: agora virou parede rígida pra calçar equipamento frágil!',
        effect: 'Área bloqueada: 2 células no meio (valem como apoio de calço!).',
        short: '2 células centrais bloqueadas (apoiam frágil!).',
        dead: [[2,2],[2,3]],
        example: { shell:[0,1,0], stove:[1,3,0], lente:[0,4,90], radio:[1,0,0], cantil:[2,0,0], fleece:[4,2,0], kit:[3,1,0], oculos:[3,3,0] }
      },
      {
        id: 'luva', odds: 50,
        name: 'Vento de -2 °C no Mirante',
        story: 'A nuvem sumiu e o termômetro despencou. Um mochileiro alemão te cedeu um par extra de luva térmica meio gigante — e ela precisa entrar sem quebrar suas lentes.',
        effect: 'Novo item obrigatório: Luva Térmica 1×2 entra agora na mala.',
        short: 'Luva Térmica 1×2 obrigatória.',
        spawn: ['luva'],
        example: { shell:[0,1,0], stove:[1,0,0], lente:[0,4,0], radio:[3,2,0], cantil:[2,0,0], fleece:[2,4,90], kit:[3,1,270], oculos:[1,5,90], luva:[1,3,90] }
      }
    ],
    seals: [
      { id:'pt_camp', icon:'flame', emoji:'🔥', title:'Café no Vento',     desc:'Levou Fogareiro e Cantil até o fim da trilha.', check: c => c.has('stove') && c.has('cantil') },
      { id:'pt_nav',  icon:'satellite-dish', emoji:'📡', title:'Rota Técnica',      desc:'Calçou o Rádio/GPS e a Lente sem um arranhão.', check: c => c.has('radio') },
      { id:'pt_ice',  icon:'glasses',  emoji:'🕶️', title:'Olhos no Glaciar',  desc:'Protegeu os Óculos de Sol da sacudida.',        check: c => c.has('oculos') },
      { id:'pt_safe', icon:'briefcase-medical',   emoji:'🩹', title:'Médico de Refúgio', desc:'O Kit Curativo sobreviveu junto do Fleece.',    check: c => c.has('kit') }
    ],
    notes: {
      zero: 'Nota · Diário de campo (fictício): “Nada chacoalhou, nenhuma lente rachou. Você desceu do ônibus com postura de guia veterano — mesmo usando três meias sobrepostas.”',
      cut: 'Nota · Refúgio em El Chaltén: “Quem viaja leve na Patagônia descobre rápido que o melhor isolante térmico é um bom perrengue compartilhado na cozinha.”'
    }
  },
  {
    id: 'd4',
    city: 'Lisboa/Porto',
    flag: '🇵🇹',
    title: 'Lisboa & Porto · Escala Curta',
    context: 'Bate-volta Low-Cost · Inverno',
    ethos: ['workation', 'digital nomad', 'bleisure'],
    dispatch: '“Cinco dias, uma mala de bordo, um pastel de nata apressado e duas filas de raio-X onde tudo sempre está no fundo da mochila.”',
    rule: 'access',
    ruleText: 'Itens de acesso rápido precisam tocar a borda externa da mochila.',
    items: {
      pass:   { name:'Passaporte', icon:'book-user',   cells:[[0,0],[0,1]],                   tags:['access'], base:true },
      casaco: { name:'Casaco Lã',  icon:'jacket',   cells:[[0,0],[0,1],[1,0],[1,1]],       tags:[],         base:true },
      laptop: { name:'Laptop',     icon:'laptop', cells:[[0,0],[0,1],[0,2],[1,0],[1,1]], tags:[],
                cutLine:'alegou “imprevisto logístico” e fechou o notebook no fundo do coração. A produtividade da viagem disparou.' },
      meds:   { name:'Remédios',   icon:'pill',   cells:[[0,0],[0,1]],                   tags:['access'],
                cutLine:'passou 20 minutos tentando explicar dor de cabeça em gestos numa farmácia de esquina.' },
      fones:  { name:'Fones ANC',  icon:'headphones', cells:[[0,0],[1,0],[2,0]],             tags:['access'],
                cutLine:'ouviu três horas de conversa alheia sobre criptomoeda no vagão do Alfa Pendular.' },
      power:  { name:'Adaptador',  icon:'plug',   cells:[[0,0],[0,1],[1,0]],             tags:['access'],
                cutLine:'morreu com 4% de bateria na frente do hotel procurando o nome da rua.' },
      cache:  { name:'Cachecol',   icon:'snowflake',   cells:[[0,0],[0,1],[1,1],[1,2]],       tags:[],
                cutLine:'pegou o vento úmido do Douro de pescoço livre e virou narrador de filme noir.' }
    },
    ki: {
      rows: 4, cols: 4,
      hint: 'O Passaporte está enterrado no centro! Encoste na borda iluminada do zíper.',
      need: ['pass'],
      init: { pass:[1,1,0] },
      example: { pass:[0,1,0] },
      tray: []
    },
    sho: {
      rows: 5, cols: 6, dead: [[0,4],[0,5],[4,0]],
      hint: 'Aproveite o meio para peças neutras e reserve o perímetro pros itens de fila.',
      init: { pass:[4,4,0], casaco:[2,0,0] },
      tray: ['laptop','meds','fones','power','cache'],
      example: { laptop:[0,0,0], cache:[1,2,0], casaco:[2,0,0], fones:[1,5,0], power:[3,3,0], meds:[4,1,0], pass:[4,4,0] }
    },
    tenHint: 'Confira cada peça com zíper na borda da mochila — cuidado com re-tags e o locker apertado!',
    tens: [
      {
        id: 'raiox', odds: 55,
        name: 'Inspeção no Raio-X',
        story: 'Na fila do aeroporto o alarme apitou. O agente pediu para você tirar o Casaco de Lã a cada escala até o fim da viagem — agora ele também virou item de acesso rápido!',
        effect: 'Re-tag: o Casaco de Lã agora precisa encostar na borda (zíper)!',
        short: 'Casaco de Lã virou Acesso Rápido (borda).',
        retag: 'casaco',
        example: { laptop:[0,0,0], casaco:[1,4,0], cache:[2,0,0], fones:[0,3,0], power:[3,3,0], meds:[4,1,0], pass:[4,4,0] }
      },
      {
        id: 'locker', odds: 45,
        name: 'Coin Locker “Pão de Forma”',
        story: 'Você chegou em São Bento confiante no check-in antecipado e só restava o menor locker do corredor. Uma coluna inteira teve que encolher na marra.',
        effect: 'Shrink: a última coluna (col 6) foi fechada! Restam 23 células exatas.',
        short: 'Coluna direita removida (100% fill!).',
        dead: [[0,5],[1,5],[2,5],[3,5],[4,5]],
        example: { laptop:[2,2,0], cache:[0,2,0], casaco:[2,0,0], fones:[1,0,90], power:[3,3,180], meds:[4,1,0], pass:[0,0,0] }
      }
    ],
    seals: [
      { id:'ls_zen',    icon:'headphones', emoji:'🎧', title:'Saguão em Paz',      desc:'Fones ANC prontos na borda pro embarque.',      check: c => c.has('fones') },
      { id:'ls_work',   icon:'laptop', emoji:'💼', title:'Bleisure Sem Culpa', desc:'Levou o Laptop numa mala de escala curta.',     check: c => c.has('laptop') },
      { id:'ls_analog', icon:'book',   emoji:'☕', title:'Offline no Chiado',  desc:'Largou o Laptop e viveu o café sem aba aberta.', check: c => !c.has('laptop') },
      { id:'ls_warm',   icon:'snowflake',   emoji:'🧣', title:'Vento do Douro',     desc:'Manteve o Cachecol sem estourar o zíper.',      check: c => c.has('cache') }
    ],
    notes: {
      zero: 'Nota · r/digitalnomad (fictício): “Tirou passaporte, adaptador e fone em 2 segundos sem revirar uma cueca no chão do aeroporto. A fila inteira aplaudiu por dentro.”',
      cut: 'Nota · Café no Porto: “Chamar workation de férias é a maior mentira coletiva do século — ainda bem que o excesso de mala ficou na cama.”'
    }
  }
];

// Selos de desfecho: valem em qualquer viagem e contam uma vez só no álbum.
export const GLOBAL_SEALS = [
  { id:'g_zero', icon:'check', emoji:'🎯', title:'Mala Cirúrgica',   desc:'Atravessou o perrengue (Ten) com 0 cortes.', check: c => c.cuts.length === 0 },
  { id:'g_cut',  icon:'scissors',   emoji:'✂️', title:'Desapego Forçado', desc:'Sacrificou algo querido pra fechar o zíper.', check: c => c.cuts.length > 0 }
];
