# Estúdio

Aplicativo de desktop para Windows que junta, numa janela só, tudo o que existe no projeto de vídeos e posts (**Social-Midia**): o que já foi feito, os presets, a biblioteca de imagens, a agenda de postagens e um terminal com o **Claude Code** dentro.

A ideia é simples: o app **mostra e organiza**; quem **cria** o conteúdo é o Claude Code, pelo terminal embutido.

> Versão atual: **1.4.0** · Electron 33 + TypeScript · Windows

---

## O que ele faz

| Tela | Para que serve |
|---|---|
| **Início** | Visão geral das contas e do que está pronto |
| **Contas** | Cada conta com suas pastas e o status de cada peça (fazendo, pronto, agendado, postado). Pedir conteúdo, pedir ajuste, mover peça, criar conta nova |
| **Galeria** | Fotos por dia e álbuns por conta, estilo celular. Adicionar fotos converte HEIC para JPG |
| **Templates** | Presets de vídeo (cortes de reels de referência), capas e carrosséis, com montagem de pedido para o Claude |
| **Filmes e Séries** | Solta um episódio e o app pede ao Claude os cortes em 3 partes, prontas para postar |
| **Banco de imagens** | Busca de fotos e vídeos no Pixabay sem sair do app |
| **Agenda** | Calendário de postagens com editor de legenda (limite de caracteres e hashtags) |
| **Publicação** | Publica no Instagram pela API oficial da Meta (post, carrossel e reel), manual ou automática |
| **Perfil** | Prévia da grade do Instagram com o que já foi e o que está agendado |
| **Terminal** | Claude Code aberto na pasta do Social-Midia. Dá para colar ou arrastar imagem que ela vira anexo |

---

## Como funciona por dentro

```mermaid
flowchart TD
    R[Telas + terminal xterm.js] -- preload: lista fechada de funções --> M[Processo principal Node]
    M --> P[node-pty: PowerShell + claude]
    M --> S[(Pasta Social-Midia)]
    P --> S
```

- **Processo principal** (`src/main`): janela, terminal, leitura das pastas, agenda, publicação na Meta.
- **Preload** (`src/preload`): a única ponte entre a tela e o Node, com funções contadas.
- **Telas** (`src/renderer`): HTML, CSS e TypeScript puro, sem framework, empacotados com esbuild.

O app **nunca apaga nem move** arquivo do Social-Midia. Ele só lê, guarda anexos em `.estudio/anexos/` e cria a pasta de conta nova.

---

## Rodando na máquina

Precisa de **Node.js 20+** e do **Claude Code** instalado (`claude` no terminal).

```bash
npm install        # instala as dependências
npm start          # compila e abre o app
npm run dev        # modo de desenvolvimento
npm run typecheck  # confere os tipos
npm run instalador # gera release/Estudio-Setup-<versão>.exe
```

Na primeira vez, escolha a pasta do Social-Midia nas configurações do app.

### Chaves de API

Ficam no `.env` **da pasta do Social-Midia**, nunca neste repositório. O app só mostra o nome do que falta:

| Variável | Para quê |
|---|---|
| `PIXABAY_API_KEY` | Banco de imagens |
| `META_IG_USER_ID` | Conta do Instagram |
| `META_ACCESS_TOKEN` | Token da Meta |
| `META_PAGE_ID` | Página do Facebook ligada ao Instagram |
| `META_GRAPH_VERSION` | Opcional (padrão `v23.0`) |

Ferramentas externas usadas por algumas telas: **ffmpeg** (miniaturas de vídeo) e **Python com pillow-heif** (conversão de HEIC).

---

## Estrutura de pastas

```text
build/              ícone do app
scripts/build.mjs   empacota main, preload e telas em dist/
src/
  main/             processo principal (janela, terminal, galeria, agenda, Meta, contas...)
  preload/          ponte segura com a tela
  renderer/         index.html, app.ts e terminal
    telas/          uma tela por arquivo
    estilo/         tokens.css (cores, fontes, espaços) e app.css
```

`dist/`, `release/` e `node_modules/` são gerados e ficam fora do git.

---

## Segurança

- `contextIsolation` ligado e `nodeIntegration` desligado.
- A tela só fala com o Node pelas funções do `preload`.
- Nenhuma chave aparece no código nem na tela.

---

## Documentação completa

Requisitos, regras, decisões, casos de teste e histórico de versões estão no [`DOCUMENTACAO.md`](DOCUMENTACAO.md).

Projeto pessoal e privado. Todos os direitos reservados.
