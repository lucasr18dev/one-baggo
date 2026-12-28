// O que é de cada regra: o texto no topo da tela e o aquecimento que a ensina, igual em qualquer viagem.
// ki.need: peças que precisam estar na grade, com a regra cumprida, para passar do aquecimento.
// ruleText em 1 linha no peso, e hint em até 2 linhas no celular: mais que isso, a grade muda de tamanho no meio do arrasto.
export const WARMUPS = {
  liquid_elec: {
    ruleText: 'Líquidos e eletrônicos não podem encostar lado a lado.',
    items: {
      wash:  { name: 'Nécessaire', icon: 'toothbrush',   cells: [[0,0],[1,0]], tags: ['liquid'], base: true },
      power: { name: 'Powerbank',  icon: 'battery-full', cells: [[0,0],[0,1]], tags: ['elec'],   base: true }
    },
    ki: {
      rows: 4, cols: 4,
      hint: 'Afaste o Powerbank da Nécessaire — só 1 célula de respiro.',
      need: ['wash', 'power'],
      locked: ['wash'],
      init: { wash: [1,1,0], power: [1,2,0] },
      example: { wash: [1,1,0], power: [0,2,0] },
      tray: []
    }
  },
  weight: {
    ruleText: 'Teto de Peso',
    items: {
      roupa: { name: 'Roupas Leves', icon: 'shirt', cells: [[0,0],[0,1],[1,0],[1,1]], weight: 9,  tags: [], base: true },
      drone: { name: 'Drone',        icon: 'drone', cells: [[0,0],[0,1],[0,2],[1,1]], weight: 11, tags: [] },
      livro: { name: 'Livro',        icon: 'book',  cells: [[0,0],[0,1]],             weight: 5,  tags: [] }
    },
    ki: {
      rows: 4, cols: 4, maxWeight: 16,
      hint: 'Tire o Drone pesado (1,1 kg) e coloque o Livro leve (0,5 kg) para fechar abaixo de 1,6 kg.',
      need: ['roupa', 'livro'],
      locked: ['roupa'],
      init: { roupa: [0,0,0], drone: [2,0,0] },
      example: { roupa: [0,0,0], livro: [2,0,0] },
      tray: ['livro']
    }
  },
  brace: {
    ruleText: 'Itens frágeis precisam ficar apoiados em pelo menos 2 lados (borda, divisória ou outro item).',
    items: { lente: { name: 'Lente', icon: 'aperture', cells: [[0,0],[0,1],[1,0]], tags: ['fragile'], base: true } },
    ki: {
      rows: 4, cols: 4,
      hint: 'A Lente está solta no meio! Encoste em pelo menos 2 paredes até acender os pinos verdes.',
      need: ['lente'],
      init: { lente: [1,1,0] },
      example: { lente: [0,0,0] },
      tray: []
    }
  },
  access: {
    ruleText: 'Itens de acesso rápido precisam tocar uma borda. Buraco também é borda.',
    items: { pass: { name: 'Passaporte', icon: 'book-user', cells: [[0,0],[0,1]], tags: ['access'], base: true } },
    ki: {
      rows: 4, cols: 4,
      hint: 'O Passaporte está enterrado no centro! Encoste na borda iluminada do zíper.',
      need: ['pass'],
      init: { pass: [1,1,0] },
      example: { pass: [0,1,0] },
      tray: []
    }
  }
};
