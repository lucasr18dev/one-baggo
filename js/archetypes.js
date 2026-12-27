// POOL DE VIAGENS: para mexer nos destinos do desafio diário, este é o único arquivo.
//
//   places  lugar: código do país (ISO de 2 letras). A bandeira e a cor da tela vêm do código.
//   rule    liquid_elec | weight | brace | access
//   effect  hole  = some espaço da mala
//           spawn = entra o `item` (tag: liquid | elec | fragile | access, ou nenhuma; icon: nome em icons.js)
//           limit = o teto de peso cai (só na regra weight)
//           retag = some um pedaço e um item vira líquido ou de acesso rápido (só em liquid_elec e access)
//   twist / story   título e texto do aviso; a frase com o efeito exato o jogo escreve sozinho
//
// Trocar name, places, twist, story, nome ou ícone do item: é só salvar.
// Criar, apagar ou reordenar viagens, ou mudar id, rule, effect ou tag: rode `npm run gerar` depois.
// A ordem dentro de cada regra é a ordem em que as viagens aparecem no calendário.

const RULES = {
  liquid_elec: [
    { id: 'megacidade', name: 'Megacidade neon', places: { 'Tóquio': 'jp', 'Seul': 'kr', 'Hong Kong': 'hk' }, effect: 'hole',
      twist: 'Metrô às 18h', story: 'No vagão lotado, uma mochila de 80L encontrou a sua num abraço involuntário. Um pedaço da mala perdeu o direito de existir.' },
    { id: 'selva', name: 'Selva tropical', places: { 'Amazônia': 'br', 'Bornéu': 'my', 'Costa Rica': 'cr' }, effect: 'spawn',
      item: { name: 'Capa de chuva', icon: 'umbrella', tag: 'liquid' },
      twist: 'Temporal das Quatro', story: 'O temporal das quatro chegou às três. A capa salvou você, e agora pinga dentro da mala.' },
    { id: 'cachoeira', name: 'Cachoeiras', places: { 'Foz do Iguaçu': 'br', 'Islândia': 'is', 'Plitvice': 'hr' }, effect: 'retag',
      twist: 'Spray da Queda', story: 'A foto ficou linda. O que estava no topo da mochila ficou encharcado.' },
    { id: 'aurora', name: 'Caça à aurora', places: { 'Tromsø': 'no', 'Lapônia': 'fi', 'Yukon': 'ca' }, effect: 'spawn',
      item: { name: 'Bateria reserva', icon: 'battery-full', tag: 'elec' },
      twist: 'Bateria Congelada', story: 'O céu ficou verde e a câmera apagou: o frio matou a bateria. O guia só empresta outra se ela for com você.' },
    { id: 'moncao', name: 'Época de monção', places: { 'Mumbai': 'in', 'Hanói': 'vn', 'Chittagong': 'bd' }, effect: 'hole',
      twist: 'A Rua Virou Rio', story: 'Em dez minutos a água passou da canela. Parte da mochila foi isolada com sacola e muita fé.' },
    { id: 'canais', name: 'Cidade de canais', places: { 'Veneza': 'it', 'Amsterdã': 'nl', 'Bruges': 'be' }, effect: 'spawn',
      item: { name: 'Galochas', icon: 'footprints', tag: 'liquid' },
      twist: 'O Canal Subiu', story: 'A água chegou até a porta do hotel. As galochas foram compradas na hora, pelo preço de um jantar.' },
    { id: 'praia', name: 'Praia tropical', places: { 'Maldivas': 'mv', 'Zanzibar': 'tz', 'Jericoacoara': 'br' }, effect: 'retag',
      twist: 'A Sétima Onda', story: 'Você calculou a maré pelas seis primeiras ondas. A sétima alcançou a canga e tudo o que estava nela.' },
    { id: 'nomade', name: 'Nômade digital', places: { 'Bali': 'id', 'Medellín': 'co', 'Chiang Mai': 'th' }, effect: 'spawn',
      item: { name: 'Monitor portátil', icon: 'laptop', tag: 'elec' },
      twist: 'Reunião em Dez Minutos', story: '“É rapidinho, só compartilhar a tela.” O monitor portátil acaba de virar bagagem essencial.' },
    { id: 'festival', name: 'Festival de música', places: { 'Glastonbury': 'gb', 'Roskilde': 'dk', 'Coachella': 'us' }, effect: 'hole',
      twist: 'A Barraca Desabou', story: 'Na hora do refrão, a barraca do vizinho caiu em cima da sua. A mochila estava embaixo das duas.' },
    { id: 'mergulho', name: 'Mergulho', places: { 'Mar Vermelho': 'eg', 'Bonaire': 'bq', 'Noronha': 'br' }, effect: 'spawn',
      item: { name: 'Máscara', icon: 'glasses', tag: 'liquid' },
      twist: 'Não Deu Tempo de Secar', story: 'O barco voltou tarde e o transfer já estava buzinando. A máscara vai molhada mesmo.' },
    { id: 'termas', name: 'Termas e onsens', places: { 'Budapeste': 'hu', 'Hakone': 'jp', 'Pamukkale': 'tr' }, effect: 'retag',
      twist: 'Toalha Errada', story: 'Alguém saiu da piscina quente e se secou com o que viu primeiro. Era coisa sua.' },
    { id: 'vinho', name: 'Rota do vinho', places: { 'Mendoza': 'ar', 'Toscana': 'it', 'Vale dos Vinhedos': 'br' }, effect: 'spawn',
      item: { name: 'Garrafa', icon: 'wine', tag: 'liquid' },
      twist: 'Presente da Casa', story: 'O dono da vinícola não aceitou não como resposta. A garrafa tem rolha, rótulo e nenhum lugar na mala.' }
  ],

  weight: [
    { id: 'ilhas', name: 'Ilhas de barco', places: { 'Phi Phi': 'th', 'Cíclades': 'gr', 'Palawan': 'ph' }, effect: 'limit',
      twist: 'O Olhar do Barqueiro', story: 'Ele olhou a mochila, olhou o barco e balançou a cabeça. Não precisou de tradução.' },
    { id: 'travessia', name: 'Travessia a pé', places: { 'Compostela': 'es', 'Torres del Paine': 'cl', 'Vale do Pati': 'br' }, effect: 'spawn',
      item: { name: 'Curativos', icon: 'briefcase-medical' },
      twist: 'Bolha no Quilômetro 12', story: 'A bota era nova, a trilha era longa. Os curativos passam a viajar com você.' },
    { id: 'safari', name: 'Safári', places: { 'Quênia': 'ke', 'Botsuana': 'bw', 'Tanzânia': 'tz' }, effect: 'limit',
      twist: 'Teco-teco Lotado', story: 'O avião tem seis lugares, e o piloto pesa tudo o que sobe. Inclusive você.' },
    { id: 'moto', name: 'Viagem de moto', places: { 'Ha Giang': 'vn', 'Rota 66': 'us', 'Rio do Rastro': 'br' }, effect: 'hole',
      twist: 'Só Coube um Alforje', story: 'A moto da foto tinha dois alforjes. A que alugaram para você tem um, e meio torto.' },
    { id: 'montanha', name: 'Alta montanha', places: { 'Nepal': 'np', 'Butão': 'bt', 'Ladakh': 'in' }, effect: 'limit',
      twist: 'Ar Fino na Pista', story: 'Lá em cima o ar sustenta menos. O voo para a vila só decola mais leve.' },
    { id: 'bike', name: 'Cicloviagem', places: { 'Vale do Loire': 'fr', 'Carretera Austral': 'cl', 'Taiwan': 'tw' }, effect: 'spawn',
      item: { name: 'Ferramentas', icon: 'wrench' },
      twist: 'Pneu Furado', story: 'O pneu furou exatamente entre duas cidades. Agora as ferramentas não saem mais de perto.' },
    { id: 'ruinas', name: 'Ruínas perdidas', places: { 'Machu Picchu': 'pe', 'Angkor': 'kh', 'Tikal': 'gt' }, effect: 'limit',
      twist: 'Fiscal com Balança', story: 'O transporte até o sítio tem limite de bagagem. O fiscal tem uma balança e o dia inteiro livre.' },
    { id: 'geleira', name: 'Geleiras', places: { 'Perito Moreno': 'ar', 'Alasca': 'us', 'Vatnajökull': 'is' }, effect: 'spawn',
      item: { name: 'Grampões', icon: 'snowflake' },
      twist: 'Gelo Azul', story: 'O guia distribuiu os grampões e avisou: sem eles ninguém pisa no gelo.' },
    { id: 'lowcost', name: 'Maratona low-cost', places: { 'Londres': 'gb', 'Milão': 'it', 'Berlim': 'de' }, effect: 'limit',
      twist: 'Balança do Portão', story: 'A passagem custou menos que o café. A balança do portão está aqui para compensar.' },
    { id: 'caiaque', name: 'Rios e caiaques', places: { 'Bonito': 'br', 'Halong': 'vn', 'Lago Moraine': 'ca' }, effect: 'hole',
      twist: 'Compartimento Estreito', story: 'O caiaque tem espaço para bagagem, desde que ela tenha o formato de uma baguete.' },
    { id: 'balao', name: 'Passeio de balão', places: { 'Capadócia': 'tr', 'Bagan': 'mm', 'Boituva': 'br' }, effect: 'limit',
      twist: 'A Conta do Cesto', story: 'O piloto refez a conta do peso, sorriu para todo mundo e apontou para a sua mochila.' },
    { id: 'compras', name: 'Paraíso das compras', places: { 'Dubai': 'ae', 'Miami': 'us', 'Ciudad del Este': 'py' }, effect: 'spawn',
      item: { name: 'Sacola', icon: 'shopping-bag' },
      twist: 'Era Só para Olhar', story: 'Leve três, pague dois. Você não precisava nem de um, mas a sacola já está na sua mão.' }
  ],

  brace: [
    { id: 'fimdomundo', name: 'Fim do mundo', places: { 'Patagônia': 'ar', 'Terra do Fogo': 'cl', 'Tasmânia': 'au' }, effect: 'hole',
      twist: 'Estrada de Cascalho', story: 'No quilômetro 80, uma barra do bagageiro invadiu a mochila. Lado bom: ela também serve de apoio para o que é frágil.' },
    { id: 'mercado', name: 'Mercados e bazares', places: { 'Fez': 'ma', 'Istambul': 'tr', 'Oaxaca': 'mx' }, effect: 'spawn',
      item: { name: 'Cerâmica', icon: 'amphora', tag: 'fragile' },
      twist: 'Pechincha Vencida', story: 'Você pechinchou por esporte, e o vendedor aceitou. Parabéns pela cerâmica.' },
    { id: 'caverna', name: 'Cavernas', places: { 'Phong Nha': 'vn', 'Petar': 'br', 'Waitomo': 'nz' }, effect: 'hole',
      twist: 'A Passagem Estreitou', story: 'O guia passou, você passou de lado e a mochila passou com outro formato.' },
    { id: 'vulcao', name: 'Vulcões', places: { 'Etna': 'it', 'Havaí': 'us', 'Acatenango': 'gt' }, effect: 'spawn',
      item: { name: 'Óculos de cinza', icon: 'glasses', tag: 'fragile' },
      twist: 'Chuva de Cinza', story: 'O vulcão resolveu participar da foto. O guia distribuiu óculos de proteção e pediu que voltem inteiros.' },
    { id: 'trem', name: 'Trem panorâmico', places: { 'Bernina': 'ch', 'Transiberiano': 'ru', 'Morretes': 'br' }, effect: 'hole',
      twist: 'Curva Fechada', story: 'Todo mundo correu para a janela da direita. Uma mala enorme correu para cima da sua.' },
    { id: 'esqui', name: 'Estação de esqui', places: { 'Zermatt': 'ch', 'Bariloche': 'ar', 'Niseko': 'jp' }, effect: 'spawn',
      item: { name: 'Óculos de esqui', icon: 'glasses', tag: 'fragile' },
      twist: 'Sol na Neve', story: 'Céu aberto e tudo branco: sem óculos não dá para abrir os olhos. A lente risca só de olhar.' },
    { id: 'canion', name: 'Cânions', places: { 'Grand Canyon': 'us', 'Colca': 'pe', 'Itaimbezinho': 'br' }, effect: 'hole',
      twist: 'Mula Encostada', story: 'A trilha tem um metro de largura, e a mula prefere o lado do paredão. A mochila estava no meio.' },
    { id: 'estrelas', name: 'Céu de estrelas', places: { 'La Palma': 'es', 'Mauna Kea': 'us', 'Namibe': 'na' }, effect: 'spawn',
      item: { name: 'Telescópio', icon: 'telescope', tag: 'fragile' },
      twist: 'Noite sem Lua', story: 'É a melhor noite do ano para olhar o céu. O telescópio de viagem não aceita ficar no hotel.' },
    { id: 'polar', name: 'Expedição polar', places: { 'Antártida': 'aq', 'Svalbard': 'no', 'Groenlândia': 'gl' }, effect: 'hole',
      twist: 'Trinta Abaixo de Zero', story: 'Um bolso da mochila congelou fechado. Só vai abrir de novo quando a viagem acabar.' },
    { id: 'museu', name: 'Arte e museus', places: { 'Paris': 'fr', 'Florença': 'it', 'Madri': 'es' }, effect: 'spawn',
      item: { name: 'Miniatura', icon: 'gem', tag: 'fragile' },
      twist: 'A Lojinha da Saída', story: 'A lojinha fica na saída por um motivo. O motivo é de gesso e está na sua mão.' },
    { id: 'deserto', name: 'Deserto', places: { 'Saara': 'ma', 'Atacama': 'cl', 'Wadi Rum': 'jo' }, effect: 'hole',
      twist: 'Zíper com Areia', story: 'O vento durou meia hora. A areia no zíper vai durar a viagem inteira, e um bolso não abre mais.' },
    { id: 'cha', name: 'Ásia tradicional', places: { 'Quioto': 'jp', 'Chengdu': 'cn', 'Luang Prabang': 'la' }, effect: 'spawn',
      item: { name: 'Jogo de chá', icon: 'coffee', tag: 'fragile' },
      twist: 'Presente da Anfitriã', story: 'Ela embrulhou o jogo de chá com tanto cuidado que recusar seria impossível.' }
  ],

  access: [
    { id: 'ladeiras', name: 'Ladeiras históricas', places: { 'Lisboa': 'pt', 'Ouro Preto': 'br', 'Dubrovnik': 'hr' }, effect: 'hole',
      twist: 'O Menor Guarda-volumes', story: 'Você chegou antes do check-in, e só restava o menor armário do corredor. A mala teve que encolher na marra.' },
    { id: 'conexao', name: 'Conexão relâmpago', places: { 'Frankfurt': 'de', 'Doha': 'qa', 'Guarulhos': 'br' }, effect: 'retag',
      twist: 'Bandeja do Raio-X', story: 'Faltam vinte minutos para o voo, e a fiscal quer ver mais um item fora da mochila.' },
    { id: 'rio', name: 'Barco de rede', places: { 'Rio Amazonas': 'br', 'Mekong': 'la', 'Nilo': 'eg' }, effect: 'spawn',
      item: { name: 'Rede', icon: 'bed-single', tag: 'access' },
      twist: 'Corrida pelo Convés', story: 'O melhor lugar do barco é de quem arma primeiro. A rede precisa sair da mala em dois segundos.' },
    { id: 'hostel', name: 'Mochilão de hostel', places: { 'Praga': 'cz', 'Bangkok': 'th', 'Cartagena': 'co' }, effect: 'hole',
      twist: 'Armário de Hostel', story: 'O armário foi projetado para uma mochila escolar. De uma criança pequena.' },
    { id: 'noturno', name: 'Trem noturno', places: { 'Rajastão': 'in', 'Viena': 'at', 'Sapa': 'vn' }, effect: 'retag',
      twist: 'Luzes Apagadas', story: 'Cabine escura, vizinhos dormindo. O que você precisar de madrugada tem que estar ao alcance da mão.' },
    { id: 'parque', name: 'Parques de diversão', places: { 'Orlando': 'us', 'Gold Coast': 'au', 'Penha': 'br' }, effect: 'hole',
      twist: 'Armário da Montanha-russa', story: 'A montanha-russa exige armário. O armário exige milagre.' },
    { id: 'carnaval', name: 'Festa de rua', places: { 'Rio de Janeiro': 'br', 'Nova Orleans': 'us', 'Barranquilla': 'co' }, effect: 'spawn',
      item: { name: 'Doleira', icon: 'wallet', tag: 'access' },
      twist: 'O Bloco Virou a Esquina', story: 'De repente a rua inteira está dançando, e você no meio. Hora da doleira.' },
    { id: 'fronteira', name: 'Fronteira por terra', places: { 'Montenegro': 'me', 'Samarcanda': 'uz', 'Puerto Iguazú': 'ar' }, effect: 'retag',
      twist: 'Carimbo e Pergunta', story: 'O fiscal quer ver mais um item. O motorista do ônibus já ligou o motor.' },
    { id: 'estadio', name: 'Dia de jogo', places: { 'Buenos Aires': 'ar', 'Liverpool': 'gb', 'Dortmund': 'de' }, effect: 'hole',
      twist: 'Gabarito da Catraca', story: 'Mochila só entra no estádio se couber na caixa de acrílico. A torcida atrás de você está cantando.' },
    { id: 'cruzeiro', name: 'Cruzeiro', places: { 'Bahamas': 'bs', 'Geiranger': 'no', 'Malta': 'mt' }, effect: 'retag',
      twist: 'Malas Só à Noite', story: 'A bagagem despachada só chega na cabine depois do jantar. Mais um item precisa ficar à mão.' },
    { id: 'comida', name: 'Comida de rua', places: { 'Penang': 'my', 'Osaka': 'jp', 'Palermo': 'it' }, effect: 'spawn',
      item: { name: 'Antiácido', icon: 'pill', tag: 'access' },
      twist: 'Pouca Pimenta', story: 'Você pediu com pouca pimenta. “Pouca” é um conceito local. O antiácido vai no bolso de fora.' },
    { id: 'motorhome', name: 'Motorhome', places: { 'Nova Zelândia': 'nz', 'Banff': 'ca', 'Namíbia': 'na' }, effect: 'hole',
      twist: 'Gaveta Emperrada', story: 'Uma curva, um estalo, e a gaveta travou com parte da mochila dentro.' }
  ]
};

export const ARCHETYPES = Object.entries(RULES).flatMap(([rule, trips]) => trips.map(trip => ({ rule, ...trip })));

// Fotos opcionais, 960×432 em webp: a chave é o lugar ou o id da viagem. Sem foto, aparece a bandeira.
export const TRIP_PHOTOS = {};
