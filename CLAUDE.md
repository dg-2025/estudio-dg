# Estúdio DG

Tipo: **aplicativo de desktop (Electron) local**, não é SaaS nem landing page. Ler o `DOCUMENTACAO.md` primeiro: plano (2.8), árvore e regras estão lá.

O estúdio é a janela do dia a dia do Daniel para o projeto de vídeos e posts (`C:\Users\DG\Documents\Social-Midia`): galeria do que já foi feito, presets, biblioteca, agenda e um terminal com o Claude Code dentro. O app **lê** as pastas do Social-Midia; quem cria e muda conteúdo continua sendo o Claude Code no terminal.

## Exceções ao Guia
- Sem Next.js: Electron + TypeScript, telas em HTML/CSS/TS simples (sem React), empacotadas com esbuild.
- Critério de pronto: `npm run typecheck` e `npm run build` sem erro, e o app abrindo com `npm start`.
- Sem banco remoto por enquanto: configuração em JSON na pasta de dados do app (`userData`).

## Regras rápidas
- O app nunca apaga nem move arquivo do Social-Midia. Só lê, grava anexos em `Social-Midia/.estudio/anexos/` (fora do git) e cria conta nova (`contas/<id>/conta.json`). Mover projeto entre contas é pedido ao Claude.
- Tudo o que se cria mora numa conta: `Social-Midia/contas/<conta>/…` (E-07). Telas novas leem de lá.
- Janela segura: `contextIsolation` ligado, `nodeIntegration` desligado; o renderer só fala com o Node pelo `preload` (lista fechada de funções).
- Segredos (chaves de API, tokens da Meta) só pelo nome da variável; nunca no código nem na tela.
- Visual: tokens em `src/renderer/estilo/tokens.css`. Inspirado no clima do Claude (creme/escuro quente, serifa nos títulos, laranja terroso), sem logo nem nome da Anthropic.
