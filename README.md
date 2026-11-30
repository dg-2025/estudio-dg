<div align="center">

# 🎬 Estúdio

**Um app de desktop onde o Claude Code cria o conteúdo e você só aprova.**

Galeria, presets de vídeo, agenda e publicação no Instagram numa janela só,<br>
com um terminal do Claude Code embutido do lado.

![Versão](https://img.shields.io/badge/versão-1.4.0-d97757?style=flat-square)
![Plataforma](https://img.shields.io/badge/Windows-0078D6?style=flat-square&logo=windows&logoColor=white)
![Electron](https://img.shields.io/badge/Electron_33-47848F?style=flat-square&logo=electron&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript_7-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Sem framework](https://img.shields.io/badge/UI-sem_framework-2b2622?style=flat-square)

</div>

---

## 💡 A ideia

Criar conteúdo com IA pelo terminal do VS Code funciona, mas é cansativo: para ver uma capa você abre pasta, para mostrar uma imagem ao Claude você não consegue, e a agenda mora em outro lugar.

O **Estúdio** junta tudo isso numa janela com cara de ferramenta de social media:

- 👀 **Você vê** tudo o que já foi feito, organizado por conta.
- 💬 **Você pede** ao Claude Code no terminal ao lado, com imagem arrastada ou colada.
- 📅 **Você agenda**, e o app publica no Instagram pela API oficial da Meta.

> O app **mostra e organiza**. Quem **cria** é o Claude Code. O app nunca apaga nem move os seus arquivos.

---

## ✨ O que tem dentro

| | Tela | O que faz |
|:-:|---|---|
| 🏠 | **Início** | As contas e o que está pronto para postar |
| 👥 | **Contas** | Cada conta com suas pastas e o status de cada peça: *fazendo → pronto → agendado → postado* |
| 🖼️ | **Galeria** | Fotos por dia e álbuns, estilo celular. Fotos HEIC do iPhone viram JPG sozinhas |
| 🎞️ | **Templates** | Mais de 300 efeitos recortados de reels de referência, capas e carrosséis. Junte efeitos e mande o pedido pro Claude |
| 🍿 | **Filmes e Séries** | Solte um episódio e receba 3 cortes prontos para postar em sequência |
| 🔎 | **Banco de imagens** | Busca de fotos e vídeos no Pixabay sem sair do app |
| 📅 | **Agenda** | Calendário de postagens com editor de legenda (conta caracteres e hashtags) |
| 🚀 | **Publicação** | Post, carrossel e reel no Instagram, na mão ou no automático |
| 📱 | **Perfil** | Prévia da sua grade do Instagram com o que já foi e o que vem aí |
| ⌨️ | **Terminal** | O Claude Code de sempre, aberto na pasta do conteúdo |

---

## 🔄 Como um post nasce

```mermaid
flowchart LR
    A[Você escolhe um preset<br>ou descreve a ideia] --> B[Claude Code cria<br>no terminal]
    B --> C[A peça aparece<br>na conta como 'pronto']
    C --> D[Você agenda]
    D --> E[O app publica<br>no Instagram]
```

---

## 🧱 Por dentro

```mermaid
flowchart TD
    R[Telas + terminal xterm.js] -- preload: lista fechada de funções --> M[Processo principal Node]
    M --> P[node-pty: PowerShell + claude]
    M --> S[(Pasta de conteúdo)]
    M --> API[API da Meta e do Pixabay]
    P --> S
```

| Camada | Tecnologia |
|---|---|
| App | Electron 33 + TypeScript 7 |
| Terminal | node-pty + xterm.js |
| Telas | HTML, CSS e TypeScript puro, empacotados com esbuild |
| Instalador | electron-builder (NSIS) |
| Fontes | Source Serif 4, Inter e JetBrains Mono, embutidas |

O visual usa tokens de design em [`src/renderer/estilo/tokens.css`](src/renderer/estilo/tokens.css): fundo escuro quente, creme, serifa nos títulos e laranja terroso.

---

## 🚀 Rodando

**Precisa de:** Node.js 20+, o [Claude Code](https://docs.anthropic.com/claude-code) instalado e, para algumas telas, ffmpeg e Python com `pillow-heif`.

```bash
git clone https://github.com/dg-2025/estudio-dg.git
cd estudio-dg
npm install
npm start
```

Na primeira vez, aponte o app para a sua pasta de conteúdo.

| Comando | O que faz |
|---|---|
| `npm start` | Compila e abre o app |
| `npm run dev` | Modo de desenvolvimento |
| `npm run typecheck` | Confere os tipos |
| `npm run instalador` | Gera `release/Estudio-Setup-<versão>.exe` |

### 🔑 Chaves de API

Ficam no `.env` **da pasta de conteúdo**, nunca neste repositório. O app só mostra o nome do que falta.

| Variável | Para quê |
|---|---|
| `PIXABAY_API_KEY` | Banco de imagens |
| `META_IG_USER_ID` | Conta do Instagram |
| `META_ACCESS_TOKEN` | Token da Meta |
| `META_PAGE_ID` | Página do Facebook ligada ao Instagram |
| `META_GRAPH_VERSION` | Opcional (padrão `v23.0`) |

---

## 📁 Pastas

```text
build/              ícone do app
scripts/build.mjs   empacota tudo em dist/
src/
  main/             processo principal: janela, terminal, galeria, agenda, Meta, contas
  preload/          a ponte segura entre a tela e o Node
  renderer/         index.html, app e terminal
    telas/          uma tela por arquivo
    estilo/         tokens.css e app.css
```

---

## 🔒 Segurança

- `contextIsolation` ligado e `nodeIntegration` desligado.
- A tela só fala com o Node por uma lista fechada de funções no `preload`.
- Nenhuma chave no código, no repositório ou na tela.

---

## 📚 Documentação completa

Requisitos, regras de negócio, decisões de arquitetura, casos de teste e o histórico de cada versão estão no [`DOCUMENTACAO.md`](DOCUMENTACAO.md).

<div align="center">

---

Feito por **Daniel**, com o Claude Code como parceiro de código.<br>
<sub>Projeto pessoal. Código aberto para leitura; todos os direitos reservados.</sub>

</div>
