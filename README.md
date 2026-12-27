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

## Log das partidas

`js/log.js` envia um resumo de cada partida para uma planilha Google, sem nada na tela: uma linha por partida, inclusive as abandonadas. O jogador é um código aleatório, sem nome nem e-mail. Só envia no site publicado (https); no `npm start`, a linha aparece no console do navegador, no nível "Verbose".

Para ligar:

1. Crie uma planilha Google e abra **Extensões → Apps Script**.
2. Apague o que estiver lá, cole `tools/planilha.gs` inteiro e salve.
3. **Implantar → Nova implantação → App da Web**. Em "Executar como", escolha **Eu**; em "Quem pode acessar", **Qualquer pessoa**.
4. Autorize o acesso e copie o endereço que termina em `/exec`. Aberto no navegador, ele responde "Baggit: log no ar."
5. Cole o endereço em `ENDPOINT`, no topo de `js/log.js`, e publique o jogo.

Se mudar o script depois, use **Gerenciar implantações → Editar → Nova versão**: assim o endereço continua o mesmo.

| Coluna | O que é |
|---|---|
| `parou_em` | `ki` aquecimento, `sho` montagem, `aviso` lendo o imprevisto, `ten` refazendo a mala, `fim` terminou |
| `pontos`, `melhor`, `ingenuo` | o que a pessoa fez, o ótimo do dia e o resultado de quem enche a mala sem pensar no imprevisto |
| `s_ki`, `s_sho`, `s_aviso`, `s_ten` | segundos em cada fase, sem contar o tempo fora do jogo |
| `s_hesitou` | segundos entre fechar o aviso e tocar na primeira peça ou na dica |
| `atingido` | 1 se o imprevisto obrigou a mexer na mala (sempre 1 quando entra item obrigatório) |
| `derrubadas`, `descartadas` | peças que o imprevisto tirou do lugar e peças que ficaram para trás |
| `bloqueios_*` | toques no botão de seguir com a mala ainda irregular |

## Publicação

O GitHub Actions publica a branch `main` no GitHub Pages a cada envio. No repositório, confirme em **Settings → Pages** que a origem está configurada como **GitHub Actions**.
