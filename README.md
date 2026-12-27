# Baggo

Jogo web estático, pronto para publicação no GitHub Pages.

## Jogar localmente

Abra `index.html` em um servidor HTTP. Com Node.js instalado, execute `npm start` e acesse `http://localhost:8140`. No Windows, `jogar.bat` também inicia o servidor.

## Desafio diário

O botão da tela inicial abre o desafio do dia: viagem, silhueta da mala, peças, valores e imprevisto vêm da data. A regra muda todo dia, e a mesma viagem volta a cada 48 dias, em outro lugar.

O dia vira à meia-noite de Brasília, pela hora do servidor que entrega o jogo (`js/clock.js`), e não pela do aparelho. Sem conexão, o desafio não abre. No `npm start`, o servidor é o seu computador, então vale o relógio dele.

**Para mexer nas viagens, edite só `js/archetypes.js`.** O topo do arquivo explica cada campo. Trocar lugares, países, textos ou fotos vale na hora; criar, apagar ou reordenar viagens, ou mudar regra e efeito, pede `npm run gerar` depois. `npm test` avisa se faltou gerar.

`npm run gerar` recria `js/daily-data.js` com um ano de desafios (cerca de 3 minutos); `npm run gerar 60` gera só 60 dias. Cada desafio só entra no lote depois de resolvido por completo: existe uma solução ótima provada, e encher a mala sem pensar no imprevisto não dá 3 estrelas. Gerar de novo pode trocar também os desafios de dias já publicados.

- `js/archetypes.js`: pool de viagens (lugares, regra, imprevisto, textos, fotos).
- `js/flags.js`: bandeira e cor da tela, a partir do código do país. As bandeiras vêm da internet (jsDelivr); sem conexão, o jogo segue sem elas.
- `js/warmups.js`: texto e aquecimento de cada regra.
- `js/pieces.js`: banco de formas e objetos.
- `tools/gerar.js` e `tools/solver.js`: sorteio, filtros de qualidade e solver. Rodam só no computador, não no jogo.

## Selos

Os 23 selos, com nome, texto e condição, ficam em `js/album.js`; a arte de cada um é `img/badges/{id}.webp`. Os selos ganhos e os dias já jogados ficam salvos no navegador do jogador.

## Publicação

O GitHub Actions publica a branch `main` no GitHub Pages a cada envio. No repositório, confirme em **Settings → Pages** que a origem está configurada como **GitHub Actions**.
