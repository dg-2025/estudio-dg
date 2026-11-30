# Documentação do Software — Estúdio DG

| Campo | Valor |
|---|---|
| **Versão do documento** | 1.18 |
| **Data** | 30/11/2026 |
| **Autor(es)** | Daniel (responsável), Claude Code |
| **Status** | Rascunho |
| **Aprovado por** | Daniel ("pode começar", 15/11/2026) |

## Histórico de Revisões

| Versão | Data | Autor | Descrição da alteração |
|---|---|---|---|
| 1.0 | 15/11/2026 | Claude Code | Criação do documento com o plano E-01 (seis sprints) aprovado na conversa. |
| 1.1 | 16/11/2026 | Claude Code | E-01/S01: janela com menu lateral e visual por tokens, terminal com o Claude Code na pasta do Social-Midia (node-pty + xterm.js), imagem colada ou arrastada vira anexo em `.estudio/anexos/`, painel que abre, fecha, muda de largura e reinicia, pasta configurável. Testado: `npm run typecheck` e `npm run build` sem erro; CT-01, CT-02 e CT-04 conferidos com print automático da janela (`ESTUDIO_PRINT`, `ESTUDIO_TESTE_COLAR`); CT-03, CT-05 e CT-06 pendentes de teste manual do Daniel. SQL: nenhum. |
| 1.2 | 16/11/2026 | Claude Code | E-01/S02: galeria (capas, carrosséis lâmina por lâmina, reels tocando, folhas) lida de `projetos/*/3-final`, com filtros, atualização ao vivo quando algo muda e visualizador em tela cheia (Mandar pro Claude, Mostrar na pasta, navegação por teclado); vitrine dos 25 presets do motor de posts com exemplos renderizados e "Pedir um novo"; protocolo `estudio://` com miniaturas em cache. Testado: `npm run typecheck` e `npm run build` sem erro; CT-20 a CT-24 conferidos com print automático (galeria 38 peças em 4 projetos, carrossel na 2ª lâmina, presets). SQL: nenhum. |
| 1.3 | 16/11/2026 | Claude Code | E-01/S03: biblioteca com as pastas de material (suas fotos, fotos dos posts, recortes com fundo xadrez, vídeos do banco, referências premium e as 726 referências) e busca no Pixabay dentro do app (fotos e vídeos, marca as já usadas, baixa pra biblioteca anotando em `FONTES.md` e `banco-usadas.json`); status do Voicebox no rodapé do menu; miniatura de PNG mantém transparência. Testado: `npm run typecheck` e `npm run build` sem erro; CT-40 a CT-44 com print automático; download real conferido (banco-barbear-6560988.jpg). SQL: nenhum. |
| 1.4 | 16/11/2026 | Claude Code | E-01/S04: agenda local em `Social-Midia/agenda/agenda.json` (o Claude também agenda editando o arquivo; o app percebe e atualiza), calendário do mês com miniaturas e status, lista de próximos, editor de post (conteúdo da galeria, dia, hora, rascunho/agendado, legenda com contador de 2200 caracteres e 30 hashtags, pedir legenda pro Claude, tirar da agenda com confirmação), botão Agendar no visualizador da galeria. D-06 registrada (P-03 resolvida como local). Testado: `npm run typecheck` e `npm run build` sem erro; CT-60 a CT-64 com print automático; validação conferida (post inválido devolve 3 motivos); post de teste criado e tirado. SQL: nenhum. |
| 1.5 | 16/11/2026 | Claude Code | E-01/S05: publicação no Instagram pela API oficial da Meta (post, carrossel e reel), com imagem convertida para JPEG e hospedada como foto temporária não publicada da Página (apagada depois), reel por upload resumable, nova tentativa com recorte 4:5 se a Meta recusar a proporção 3:4, link do post gravado na agenda; rodada a cada minuto com a publicação automática ligada (começa desligada) e trava de 6 h para post atrasado; tela de Publicação (conta conectada, passo a passo do que falta, interruptor, fila, erros com Tentar de novo, publicados); Publicar agora no editor. Galeria ao vivo só avisa mudança real. D-07 registrada (P-02: escrito do zero). Testado: `npm run typecheck` e `npm run build` sem erro; CT-80 e CT-85 conferidos (sem configuração devolve as variáveis que faltam; automática começa desligada); CT-81 a CT-84 dependem da conta na Meta (P-01) e ficam pendentes. SQL: nenhum. |
| 1.6 | 16/11/2026 | Claude Code | E-01/S06: instalador do Windows (NSIS, `npm run instalador` → `release/Estudio-Setup-1.0.0.exe`, 84 MB, atalho na área de trabalho e no Iniciar, escolhe a pasta), node-pty fora do asar, fontes e xterm empacotados pelo esbuild; User-Agent sem acento e protocolo repassando só o Range (o nome "Estúdio" quebrava as requisições no app empacotado). Validação final: `npm run typecheck` e `npm run build` sem erro; app empacotado (`release/win-unpacked`) aberto com print automático: galeria, terminal com o Claude Code e busca no Pixabay funcionando. E-01 concluída. Pendente do Daniel: instalar o `.exe`, CT-03/CT-05/CT-06 na mão e P-01 (conta na Meta) para CT-81 a CT-84. SQL: nenhum. |
| 1.7 | 16/11/2026 | Claude Code | E-02/S07: vídeo vira miniatura (quadro em 1 s tirado com o ffmpeg, em cache) e o vídeo só carrega no hover ou ao abrir; editor de post desenhado uma vez só (cada clique muda só o pedaço que mudou) e com status "Já publiquei"; animações (entrada em cascata, imagem surgindo ao carregar com brilho de espera, modal e visualizador entrando e saindo, lâmina deslizando do lado certo, barra no item ativo do menu, botão afundando no clique; respeita "reduzir movimento" do Windows). S08 (abas de conta) tirada a pedido do Daniel: ele troca no próprio terminal (Ctrl+C e `claude-pessoal`). Testado: `npm run typecheck` e `npm run build` sem erro; "Novo post" abre em 49 ms com 35 itens e trocar o conteúdo leva 6 ms (antes travava); prints da galeria de reels e do editor. SQL: nenhum. |
| 1.8 | 16/11/2026 | Claude Code | E-02/S09: galeria estilo celular, com Fotos (tudo por dia: Hoje, Ontem, data; filtros Tudo, Criações, Suas fotos, Vídeos) e Álbuns (um por projeto e um por pasta de material, capa em mosaico, abrir e voltar); Adicionar fotos (escolher ou arrastar com a galeria aberta) copia para `fotos minhas/` e converte HEIC para JPG com o pillow-heif, sem apagar o original; botão para converter os HEIC que já estavam lá; Biblioteca virou Banco de imagens (só o Pixabay; as pastas foram para os Álbuns). Testado: `npm run typecheck` e `npm run build` sem erro; os 4 HEIC do Daniel convertidos pelo app (IMG_2331, 2843, 2865, 2894) e aparecendo em Hoje; prints de Fotos e Álbuns. SQL: nenhum. |
| 1.9 | 16/11/2026 | Claude Code | E-02/S10: tela Perfil com a cara do Instagram nas cores do estúdio (@, avatar com anel na cor de acento, posts/seguidores/seguindo, nome, bio, link, Editar e Compartilhar perfil, destaques Novo, Já postei, Agenda e Galeria, abas Posts, Reels e Planejados, grade 3:4 do mais novo pro mais antigo com relógio nos que ainda não foram ao ar); dados em `agenda/perfil.json` começando pelo print do Daniel; editar perfil com foto escolhida entre as dele e bio com limite de 150; seguidores vêm da Meta quando a conta estiver conectada. Os 2 reels que já estavam no ar foram registrados como publicados (horário estimado: noite de 15/11). E-02 concluída e instalador gerado de novo. Testado: `npm run typecheck` e `npm run build` sem erro; prints do Perfil e do Editar perfil. SQL: nenhum. |
| 1.10 | 20/11/2026 | Claude Code | E-03/S11: menu Presets vira **Templates**, com as abas Vídeo (os 26 efeitos do motor de reels tocando em loop no hover, em "Sobre o vídeo" e "Com a pessoa recortada"; clicar abre grande com **Usar este**, que começa "/efeitos <nome> " no terminal; **Atualizar amostras** pede ao Claude o script) e Foto (os modelos de post de antes). Loops gerados pelo `amostras-efeitos.py` do Social-Midia (E-07 de lá); D-12 registrada. Testado: `npm run typecheck` e `npm run build` sem erro; CT-26 conferido com print automático (grade, card tocando no hover, visualizador do holofote). SQL: nenhum. |
| 1.11 | 20/11/2026 | Claude Code | E-04/S12 e S13: palco ao vivo nos Templates. O motor ganhou `reels-vlog/palco` (E-08 de lá); clicar num efeito liga o servidor do palco com o próprio Electron e mostra o efeito tocando pelo player do Remotion, com o painel de ajustes montado a partir dos props de exemplo (texto, barras, cor, grupos), Restaurar, Usar com estes ajustes e setas entre efeitos; sem o palco, o loop MP4. Correções achadas no teste: sem desfoque no fundo do palco (o `backdrop-filter` escondia o iframe), `allow="autoplay"` no iframe, `Html5Video` só no palco. D-13 registrada. Testado: `typecheck` e `build` sem erro; os 26 efeitos tocando no palco; no app, servidor ligando sozinho e desligando ao fechar, ajuste de texto e altura mudando o titulo-atras, holofote pausado num quadro com luz e palavra. SQL: nenhum. |
| 1.12 | 20/11/2026 | Claude Code | E-04/S14: versão 1.1.0 e instalador `release/Estudio-Setup-1.1.0.exe` gerado de novo. Conferido no app empacotado (`release/win-unpacked`): Templates abrindo o holofote no palco ao vivo, com o servidor ligado pelo próprio app (sem Node no PATH) e desligado ao fechar. E-04 concluída. SQL: nenhum. |
| 1.13 | 21/11/2026 | Claude Code | E-05/S15: Templates refeitos a pedido do Daniel ("tira tudo que tem de preset… presets de vídeo e de capas… separar carrosséis, capas e presets… quero só o corte do vídeo"). Três abas: **Presets de vídeo** (347 efeitos recortados de 31 reels de referência, E-09 do Social-Midia), **Capas** e **Carrosséis**. Layout do animaqui: menu de categorias e de vídeos de referência com busca à esquerda, clipes no meio, detalhe à direita (clipe, "no vídeo original" no momento do efeito, pra pedir, fica bom em, precisa de, de onde veio) e barra de **montagem** para juntar efeitos e pedir "/montar … com <conteúdo>". O painel do Claude recolhe ao abrir a tela. Os efeitos antigos do motor (RF-28 a RF-31, palco ao vivo) saíram da tela; o código ficou. D-14 registrada. Testado: `typecheck` e `build` sem erro; prints do app com filtro por categoria e por referência, detalhe tocando, original pulando para o tempo do efeito, montagem com dois itens, aba Capas. SQL: nenhum. |
| 1.14 | 21/11/2026 | Claude Code | E-05/S16: versão 1.2.0 e instalador `release/Estudio-Setup-1.2.0.exe`. Conferido no app empacotado: Templates abre com os 347 presets de vídeo. SQL: nenhum. |
| 1.16 | 29/11/2026 | Claude Code | E-06/S17 a S21: motor de cortes no Social-Midia (E-11 de lá: `cortes.py`, composição `corte-serie`, skill `/cortes`) e menu **Filmes e Séries** (RF-140 a RF-144, RN-17): soltar ou escolher o episódio, série/temporada/episódio adivinhados pelo nome, **Fazer cortes** manda o `/cortes` pro terminal, partes em ordem com Ver, Pedir ajuste e Agendar. Piloto Rick and Morty T9E01: 3 partes de 65, 69 e 82 s. Achado no teste: buscar quadro a quadro com `-ss` saía ~8 s fora no episódio (stream começa em 22 s); a folha passou a sair do mesmo corte do clipe. Versão 1.3.0 e `release/Estudio-Setup-1.3.0.exe`. Testado: `typecheck` e `build` sem erro; CT-140 e CT-143 (ver) com print do app empacotado; quadros conferidos nas 3 partes (janela, tela cheia, destaque, congelado). CT-141, CT-142 e o Pedir ajuste/Agendar do CT-143 ficam para o teste manual do Daniel. SQL: nenhum. |
| 1.17 | 30/11/2026 | Claude Code | E-07/S22 a S26: tudo organizado por conta. No Social-Midia (E-12 de lá) `projetos/` virou `contas/<conta>/` com `conta.json`, cortes em `<série>/temporada-NN/episodio-NN/` e `3-final/` só com o que vai pro ar. No app: menu **Contas** (uma por pasta, com a cor e quantos prontos), tela da conta com as pastas de verdade e o status de cada peça (fazendo, pronto, agendado, postado, pela agenda), **Pedir conteúdo**, **Pedir ajuste/Continuar**, **Mover pra uma conta** (Sem conta) e **Nova conta**; Início com as contas; Galeria com álbuns por conta; Filmes e Séries lê das contas e escolhe a conta; Templates agrupados por vídeo de referência (efeitos em ordem, **Ver o vídeo inteiro**, **Pedir um vídeo nesse estilo**, **Copiar pedido**). Versão 1.4.0 e `release/Estudio-Setup-1.4.0.exe`. Testado: `typecheck` e `build` sem erro; CT-150 a CT-155 com print automático. SQL: nenhum. |
| 1.18 | 30/11/2026 | Claude Code | `README.md` com a apresentação do app (ideia, telas, fluxo de um post, arquitetura, como rodar, variáveis só pelo nome) e repositório público no GitHub (`dg-2025/estudio-dg`). Sem mudança de código. SQL: nenhum. |
| 1.15 | 29/11/2026 | Claude Code | E-06 em conversa: painel Filmes e Séries para contas de engajamento. Decisões D-15 a D-22, pendências P-04 a P-07 (postagem, contas e curiosidades para depois) e sprints S17 a S21 propostas na 2.8. Sem código. SQL: nenhum. |

---

## Sumário

1. [Visão Geral](#1-visão-geral)
2. [Escopo do Projeto](#2-escopo-do-projeto)
3. [Requisitos Funcionais](#3-requisitos-funcionais)
4. [Requisitos Não Funcionais](#4-requisitos-não-funcionais)
5. [Regras de Negócio](#5-regras-de-negócio)
6. [Projeto e Arquitetura do Software](#6-projeto-e-arquitetura-do-software)
7. [Plano e Casos de Teste](#7-plano-e-casos-de-teste)
8. [Matriz de Rastreabilidade](#8-matriz-de-rastreabilidade)
9. [Glossário](#9-glossário)
10. [Anexos e Referências](#10-anexos-e-referências)

---

## 1. Visão Geral

### 1.1 Propósito do documento
Descrever o que o Estúdio DG faz e o que vai ser feito (2.8), para o Daniel e o Claude Code trabalharem pelo mesmo mapa.

Como ler os IDs:

| Faixa | Domínio |
|---|---|
| RF-01 a RF-19 | Janela e terminal (S01) |
| RF-20 a RF-39 | Galeria e templates (S02, S11) |
| RF-40 a RF-59 | Biblioteca, banco de imagens e Voicebox (S03) |
| RF-60 a RF-79 | Agenda (S04) |
| RF-80 a RF-99 | Publicação na Meta (S05) |
| RF-140 a RF-149 | Filmes e Séries (E-06) |
| RF-150 a RF-159 | Contas (E-07) |

### 1.2 Descrição resumida do sistema
Aplicativo de desktop para o Windows que junta, numa janela com cara de ferramenta de social media, tudo o que existe no projeto Social-Midia: o que já foi feito (capas, carrosséis, reels), os presets visuais, a biblioteca de fotos e o banco de imagens, a agenda de postagens e um terminal com o Claude Code, que é quem cria o conteúdo.

| Parte | Quem usa | O que faz |
|---|---|---|
| Terminal | Daniel | Conversa com o Claude Code na pasta do Social-Midia, com imagem arrastada ou colada |
| Galeria / Templates / Biblioteca | Daniel | Ver o conteúdo sem navegar em pasta |
| Agenda / Publicação | Daniel e Claude Code | Programar e publicar os posts do perfil |

#### Dor que resolve
- O Daniel trabalha pelo terminal do VS Code, que é feito para código: para ver uma capa ou um carrossel precisa navegar em pastas, e não consegue mandar imagem para o Claude (informado pelo Daniel, 15/11/2026).

#### Público e papéis

| Público | Papel no sistema | Como usa |
|---|---|---|
| Daniel | Dono e único usuário | Abre o app no PC, vê o conteúdo e conversa com o Claude Code |

### 1.3 Stakeholders

| Nome / Papel | Responsabilidade | Contato |
|---|---|---|
| Daniel | Product Owner e usuário | A confirmar |
| Claude Code | Desenvolvimento | — |

---

## 2. Escopo do Projeto

### 2.1 Objetivos do projeto
- Trocar o VS Code pelo estúdio no dia a dia de criação de conteúdo (informado pelo Daniel).
- Deixar o Claude Code cuidar da rede social do Daniel: criar, agendar e publicar (informado pelo Daniel).

### 2.2 In Scope (Dentro do escopo)
- Janela com menu lateral, tela de início e visual próprio (RF-01).
- Terminal com o Claude Code na pasta do Social-Midia, com imagem colada ou arrastada (RF-02 a RF-05).
- Pasta do Social-Midia configurável (RF-06).
- Galeria do que já foi feito e visualizador em tela cheia (RF-20 a RF-24).
- Templates: os efeitos de vídeo do motor de reels tocando em loop e os modelos de foto do motor de posts (RF-25 a RF-29).
- Biblioteca de material e banco do Pixabay dentro do app (RF-40 a RF-43).
- Status do Voicebox (RF-44).
- Agenda de postagens com calendário e editor (RF-60 a RF-65).
- Publicação no Instagram pela API oficial da Meta, manual ou automática (RF-80 a RF-85); teste real depende da P-01.
- Instalador `.exe` do Windows (RNF-03).
- Miniatura de vídeo, editor sem travar e animações (RF-100 a RF-103).
- Galeria estilo celular com Fotos por dia, Álbuns e Adicionar fotos (RF-120 a RF-124).
- Perfil com a cara do Instagram para montar o portfólio (RF-130 a RF-133).
- Filmes e Séries: episódio vira 3 partes em sequência pelo `/cortes` do Social-Midia (RF-140 a RF-144).
- Contas: tudo o que se cria mora numa conta, com as pastas e o status de cada peça (RF-150 a RF-157).

### 2.3 Out of Scope (Fora do escopo)
- Editar vídeo ou post na mão dentro do app: quem cria é o Claude Code pelo terminal (D-05).
- Vender o app ou usar em outro PC: A confirmar.

### 2.4 Premissas
- O Claude Code está instalado e no PATH (`claude`), e o projeto Social-Midia existe em `C:\Users\DG\Documents\Social-Midia`.

### 2.5 Restrições
- Só Windows (PC do Daniel).
- A publicação só acontece com o app aberto (D-06) e só depois de configurar a conta na Meta: `META_IG_USER_ID`, `META_ACCESS_TOKEN` e `META_PAGE_ID` no `.env` do Social-Midia (P-01).
- O instalador não é assinado: o Windows mostra o aviso do SmartScreen na primeira vez ("Mais informações" > "Executar assim mesmo").

### 2.6 Riscos identificados

| ID | Risco | Probabilidade | Impacto | Mitigação |
|---|---|---|---|---|
| R-01 | Publicação automática exige app na Meta, conta profissional e Business Manager; a conta @zapcrud já foi desativada uma vez | A confirmar | Alto | Só API oficial da Meta (`src/main/meta.ts`), automática desligada por padrão e trava de 6 h para post atrasado |

### 2.7 Entregáveis
- Repositório `estudio-dg` (local, branch `main`).
- App rodando com `npm start` e instalador `release/Estudio-Setup-1.3.0.exe` (`npm run instalador`).

### 2.8 Evoluções planejadas

**Em andamento:** nada (E-07 concluída em 30/11/2026). Próximo: P-04, P-06, P-07 e P-08 quando o Daniel quiser.

#### E-07 — Tudo organizado por conta — Concluída em 30/11/2026

Pedido do Daniel em 30/11/2026: "sinto falta dessa organização da saída em todo o estúdio… vou ter cinco contas pra cuidar… aqui eu não enxergo jeito de escalar por falta de organização… nos templates tem coisas do mesmo vídeo espalhadas… quero separado em pastas, bonitinho, que nem meus projetos no VS Code". Modelo: a saída da antiga `central-de-cortes` (`saida/<série>/<temporada>/<episódio>/Parte_N.mp4`). Aprovado: "é por esse caminho… direto e reto, trabalhe até terminar".

Decisões:

| ID | Decisão |
|---|---|
| D-23 | Tudo começa pela **conta**. No disco: `Social-Midia/contas/<conta>/conta.json` + pastas de grupo opcionais (série/temporada) + um projeto por assunto (`AAAA-MM-DD_assunto/1-brutos, 2-trabalho, 3-final`). O app mostra exatamente essas pastas. |
| D-24 | O status de cada peça sai de onde já existe, sem cadastro novo: projeto sem nada no `3-final` = **fazendo**; peça no `3-final` = **pronto**; na agenda agendada = **agendado**; publicada (ou "Já publiquei") = **postado**. |
| D-25 | `3-final/` só com o que vai pro ar, com nome limpo. Versões e prévias vão para `2-trabalho/versoes/` (nada apagado). |
| D-26 | O app pode **criar** conta (pasta + `conta.json`), nunca mover nem apagar. Mover projeto entre contas é pedido ao Claude (**Mover pra uma conta**). |
| D-27 | Contas iniciais: Daniel (@_dg__7), ZapCrud, Filmes e Séries (cortes), Curiosidades e **Sem conta** (testes e trabalhos sem dono). |
| D-28 | Templates: o padrão é **por vídeo de referência** (os efeitos de um mesmo reel juntos, na ordem do vídeo), com os tipos de efeito como segundo jeito de ver. |

Pendências:

| ID | Pendência | Bloqueia |
|---|---|---|
| P-08 | As outras contas (são 5) e de quem são os itens de **Sem conta** (personagem-teste, cardápios, tutorial do GV5 Insight). | Nada: conta nova se cria no app; mover é pedido ao Claude |
| P-09 | Templates "de simulação": o Claude recriar cada efeito como peça genérica (com fotos e textos trocáveis) a partir do vídeo, em vez de só o recorte do reel. | Evolução futura |

Sprints (todas concluídas em 30/11/2026):

| Sprint | O que entrega | Pronto quando |
|---|---|---|
| ✅ S22 — Pastas por conta (Social-Midia, E-12) | `contas/<conta>/conta.json`, projetos movidos, `3-final` limpo, `cortes.py --conta`, scripts, agenda, skills e `CLAUDE.md` | Nenhum arquivo perdido (234 rastreados conferidos) e `achar_projeto` achando o episódio pelo id |
| ✅ S23 — Leitura das contas (app) | `src/main/contas.ts` (árvore, peças, status pela agenda, conta nova); galeria, cortes e vigia lendo `contas/` | `typecheck` sem erro |
| ✅ S24 — Telas | Menu Contas, tela da conta, Nova conta, Início com as contas, Galeria por conta, conta no Filmes e Séries, Templates por vídeo | Prints da conta Daniel, Filmes e Séries, Templates e Galeria |
| ✅ S25 — Documentação | Este documento e o do Social-Midia | RF/RN/CT/matriz preenchidos |
| ✅ S26 — Validação e instalador | `typecheck`, `build`, prints e `release/Estudio-Setup-1.4.0.exe` | Instalador gerado |

#### E-06 — Painel Filmes e Séries (contas de engajamento) — Concluída em 29/11/2026

Pedido do Daniel em 29/11/2026: levar para dentro do estúdio a ideia da antiga `central-de-cortes` (Python + Groq, abandonada), num painel separado de **Filmes e Séries**, para alimentar contas só de engajamento, sem mostrar o rosto. Papéis das contas (informado pelo Daniel): a **conta de cortes** é o treino, para criar o hábito de postar todo dia, sem querer competir com as contas gigantes; a **conta de curiosidades sobre filmes e séries** é a aposta, porque o nicho está chegando agora e o conteúdo é dele. O código da `central-de-cortes` não é reaproveitado.

Assuntos: 1. Escolha dos momentos (fechado) · 2. Formato (fechado) · 3. Identidade visual (legenda fechada; estética depois) · 4. Fluxo de uso (fechado) · 5. Postagem (em conversa) · 6. Várias contas · 7. Curiosidades.

Decisões:

| ID | Decisão |
|---|---|
| D-15 | Quem escolhe os momentos, escreve a narração e monta os cortes é o Claude Code no terminal do estúdio. Nada de Groq nem de outra API de IA. Transcrição com o Whisper local, voz pelo Voicebox. |
| D-16 | Cada episódio vira **3 partes em sequência**, feitas de 3 momentos fortes em ordem (os ganchos que dão vontade de ver a série), pulando o que é morno. Cada parte termina no auge e chama a próxima no perfil. |
| D-17 | Narração curta na voz do Daniel (Voicebox) no começo de cada parte, dando o contexto e ligando uma parte à outra. |
| D-18 | Duração de 60 a 90 s por parte, na velocidade normal (sem acelerar), cortando quando a cena chega no auge, não num tempo fixo. |
| D-19 | Vertical com a cena numa janela no meio, faixa de cima (série e "PARTE N") e faixa de baixo (legenda) nas cores da conta. Assinatura: a janela cresce até virar tela cheia nos momentos fortes, com a câmera indo ao rosto ou ao detalhe; a câmera nunca fica parada; congela no gancho final com zoom, a voz do Daniel e "PARTE N+1 no perfil"; destaque (círculo) no detalhe que passa batido. Onde e quando focar é decidido pelo Claude olhando os quadros, não por rastreador automático. Movimento feito no Remotion do Social-Midia. |
| D-20 | Episódios **dublados em português**. |
| D-21 | Legenda cinética do estúdio: 2 ou 3 palavras por vez, a palavra falada acesa na cor da conta, na faixa de baixo (por cima da cena, com sombra, quando ela está em tela cheia); a narração do Daniel com cor ou estilo diferente. Estética geral da conta fica para depois. |
| D-22 | Fluxo: no painel Filmes e Séries o Daniel arrasta o episódio e marca série, temporada e episódio; **Fazer cortes** começa `/cortes <episódio>` no terminal; as 3 partes aparecem em ordem com **Ver**, **Pedir ajuste** e **Agendar**. |

Pendências:

| ID | Pendência | Bloqueia |
|---|---|---|
| P-04 | Postagem automática: fora da E-06 por enquanto (Daniel, 29/11/2026: "esquece postagem automática, vamos focar só no motor"). Em conversa: Instagram pela API da Meta; TikTok e Shorts com **Baixar pra postar**. | Evolução futura |
| P-05 | Várias contas: pastas, menu e status resolvidos na E-07; falta perfil, agenda e Meta por conta. | Evolução futura |
| P-06 | Conta de curiosidades: formato e motores. | Evolução futura |
| P-07 | Estética das contas (cores, fontes, nome). Até lá, cores provisórias. | Visual final, não o motor |

Sprints (aprovadas pelo Daniel em 29/11/2026: "começa até terminar"; todas concluídas). O motor mora no Social-Midia (E-11 de lá); o estúdio só ganha o painel:

| Sprint | O que entrega | Pronto quando |
|---|---|---|
| ✅ S17 — Preparar o episódio (Social-Midia) | `/cortes <episódio>` cria `projetos/<data>_<série>-tXeY/`, transcreve com o Whisper local (tempo por palavra), marca as trocas de cena (ffmpeg) e tira quadros de cada cena para o Claude olhar | Rick and Morty T9E01 com transcrição, cenas e quadros na pasta |
| ✅ S18 — Composição da parte (Social-Midia) | Composição Remotion `CorteSerie`: janela com faixas, legenda cinética, câmera em movimento por pontos-chave, janela virando tela cheia, destaque no detalhe, congelamento final com "PARTE N+1 no perfil" | Uma parte de teste renderizada com um roteiro escrito à mão |
| ✅ S19 — Motor completo (Social-Midia) | O Claude escolhe os 3 momentos, escreve a narração, gera a voz no Voicebox (tom `constante`), monta o roteiro de câmera e renderiza as 3 partes em `3-final/`; pedido de ajuste refaz só a parte pedida | As 3 partes do T9E01 prontas e conferidas pelo Daniel |
| ✅ S20 — Painel Filmes e Séries (estúdio) | Item novo no menu: arrastar o episódio, marcar série, temporada e episódio, **Fazer cortes** (começa `/cortes` no terminal), lista por episódio com as 3 partes em ordem, **Ver**, **Pedir ajuste** e **Agendar** (agenda que já existe) | `typecheck`, `build` e o T9E01 aparecendo no painel |
| ✅ S21 — Validação e instalador 1.3.0 | Episódio novo do começo ao fim pelo app empacotado; `.exe` gerado | Fluxo completo no app instalado |

#### E-05 — Biblioteca de presets de vídeo, capas e carrosséis

Pedido do Daniel em 21/11/2026: tirar os presets antigos (efeitos feitos com a cara dele) e organizar de forma sistemática. **Preset de vídeo = o corte do reel de referência mostrando o efeito**, com nome, como foi usado e o que pedir, para ele ver e pedir para montar ("um edit de carro com esse efeito, usando o banco de imagens"). Capas e carrosséis ficam separados. Quem extrai e corta é o Social-Midia (E-09 de lá: `scripts/referencias.py`, 31 vídeos de `Documents/Remotion`); o app só lê `biblioteca/presets/presets-video.json`.

- [x] **S15 — Templates em três colunas (concluída 21/11/2026):** abas Presets de vídeo, Capas e Carrosséis; menu à esquerda (busca, categorias com contagem, vídeos de referência), grade de clipes tocando no hover, detalhe à direita, barra de montagem e skill `/montar` no Social-Midia.
- [x] **S16 — Instalador 1.2.0 (concluída 21/11/2026):** versão 1.2.0, `release/Estudio-Setup-1.2.0.exe` gerado e a tela conferida no app empacotado. Gerado já, sem esperar o ok, porque o Daniel pediu "imediatamente"; ajustes que ele pedir entram numa S17.

#### E-04 — Palco ao vivo nos Templates e instalador 1.1.0

O palco é do motor (E-08 do Social-Midia): uma página com o `<Player>` do Remotion servida pelo Vite em `localhost:4317`. O app só liga o servidor, mostra a página num iframe e manda os ajustes por mensagem (D-13).

- [x] **S12 — Palco do motor (Social-Midia, E-08/S1) (concluída 20/11/2026):** `reels-vlog/palco/` toca um efeito pelo nome (`?efeito=holofote`), em loop no trecho dele do vídeo de teste, e troca os ajustes ao receber `postMessage`. Pronto quando os 26 tocarem no navegador.
- [x] **S13 — Palco no app (concluída 20/11/2026):** o processo principal liga o servidor do palco (o próprio Electron fazendo o papel de Node) quando a tela Templates abre e desliga ao fechar o app; clicar num efeito abre o palco ao vivo com o painel de ajustes montado a partir dos `props` de exemplo do `catalogo-efeitos.json` (texto, número, cor, ponto X/Y, liga/desliga, listas); **Restaurar** volta ao exemplo; **Usar com estes ajustes** começa "/efeitos <nome> com {ajustes}" no terminal. Sem o servidor, continua o loop MP4 (S11). Pronto quando: `typecheck`, `build` e ajuste mudando o efeito ao vivo.
- [x] **S14 — Instalador 1.1.0 (concluída 20/11/2026):** versão nova, palco conferido no app empacotado (`release/win-unpacked`), `.exe` gerado de novo.
- Depois: efeitos novos a partir dos vídeos do Instagram do Daniel (quando ele mandar).

Última: E-03 — aba Templates (pedido do Daniel em 20/11/2026: "imagina o Canva… aba de template… template de vídeo, template de foto… eu só queria ver o efeito"; caminho deixado com o Claude: "faz do jeito que você achar melhor").

#### E-03 — Templates: ver cada efeito tocando

Inspirada no animaqui (vitrine em que cada peça toca ao vivo). O app continua sem React: quem desenha é o Remotion do Social-Midia, que gera um loop curto por efeito (E-07 do Social-Midia); o app só mostra os MP4, como já faz com os reels (D-12).

- [x] **S11 — Aba Templates (concluída 20/11/2026):** o menu Presets vira **Templates**, com as abas **Vídeo** (os efeitos de `reels-vlog/src/presets/registro.ts`, cada card tocando o loop de `biblioteca/presets-demo/efeitos/<nome>.mp4` no hover, separados em "Sobre o vídeo" e "Com a pessoa recortada") e **Foto** (os modelos de post de hoje, sem mudança). Clicar abre o loop grande no visualizador, com **Usar este** (começa "/efeitos <nome> " no terminal). Efeito sem loop mostra "sem amostra", e o botão **Atualizar amostras** pede ao Claude no terminal para rodar o script da E-07. Pronto quando: `npm run typecheck`, `npm run build` e os efeitos tocando no app.
- Depois, se o Daniel quiser: palco ao vivo com ajustes (texto, cor, velocidade) usando o player do Remotion servido pelo `reels-vlog` em `localhost` (ver Ideias soltas).

A E-01 (Estúdio no desktop, S01 a S06) foi concluída em 16/11/2026; decisões D-01 a D-07 em 6.1. Fica com o Daniel a P-01: configurar a conta na Meta para a publicação real (ver 2.5).

A E-02 (fluidez, galeria estilo celular e perfil, S07 a S10) foi concluída em 16/11/2026; decisões D-08 a D-11 em 6.1.

#### Ideias soltas (ainda sem conversa)

| Ideia | Informado por | Data |
|---|---|---|
| Clicar num post da galeria e mandar para o Claude ("muda a cor desse") | Claude Code, aceito pelo Daniel | 15/11/2026 |
| Palco ao vivo nos Templates: o `reels-vlog` serve uma página com o `<Player>` do Remotion em `localhost`, o app mostra num iframe e manda os ajustes por mensagem; painel montado pelo schema zod de cada efeito | Claude Code | 20/11/2026 |

---

## 3. Requisitos Funcionais

### 3.1 Lista de Requisitos Funcionais

| ID | Descrição | Prioridade | Origem | Status |
|---|---|---|---|---|
| RF-01 | Janela principal com menu lateral (Início, Galeria, Templates, Banco de imagens, Perfil, Agenda, Publicação) e área de conteúdo | Alta | `src/renderer/app.ts:74` | Implementado |
| RF-02 | Painel de terminal que abre o Claude Code na pasta do Social-Midia | Alta | `src/main/terminal.ts:15`, `src/main/main.ts:67` | Implementado |
| RF-03 | Imagem arrastada para a janela (ou escolhida no clipe) é salva e o caminho vai para o terminal | Alta | `src/renderer/app.ts:155`, `src/main/anexos.ts:36` | Implementado |
| RF-04 | Imagem colada (Ctrl+V) no terminal é salva e o caminho vai para o terminal | Alta | `src/renderer/terminal.ts:59`, `src/main/anexos.ts:28` | Implementado |
| RF-05 | Abrir, fechar e mudar a largura do painel do terminal e reiniciar a sessão | Média | `src/renderer/app.ts:108` | Implementado |
| RF-06 | Pasta do Social-Midia configurável, guardada no `config.json` do app | Média | `src/main/main.ts:85`, `src/main/config.ts` | Implementado |
| RF-20 | Galeria lê `projetos/*/3-final` e mostra capas, carrosséis (pasta com 01.png…), reels e folhas, por projeto e do mais novo para o mais antigo | Alta | `src/main/galeria.ts:60` | Implementado |
| RF-21 | Filtro por tipo (Tudo, Capas, Carrosséis, Reels, Folhas) com contagem | Média | `src/renderer/telas/galeria.ts:29` | Implementado |
| RF-22 | Visualizador em tela cheia: carrossel lâmina por lâmina (setas, pontos, teclado), reel tocando, peça anterior/próxima | Alta | `src/renderer/visualizador.ts:16` | Implementado |
| RF-23 | Mandar pro Claude: escreve no terminal o caminho da peça (pasta do carrossel ou arquivo), sem Enter; Mostrar na pasta | Alta | `src/renderer/util.ts:59`, `src/main/main.ts:100` | Implementado |
| RF-24 | Galeria ao vivo: mudança em `projetos/` atualiza a tela aberta ou marca o menu | Média | `src/main/galeria.ts:81`, `src/renderer/app.ts:69` | Implementado |
| RF-25 | Templates, aba Foto: modelos lidos do `registro.ts` do motor de posts, agrupados (camadas, capas, carrosséis) | Alta | `src/main/presets.ts:11` | Implementado |
| RF-26 | Exemplos de cada preset: JSONs de `src/data/posts` cujo resultado está na galeria; sem isso, a imagem do catálogo antigo | Média | `src/main/presets.ts:49` | Implementado |
| RF-27 | Capas e Carrosséis (abas separadas desde a E-05): detalhe com o exemplo grande, **Pedir um novo** começa "/posts <modelo> sobre " no terminal e **Ver os exemplos** abre o visualizador | Média | `src/renderer/telas/templates.ts:200` | Implementado |
| RF-28 | Templates, aba Vídeo: efeitos lidos de `reels-vlog/src/presets/registro.ts`, separados em "Sobre o vídeo" e "Com a pessoa recortada", cada card com o loop de `biblioteca/presets-demo/efeitos/<nome>.mp4` tocando no hover; sem loop, "sem amostra" | Alta | `src/main/presets.ts:71` | Fora da tela desde a E-05 (código mantido) |
| RF-29 | Efeito: clicar abre o loop grande no visualizador (setas passam pelos outros) com **Usar este** (começa "/efeitos <nome> " no terminal); **Atualizar amostras** pede ao Claude para rodar `scripts/amostras-efeitos.py` | Média | `src/renderer/telas/templates.ts:23` | Fora da tela desde a E-05 (código mantido) |
| RF-30 | Palco ao vivo: clicar num efeito liga o servidor do palco do motor (`reels-vlog/palco`, 127.0.0.1:4317) com o próprio Electron como Node e mostra o efeito tocando pelo player do Remotion num iframe; sem o palco, abre o loop MP4 (RF-29) com o motivo | Alta | `src/main/palco.ts:48` | Fora da tela desde a E-05 (código mantido) |
| RF-31 | Ajustes ao vivo: painel montado a partir dos props de exemplo que o palco manda (texto, número em barra, cor, liga/desliga, grupos para pontos e listas); cada mudança vai ao palco por mensagem; **Restaurar o exemplo**; **Usar com estes ajustes** começa "/efeitos <nome> com estes ajustes: {…}" no terminal; setas trocam de efeito | Alta | `src/renderer/palco.ts:55` | Fora da tela desde a E-05 (código mantido) |
| RF-32 | Templates, aba **Presets de vídeo**: efeitos lidos de `biblioteca/presets/presets-video.json` (Social-Midia, E-09), cada card com o clipe do reel de referência tocando no hover | Alta | `src/main/presets.ts:111` | Implementado |
| RF-33 | Menu à esquerda (jeito do animaqui): busca, **Efeitos** por categoria (Transições, Texto e títulos, Câmera e movimento, Gráficos e UI, Recorte, Cor/luz/textura, Telas e molduras, Legendas) e **Vídeos de referência** com nicho e contagem; Capas e Carrosséis têm o próprio menu | Alta | `src/renderer/telas/templates.ts:79` | Implementado |
| RF-34 | Detalhe à direita: clipe em loop, **No vídeo original** (o reel inteiro a partir do momento do efeito), descrição, "pra pedir", "fica bom em", "precisa de", dificuldade e link para o vídeo de referência | Alta | `src/renderer/telas/templates.ts:148` | Implementado |
| RF-35 | Montagem: **Pôr na montagem** junta vários efeitos numa barra embaixo; escolhe o conteúdo (banco de imagens, vídeo seu, fotos suas, só texto) e **Pedir pra montar** começa "/montar <ids> com <conteúdo>. Assunto: " no terminal (skill `/montar` do Social-Midia). O painel do Claude recolhe ao entrar na tela e volta ao pedir | Alta | `src/renderer/telas/templates.ts:241` | Implementado |
| RF-40 | Biblioteca: seções Suas fotos, Fotos dos posts, Recortes, Vídeos do banco, Referências premium e Referências, lidas das pastas do Social-Midia | Alta | `src/main/biblioteca.ts:49` | Implementado |
| RF-41 | Grade por seção com miniaturas (recortes em fundo xadrez), vídeo toca ao passar o mouse, visualizador com Mandar pro Claude | Média | `src/renderer/telas/biblioteca.ts:12` | Implementado |
| RF-42 | Busca no Pixabay (fotos ou vídeos, em português), marcando as já usadas | Alta | `src/main/pixabay.ts:57`, `src/renderer/telas/biblioteca.ts:60` | Implementado |
| RF-43 | Baixar do Pixabay pra biblioteca (foto em `public/posts/fotos`, vídeo em `public/broll/banco`) com registro em `FONTES.md` e `banco-usadas.json` | Alta | `src/main/pixabay.ts:84`, `src/renderer/telas/biblioteca.ts:111` | Implementado |
| RF-44 | Status do Voicebox (127.0.0.1:17493) no rodapé do menu, atualizado a cada 30 s | Baixa | `src/main/servicos.ts:15`, `src/renderer/app.ts:76` | Implementado |
| RF-60 | Agenda guardada em `Social-Midia/agenda/agenda.json` (formato: id, quando local AAAA-MM-DDTHH:mm, formato post/carrossel/reel, arquivos, legenda, status) | Alta | `src/main/agenda.ts:33` | Implementado |
| RF-61 | Calendário do mês (domingo a sábado) com miniaturas e hora de cada post, cor pelo status, navegação de mês e lista de próximos | Alta | `src/renderer/telas/agenda.ts:20` | Implementado |
| RF-62 | Editor de post: escolher conteúdo da galeria, dia, hora, rascunho ou agendado, legenda com contador | Alta | `src/renderer/telas/agenda.ts:84` | Implementado |
| RF-63 | Agendar direto do visualizador da galeria | Média | `src/renderer/app.ts:80` | Implementado |
| RF-64 | Pedir legenda pro Claude: salva como rascunho e escreve no terminal o pedido com o caminho e o id do post | Média | `src/renderer/telas/agenda.ts:182` | Implementado |
| RF-65 | Agenda ao vivo: mudança no `agenda.json` (inclusive feita pelo Claude) atualiza o calendário | Média | `src/main/agenda.ts:90`, `src/renderer/app.ts:77` | Implementado |
| RF-80 | Tela de Publicação: conta conectada (usuário, foto, seguidores) ou o passo a passo com as variáveis que faltam no `.env` | Alta | `src/main/meta.ts:65`, `src/renderer/telas/publicar.ts:26` | Implementado |
| RF-81 | Publicar post e carrossel: JPEG, foto temporária da Página como endereço público, container, espera ficar pronto, publica e apaga as fotos temporárias | Alta | `src/main/meta.ts:88`, `src/main/meta.ts:137` | Implementado |
| RF-82 | Publicar reel: upload resumable do vídeo direto do PC, espera processar e publica | Alta | `src/main/meta.ts:141` | Implementado |
| RF-83 | Resultado na agenda: publicado com data, id e link, ou erro com o motivo; Tentar de novo | Alta | `src/main/meta.ts:159` | Implementado |
| RF-84 | Rodada automática a cada minuto publica os agendados que chegaram na hora, só com a publicação automática ligada | Alta | `src/main/meta.ts:196` | Implementado |
| RF-85 | Publicar agora no editor e na fila, com confirmação | Média | `src/renderer/telas/agenda.ts:183`, `src/renderer/telas/publicar.ts:54` | Implementado |
| RF-100 | Miniatura de vídeo: um quadro tirado com o ffmpeg (do PATH ou do ffmpegio do Social-Midia), em cache; vídeo só carrega no hover | Alta | `src/main/arquivos.ts:45`, `src/renderer/util.ts:68` | Implementado |
| RF-101 | Editor de post sem redesenho: grade de conteúdo com um ouvinte só, prévia, status e contador atualizados à parte | Alta | `src/renderer/telas/agenda.ts:98` | Implementado |
| RF-102 | Animações: entrada em cascata, imagem surgindo ao carregar, modal/visualizador com entrada e saída, lâmina deslizando, destaque no menu, clique com retorno | Média | `src/renderer/estilo/app.css:305`, `src/renderer/visualizador.ts:70` | Implementado |
| RF-103 | Status "Já publiquei" no editor, para registrar post feito na mão | Média | `src/renderer/telas/agenda.ts:83` | Implementado |
| RF-120 | Galeria em Fotos: tudo (menos referências) do mais novo pro mais antigo, separado por dia, com filtros | Alta | `src/renderer/telas/galeria.ts:49`, `src/renderer/telas/galeria.ts:64` | Implementado |
| RF-121 | Galeria em Álbuns: projetos e pastas de material (suas fotos, fotos dos posts, recortes, vídeos do banco, referências), capa em mosaico, abrir e voltar | Alta | `src/renderer/telas/galeria.ts:27`, `src/renderer/telas/galeria.ts:85` | Implementado |
| RF-122 | Adicionar fotos pelo botão (escolher arquivos) ou arrastando com a galeria aberta; copia para `fotos minhas/` | Alta | `src/main/importar.ts:44`, `src/main/main.ts:129`, `src/renderer/app.ts:186` | Implementado |
| RF-123 | HEIC (iPhone) vira JPG ao adicionar; botão converte os HEIC já existentes que ainda não têm JPG | Alta | `src/main/importar.ts:36`, `src/main/importar.ts:65` | Implementado |
| RF-124 | Banco de imagens no menu: só a busca no Pixabay | Média | `src/renderer/telas/biblioteca.ts:11` | Implementado |
| RF-130 | Perfil: cabeçalho do Instagram (avatar, números, nome, bio, link, botões, destaques) nas cores do estúdio | Alta | `src/renderer/telas/perfil.ts:24` | Implementado |
| RF-131 | Grade do perfil com os posts da agenda (publicados e agendados), 3:4, do mais novo pro mais antigo; abas Posts, Reels e Planejados (com rascunhos opcionais) | Alta | `src/renderer/telas/perfil.ts:27` | Implementado |
| RF-132 | Editar perfil: foto entre as do Daniel, nome, usuário, bio (até 150), link, seguidores e seguindo, gravados em `agenda/perfil.json` | Média | `src/renderer/telas/perfil.ts:101`, `src/main/perfil.ts:30` | Implementado |
| RF-133 | Registrar post já publicado (destaque Já postei) e clicar num post da grade para editar | Média | `src/renderer/telas/perfil.ts:90` | Implementado |
| RF-140 | Menu **Filmes e Séries**: lista os episódios cortados nas contas (`contas/*/…/1-brutos/episodio.json`) agrupados por série, com a etapa de cada episódio (preparando, escolhendo os momentos, roteiro pronto, renderizando, pronto) | Alta | `src/main/cortes.ts:30`, `src/renderer/telas/filmes.ts:29` | Implementado |
| RF-141 | Soltar o episódio na tela (ou **Escolher episódio**) abre o formulário com série, temporada e episódio adivinhados pelo nome do arquivo e das pastas | Alta | `src/renderer/telas/filmes.ts:20`, `src/main/cortes.ts:66` | Implementado |
| RF-142 | **Fazer cortes** começa `/cortes "<episódio>" --serie … --temporada … --episodio …` no terminal (com Enter); **Continuar** retoma um episódio parado | Alta | `src/renderer/telas/filmes.ts:55` | Implementado |
| RF-143 | As partes de cada episódio em ordem (9:16, quadro do vídeo, toca no hover); **Ver** abre o visualizador com Agendar | Alta | `src/renderer/telas/filmes.ts:115` | Implementado |
| RF-144 | **Pedir ajuste** começa `/cortes ajuste <projeto> parte N: ` no terminal (sem Enter); **Agendar** abre o editor da agenda com a parte como reel | Média | `src/renderer/telas/filmes.ts:71` | Implementado |
| RF-150 | Menu **Contas**: uma entrada por pasta de `Social-Midia/contas/` (nome, cor e quantos prontos pra postar), na ordem do `conta.json`; atualiza sozinho quando o Claude cria projeto ou conta | Alta | `src/renderer/app.ts:86`, `src/main/contas.ts:139` | Implementado |
| RF-151 | Tela da conta: as pastas de verdade (série → temporada → episódio, ou um projeto por assunto), recolhíveis, com as peças do `3-final` de cada projeto | Alta | `src/renderer/telas/contas.ts:64`, `src/renderer/telas/contas.ts:81` | Implementado |
| RF-152 | Status de cada peça (fazendo, pronto, agendado com dia e hora, postado) pela agenda, com contagem e filtro por status | Alta | `src/main/contas.ts:77`, `src/renderer/telas/contas.ts:81` | Implementado |
| RF-153 | **Pedir conteúdo** começa `Conta: <id> (salvar em contas/<id>/). ` no terminal; **Pedir ajuste** / **Continuar** por projeto; na Sem conta, **Mover pra uma conta** | Alta | `src/renderer/telas/contas.ts:36`, `src/renderer/telas/contas.ts:167` | Implementado |
| RF-154 | **Nova conta** (menu e Início): nome, @, descrição e cor; cria a pasta e o `conta.json` | Alta | `src/renderer/telas/contas.ts:186`, `src/main/contas.ts:164` | Implementado |
| RF-155 | Início com os cartões das contas (o que está fazendo, pronto, agendado e postado) | Média | `src/renderer/telas/contas.ts:232` | Implementado |
| RF-156 | Galeria em álbuns agrupados por conta; Filmes e Séries escolhe a conta dos cortes (`--conta`) | Média | `src/renderer/telas/galeria.ts:86`, `src/renderer/telas/filmes.ts:100` | Implementado |
| RF-157 | Templates por vídeo de referência: cada reel com os efeitos dele em ordem, **Ver o vídeo inteiro**, **Pedir um vídeo nesse estilo** e **Copiar pedido** (também no detalhe de cada efeito) | Alta | `src/renderer/telas/templates.ts:127`, `src/renderer/telas/templates.ts:277` | Implementado |

### 3.2 Detalhamento de Requisito

#### RF-02 — Terminal com o Claude Code
- **Descrição:** um terminal de verdade (PowerShell) dentro da janela, que já entra com `claude` na pasta do Social-Midia.
- **Ator(es):** Daniel.
- **Pré-condições:** `claude` no PATH; pasta do Social-Midia existe.
- **Fluxo principal:**
  1. O app abre e cria o terminal na pasta configurada.
  2. O terminal roda `claude`.
  3. O Daniel conversa como no VS Code.
- **Fluxos alternativos / exceções:**
  - Pasta não existe → o terminal abre na pasta do usuário e mostra o aviso.
  - O `claude` fecha → o PowerShell continua aberto; o botão "Reiniciar" abre de novo.
- **Critérios de aceite:**
  - [ ] Cores, acentos e redimensionamento funcionam como num terminal comum.
  - [ ] O Claude Code consegue rodar Remotion, Python e git como hoje.

#### RF-03 / RF-04 — Imagem para o Claude
- **Fluxo principal:**
  1. O Daniel arrasta uma imagem para a janela ou cola um print com Ctrl+V no terminal.
  2. O app salva em `Social-Midia/.estudio/anexos/AAAAMMDD-HHMMSS.png` (ou a extensão original).
  3. O caminho, entre aspas, é escrito no terminal, e o Daniel completa a mensagem.
- **Exceções:** arquivo que não é imagem → vai o caminho do arquivo como está, sem copiar.

---

## 4. Requisitos Não Funcionais

### 4.1 Lista de Requisitos Não Funcionais (ISO 25010)

| ID | Característica | Descrição | Critério de Aceite / Métrica | Prioridade |
|---|---|---|---|---|
| RNF-01 | Segurança | Renderer isolado: `contextIsolation` ligado, `nodeIntegration` desligado, ponte só pelo `preload`, links abrem fora, sem navegação, CSP | `src/main/main.ts:32`, `src/preload/preload.ts`, `src/renderer/index.html:5` | Alta |
| RNF-02 | Usabilidade | Visual por tokens (cor, fonte, espaço) num arquivo só, fontes embutidas (funciona offline) | `src/renderer/estilo/tokens.css` | Média |
| RNF-03 | Portabilidade (instalabilidade) | Instalador NSIS por usuário, escolhe a pasta, atalhos na área de trabalho e no Iniciar; node-pty fora do asar | `package.json` (build), `release/Estudio-Setup-1.3.0.exe` | Alta |
| RNF-04 | Compatibilidade | User-Agent sem acento e protocolo repassando só o Range, para o nome "Estúdio" não quebrar requisições | `src/main/main.ts:34`, `src/main/arquivos.ts:53` | Alta |

---

## 5. Regras de Negócio

### 5.1 Lista de Regras de Negócio

| ID | Descrição | Requisitos Relacionados |
|---|---|---|
| RN-01 | O app nunca apaga nem move arquivo do Social-Midia. Só cria arquivo em `.estudio/anexos/` (imagens pro Claude), em `contas/<id>/conta.json` (Nova conta, RN-18), em `fotos minhas/` (Adicionar fotos, RN-14) e, quando o Daniel manda baixar do banco, em `public/posts/fotos` ou `public/broll/banco` com o registro (`FONTES.md`, `banco-usadas.json`); arquivo arrastado que não é imagem vai com o caminho original, sem copiar (`src/main/anexos.ts:36`, `src/main/pixabay.ts:84`) | RF-03, RF-04, RF-43 |
| RN-02 | `.estudio/` fica fora do git do Social-Midia (`Social-Midia/.gitignore`) | RF-03 |
| RN-03 | O terminal não herda as variáveis `CLAUDE_CODE*` de quem abriu o app (`src/main/terminal.ts:7`) | RF-02 |
| RN-04 | O protocolo `estudio://` só entrega arquivo de dentro da pasta do Social-Midia; caminho que sai da raiz devolve 404 (`src/main/arquivos.ts:16`) | RF-20, RF-22 |
| RN-05 | A faixa inteira do carrossel (PNG largo ao lado da pasta das lâminas) não aparece na galeria (`src/main/galeria.ts:47`) | RF-20 |
| RN-06 | A chave do Pixabay só é lida no processo principal (do `.env` do Social-Midia) e nunca vai pra tela; o download só aceita endereços do pixabay.com (`src/main/pixabay.ts:84`) | RF-42, RF-43 |
| RN-07 | Post só é gravado se: data e hora válidas, conteúdo existente dentro do Social-Midia, carrossel com até 10 lâminas, reel com 1 vídeo, legenda até 2200 caracteres e até 30 hashtags (`src/main/agenda.ts:49`) | RF-60, RF-62 |
| RN-08 | Tirar da agenda pede confirmação e não apaga o conteúdo do post (`src/renderer/telas/agenda.ts:177`, `src/main/agenda.ts:84`) | RF-62 |
| RN-09 | Publicação automática começa desligada e só liga com a conta conectada (`src/main/config.ts:9`) | RF-84 |
| RN-10 | Post agendado atrasado mais de 6 h (app fechado) não sai sozinho: vira erro para o Daniel conferir (`src/main/meta.ts:194`) | RF-84 |
| RN-11 | Se a Meta recusar a proporção 3:4, tenta de novo com recorte 4:5 no centro (`src/main/meta.ts:176`) | RF-81 |
| RN-12 | Token e IDs da Meta só no `.env` do Social-Midia, lidos no processo principal; a tela mostra só os nomes das variáveis (`src/main/meta.ts:65`) | RF-80 |
| RN-13 | Com "reduzir movimento" ligado no Windows, as animações ficam instantâneas (`src/renderer/estilo/app.css`) | RF-102 |
| RN-14 | Adicionar fotos nunca apaga nem move a origem; HEIC original fica junto do JPG; nome repetido ganha sufixo (`src/main/importar.ts:44`) | RF-122, RF-123 |
| RN-15 | Soltar arquivo com a galeria aberta guarda nas suas fotos; em qualquer outra tela manda pro Claude (`src/renderer/app.ts:171`) | RF-122, RF-03 |
| RN-17 | Soltar arquivo com Filmes e Séries aberto vira episódio para cortar (não vai pro Claude nem pras fotos); o app não copia nem move o episódio, quem cria o projeto é o `/cortes` (`src/renderer/app.ts`) | RF-141 |
| RN-16 | Perfil só grava usuário válido do Instagram (letras, números, ponto e _ até 30), bio até 150 e foto de dentro do Social-Midia (`src/main/perfil.ts:30`) | RF-132 |
| RN-18 | Conta nova não sobrescreve uma que já existe; nome vira o id da pasta (sem acento, minúsculo, com hífen); @ só com letras, números, ponto e _ (`src/main/contas.ts:164`) | RF-154 |
| RN-19 | Status da peça: publicado na agenda = postado; agendado, publicando ou com erro = agendado; rascunho ou fora da agenda = pronto; projeto sem nada no `3-final` = fazendo (`src/main/contas.ts:77`) | RF-152 |
| RN-20 | Folha de catálogo (mosaico) não aparece como peça da conta; continua na Galeria (`src/main/contas.ts:96`) | RF-151 |

---

## 6. Projeto e Arquitetura do Software

### 6.1 Visão arquitetural
Electron com três camadas: processo principal (Node: janela, terminal, arquivos), `preload` (ponte com lista fechada de funções) e renderer (telas em HTML/CSS/TS).

Decisões (E-01, aprovadas pelo Daniel em 15/11/2026):

| ID | Decisão |
|---|---|
| D-01 | Electron + TypeScript, telas em HTML/CSS/TS simples (sem React); mesmo tipo de app do VS Code. |
| D-02 | O terminal roda o mesmo `claude` de sempre (node-pty + xterm.js), aberto na pasta do Social-Midia. |
| D-03 | Imagem para o Claude: arrastar ou colar; o app salva em `Social-Midia/.estudio/anexos/` e escreve o caminho no terminal. |
| D-04 | Visual no clima do Claude (escuro quente, creme, serifa nos títulos, laranja terroso), sem logo nem nome da Anthropic. |
| D-05 | O app lê as pastas do Social-Midia; criar e mudar conteúdo é com o Claude Code (exceções em RN-01). |
| D-06 | Agenda local em `Social-Midia/agenda/agenda.json`; publica só com o app aberto; dá para levar para a nuvem depois sem mudar o formato. |
| D-07 | Publicação na Meta escrita do zero, sem depender do código do GV5 Insight. |
| D-08 | Vídeo vira miniatura (um quadro tirado com o ffmpeg, em cache); o vídeo só carrega ao passar o mouse ou abrir. É o que fazia o "Novo post" travar (todos os reels decodificando juntos). |
| D-09 | Sem abas de conta: o Daniel troca no próprio terminal (Ctrl+C e `claude-pessoal`, a função do perfil do PowerShell, que o terminal do app carrega). S08 tirada do plano em 16/11/2026. |
| D-10 | Galeria em duas vistas, Fotos (tudo por data) e Álbuns (projetos e pastas de material); "Adicionar fotos" copia para `fotos minhas/` e converte HEIC para JPG. O banco do Pixabay continua num item próprio do menu. |
| D-11 | Perfil: prévia da grade com o que está na agenda (publicado e agendado), dados do perfil em `agenda/perfil.json` (o Claude também edita); dá para registrar um post já publicado na mão. |
| D-12 | Templates sem React no app: o Remotion do Social-Midia gera um loop MP4 curto por efeito (`amostras-efeitos.py`, E-07 de lá) e o app só mostra os arquivos, como faz com os reels. Palco ao vivo com ajustes fica para depois (Ideias soltas). |
| D-13 | Palco ao vivo fora do app: a página com o `<Player>` mora no motor (`reels-vlog/palco`, Vite) e o app só a mostra num iframe de `127.0.0.1:4317` (CSP `frame-src` só para esse endereço; mensagens aceitas só dessa origem). O app liga o servidor com o próprio Electron (`ELECTRON_RUN_AS_NODE`), aproveita se já estiver ligado e desliga ao fechar. Os ajustes vêm dos props de exemplo do `catalogo-efeitos.json`, sem schema escrito à mão. O fundo do palco não usa `backdrop-filter` (escondia o iframe) e o iframe tem `allow="autoplay"` (o vídeo base tem som). |
| D-23 | Filmes e Séries só lê: o app não copia o episódio nem cria projeto; manda `/cortes` pro terminal e lista `projetos/*_cortes-*` (episodio.json, roteiro.json, `3-final/parte-N.mp4`). Atualiza sozinho pelo mesmo aviso da galeria quando uma parte sai em `3-final/`. |
| D-14 | Preset de vídeo é o **corte do reel de referência**, não um render do motor (pedido do Daniel em 21/11/2026). O Social-Midia corta e cataloga (`referencias.py`, um `efeitos.json` por vídeo escrito olhando os quadros); o app só lê o JSON e os clipes. Montar vira pedido para a skill `/montar`, que recria o efeito em Remotion com o conteúdo escolhido. Os efeitos antigos e o palco ao vivo saíram da tela, mas o código ficou (`palco.ts`, `listarEfeitos`), para voltar se o Daniel quiser. |

### 6.2 Diagrama de arquitetura (Macro)

```mermaid
flowchart TD
    R[Renderer: telas e xterm.js] -- ponte do preload --> M[Processo principal]
    M --> P[node-pty: PowerShell + claude]
    M --> S[(Pasta Social-Midia)]
    P --> S
```

### 6.3 Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| App | Electron 33, TypeScript 7 |
| Terminal | @lydell/node-pty 1.2 (binário pronto para Windows), @xterm/xterm 6 + addon-fit |
| Telas | HTML/CSS/TS sem framework, esbuild 0.28 |
| Instalador | electron-builder 25 (NSIS) |
| Fontes | Source Serif 4, Inter, JetBrains Mono (@fontsource, embutidas) |

### 6.5 Estrutura de Pastas do Projeto

```text
/build              ícone do app (png e ico)
/release            instalador gerado (fora do git)
/scripts/build.mjs  empacota main, preload e tela em dist/
/src
  /main             processo principal: main.ts (janela, IPC), palco.ts (servidor do palco ao vivo), terminal.ts, anexos.ts, config.ts, arquivos.ts (protocolo estudio:// e miniaturas), galeria.ts, presets.ts (modelos de foto e efeitos de vídeo), biblioteca.ts, pixabay.ts, servicos.ts (Voicebox), agenda.ts, meta.ts (publicação), importar.ts (adicionar fotos, HEIC), perfil.ts, cortes.ts (Filmes e Séries), contas.ts (contas, status das peças, conta nova)
  /preload          preload.ts (ponte com lista fechada de funções)
  /renderer         index.html, app.ts (menu com as contas e roteamento), terminal.ts (xterm), util.ts, visualizador.ts, palco.ts (palco ao vivo e ajustes), globais.d.ts
    /telas          contas.ts (tela da conta, Nova conta, cartões do Início), galeria.ts, templates.ts, filmes.ts (Filmes e Séries), biblioteca.ts (banco de imagens), agenda.ts, publicar.ts, perfil.ts
    /estilo         tokens.css (cores, fontes, espaços), app.css
```

Rodar: `npm start` (build e abre). Instalador: `npm run instalador` (gera `release/Estudio-Setup-<versão>.exe`). Conferência visual sem abrir na mão: `ESTUDIO_PRINT=<arquivo.png>` salva um print da janela e fecha; `ESTUDIO_TESTE_COLAR=1` cola uma imagem de teste no terminal antes do print.

---

## 7. Plano e Casos de Teste

### 7.1 Estratégia e Ambientes
- **Estratégia:** casos manuais no app aberto; `npm run typecheck` e `npm run build` antes de fechar cada sprint.
- **Ambientes:** PC do Daniel (Windows 11).

### 7.2 Casos de Teste (`CT-XX`)

| ID | Ref. | Cenário | Passos | Resultado Esperado |
|---|---|---|---|---|
| CT-01 | RF-01 | Abrir o app | `npm start` | Janela com menu lateral e o painel do terminal |
| CT-02 | RF-02 | Claude no terminal | Abrir o app | `claude` inicia na pasta do Social-Midia |
| CT-03 | RF-03 | Arrastar imagem | Arrastar um PNG para a janela | Arquivo em `.estudio/anexos/` e caminho no terminal |
| CT-04 | RF-04 | Colar print | Print da tela, Ctrl+V no terminal | Idem ao CT-03 |
| CT-05 | RF-05 | Reiniciar | Clicar em Reiniciar | Nova sessão do `claude` |
| CT-06 | RF-06 | Pasta errada | Configurar pasta que não existe | Aviso e terminal na pasta do usuário |
| CT-20 | RF-20 | Abrir a galeria | Menu Galeria | Projetos com as peças em grade 3:4 |
| CT-21 | RF-21 | Filtrar | Clicar em Carrosséis | Só carrosséis, com o número de lâminas no selo |
| CT-22 | RF-22 | Ver carrossel | Clicar num carrossel e na seta | Lâmina 2 de N, pontos e setas |
| CT-23 | RF-23 | Mandar pro Claude | No visualizador, Mandar pro Claude | Caminho da pasta no prompt do terminal |
| CT-24 | RF-24 | Galeria ao vivo | Renderizar algo novo com o Claude | A galeria se atualiza sozinha |
| CT-25 | RF-25, RF-26, RF-27 | Templates, Foto | Menu Templates, aba Foto, clicar num modelo, Pedir um novo | Exemplos no visualizador e o pedido começado no terminal |
| CT-26 | RF-28, RF-29 | Templates, Vídeo | Menu Templates, aba Vídeo, passar o mouse num card, clicar, Usar este | Card toca o loop; visualizador com o efeito e "/efeitos <nome> " começado no terminal |
| CT-27 | RF-30, RF-31 | Palco ao vivo | Templates, Vídeo, clicar num efeito, mexer num ajuste, Restaurar, Próximo, Usar com estes ajustes | Efeito tocando ao vivo, mudando na hora com o ajuste, voltando ao exemplo, trocando de efeito e o pedido com os ajustes no terminal |
| CT-28 | RF-32 a RF-35 | Biblioteca de presets | Templates, Presets de vídeo: buscar, filtrar por categoria e por vídeo de referência, clicar num card, No vídeo original, pôr dois na montagem, Pedir pra montar; abas Capas e Carrosséis | Grade filtrada com contagem certa; detalhe tocando o clipe; original começando no tempo do efeito; barra com os dois e o pedido "/montar …" no terminal; capas e carrosséis separados |
| CT-40 | RF-40, RF-41 | Ver recortes | Biblioteca > Recortes | Recortes em fundo xadrez |
| CT-42 | RF-42 | Buscar no banco | Biblioteca > Banco Pixabay, "barbearia" | Resultados com as já usadas marcadas |
| CT-43 | RF-43 | Baixar | Abrir um resultado e Baixar pra biblioteca | Arquivo em `public/posts/fotos`, linha no `FONTES.md`, id no `banco-usadas.json` |
| CT-44 | RF-44 | Voicebox | Abrir o app com o Voicebox fechado e aberto | Rodapé mostra desligado / ligado |
| CT-60 | RF-60, RN-07 | Post inválido | Salvar sem conteúdo e com data errada | Não grava e mostra os motivos |
| CT-61 | RF-61 | Calendário | Menu Agenda | Mês atual, hoje marcado, posts com miniatura e hora |
| CT-62 | RF-62 | Novo post | Novo post, escolher conteúdo, dia, hora, Salvar | Aparece no dia certo |
| CT-63 | RF-63 | Agendar pela galeria | Abrir peça na galeria > Agendar | Editor já com o conteúdo |
| CT-64 | RF-65 | Claude agenda | Pedir pro Claude agendar um post no terminal | Calendário atualiza sozinho |
| CT-80 | RF-80, RN-12 | Sem configuração | Abrir Publicação sem as variáveis | Mostra o que falta e o passo a passo; publicar devolve as variáveis que faltam |
| CT-81 | RF-81 | Publicar carrossel | Conta conectada, Publicar agora num carrossel | Post no Instagram e link na agenda (pendente: P-01) |
| CT-82 | RF-82 | Publicar reel | Publicar agora num reel | Reel no Instagram (pendente: P-01) |
| CT-83 | RF-83 | Erro | Publicar com token vencido | Status erro com o motivo da Meta (pendente: P-01) |
| CT-84 | RF-84, RN-10 | Automática | Ligar, agendar para daqui a 2 min | Publica sozinho na hora (pendente: P-01) |
| CT-85 | RN-09 | Começa desligada | Abrir o app pela primeira vez | Interruptor desligado e travado sem conta |
| CT-90 | RNF-03, RNF-04 | App empacotado | `npm run instalador`, abrir `release/win-unpacked/Estúdio.exe` | Galeria, terminal com o Claude e Pixabay funcionando |
| CT-100 | RF-100 | Reels na galeria | Galeria > Reels | Quadro do vídeo na grade; toca ao passar o mouse |
| CT-101 | RF-101 | Novo post rápido | Agenda > Novo post, clicar em itens | Abre na hora e a troca é instantânea |
| CT-102 | RF-102 | Animações | Trocar de tela, abrir carrossel e avançar | Itens entram em cascata, lâmina desliza |
| CT-103 | RF-103 | Já publiquei | Editor > Já publiquei > Salvar | Post registrado como publicado |
| CT-120 | RF-120 | Fotos por dia | Galeria > Fotos | Grupos Hoje, Ontem e datas |
| CT-121 | RF-121 | Álbuns | Galeria > Álbuns > abrir um | Itens do álbum e botão de voltar |
| CT-122 | RF-122 | Adicionar fotos | Adicionar fotos > escolher 2 fotos | Aparecem em Suas fotos, Hoje |
| CT-123 | RF-123 | HEIC | Adicionar um .HEIC | JPG criado ao lado e mostrado |
| CT-124 | RN-15 | Arrastar na galeria | Galeria aberta, arrastar uma foto | Vai pras suas fotos, não pro Claude |
| CT-130 | RF-130, RF-131 | Ver o perfil | Menu Perfil | Cabeçalho e grade com os 2 reels publicados |
| CT-131 | RF-131 | Planejados | Agendar um post e abrir a aba Planejados | Post com o relógio e a data |
| CT-132 | RF-132, RN-16 | Editar perfil | Editar, trocar a foto, bio com 151 caracteres | Avisa o limite; com 150 salva |
| CT-133 | RF-133 | Já postei | Destaque Já postei, escolher o reel, salvar | Entra na grade como publicado |
| CT-140 | RF-140 | Lista de episódios | Menu Filmes e Séries | Rick and Morty, T9 · Episódio 1, com a etapa e as 3 partes |
| CT-141 | RF-141, RN-17 | Soltar episódio | Arrastar `Ep-01.mp4` de `rick-and-morty/temporada-9/` | Formulário com Rick and Morty, 9 e 1 |
| CT-142 | RF-142 | Fazer cortes | Formulário > Fazer cortes | Terminal recebe o `/cortes` com Enter |
| CT-143 | RF-143, RF-144 | Partes prontas | Ver, Pedir ajuste e Agendar numa parte | Visualizador toca; terminal recebe o ajuste; editor abre como reel |
| CT-150 | RF-150, RF-155 | Contas no menu e no Início | Abrir o app | Daniel, ZapCrud, Filmes e Séries, Curiosidades e Sem conta no menu; cartões no Início |
| CT-151 | RF-151 | Pastas da conta | Contas > Filmes e Séries | Rick and Morty > Temporada 09 > Episódio 01 com as 3 partes |
| CT-152 | RF-152, RN-19 | Status | Contas > Daniel | 01-parado e 02-politica como Postado; o resto Pronto; filtro Postado mostra só os 2 |
| CT-153 | RF-153 | Pedir conteúdo | Pedir conteúdo numa conta | Terminal recebe `Conta: <id> (salvar em contas/<id>/). ` sem Enter |
| CT-154 | RF-154, RN-18 | Nova conta | Nova conta > nome repetido | Recusa com "Já existe uma conta com esse nome" |
| CT-155 | RF-157 | Templates por vídeo | Templates | Cada reel de referência com os efeitos dele juntos, em ordem, e os 3 botões |

---

## 8. Matriz de Rastreabilidade

| Requisito | Descrição | Caso(s) de Teste | Localização no Código | Status |
|---|---|---|---|---|
| RF-01 | Janela e menu | CT-01 | `src/renderer/app.ts:74` | Implementado |
| RF-02 | Terminal com Claude | CT-02 | `src/main/terminal.ts:15` | Implementado |
| RF-03 | Arrastar imagem | CT-03 | `src/renderer/app.ts:155` | Implementado |
| RF-04 | Colar imagem | CT-04 | `src/renderer/terminal.ts:59` | Implementado |
| RF-05 | Abrir/fechar/reiniciar | CT-05 | `src/renderer/app.ts:108` | Implementado |
| RF-06 | Pasta configurável | CT-06 | `src/main/main.ts:85` | Implementado |
| RNF-01 | Renderer isolado | CT-01 | `src/main/main.ts:32` | Implementado |
| RNF-02 | Tokens e fontes embutidas | CT-01 | `src/renderer/estilo/tokens.css` | Implementado |
| RN-01 | Só grava em anexos | CT-03, CT-04 | `src/main/anexos.ts:36` | Implementado |
| RN-02 | `.estudio/` fora do git | CT-03 | `Social-Midia/.gitignore` | Implementado |
| RN-03 | Terminal sem variáveis herdadas | CT-02 | `src/main/terminal.ts:7` | Implementado |
| RF-20 | Galeria | CT-20 | `src/main/galeria.ts:60` | Implementado |
| RF-21 | Filtros | CT-21 | `src/renderer/telas/galeria.ts:29` | Implementado |
| RF-22 | Visualizador | CT-22 | `src/renderer/visualizador.ts:16` | Implementado |
| RF-23 | Mandar pro Claude | CT-23 | `src/renderer/util.ts:59` | Implementado |
| RF-24 | Galeria ao vivo | CT-24 | `src/main/galeria.ts:81` | Implementado |
| RF-25 | Templates, Foto | CT-25 | `src/main/presets.ts:11` | Implementado |
| RF-26 | Exemplos | CT-25 | `src/main/presets.ts:49` | Implementado |
| RF-27 | Pedir um novo (Capas e Carrosséis) | CT-25 | `src/renderer/telas/templates.ts:200` | Implementado |
| RF-28 | Templates, Vídeo | CT-26 | `src/main/presets.ts:71` | Fora da tela desde a E-05 (código mantido) |
| RF-29 | Usar este e Atualizar amostras | CT-26 | `src/renderer/telas/templates.ts:23` | Fora da tela desde a E-05 (código mantido) |
| RF-30 | Palco ao vivo | CT-27 | `src/main/palco.ts:48` | Fora da tela desde a E-05 (código mantido) |
| RF-31 | Ajustes ao vivo | CT-27 | `src/renderer/palco.ts:55` | Fora da tela desde a E-05 (código mantido) |
| RF-32 | Presets de vídeo | CT-28 | `src/main/presets.ts:111` | Implementado |
| RF-33 | Menu de categorias e referências | CT-28 | `src/renderer/telas/templates.ts:79` | Implementado |
| RF-34 | Detalhe do preset | CT-28 | `src/renderer/telas/templates.ts:148` | Implementado |
| RF-35 | Montagem e /montar | CT-28 | `src/renderer/telas/templates.ts:241` | Implementado |
| RN-04 | Protocolo restrito | CT-20 | `src/main/arquivos.ts:16` | Implementado |
| RN-05 | Faixa fora da galeria | CT-20 | `src/main/galeria.ts:47` | Implementado |
| RF-40 | Biblioteca | CT-40 | `src/main/biblioteca.ts:49` | Implementado |
| RF-41 | Grade da biblioteca | CT-40 | `src/renderer/telas/biblioteca.ts:12` | Implementado |
| RF-42 | Busca no Pixabay | CT-42 | `src/main/pixabay.ts:57` | Implementado |
| RF-43 | Baixar do Pixabay | CT-43 | `src/main/pixabay.ts:84` | Implementado |
| RF-44 | Status do Voicebox | CT-44 | `src/main/servicos.ts:15` | Implementado |
| RN-06 | Chave só no processo principal | CT-42 | `src/main/pixabay.ts:84` | Implementado |
| RF-60 | Arquivo da agenda | CT-60 | `src/main/agenda.ts:33` | Implementado |
| RF-61 | Calendário | CT-61 | `src/renderer/telas/agenda.ts:20` | Implementado |
| RF-62 | Editor de post | CT-62 | `src/renderer/telas/agenda.ts:84` | Implementado |
| RF-63 | Agendar pela galeria | CT-63 | `src/renderer/app.ts:80` | Implementado |
| RF-64 | Pedir legenda | CT-62 | `src/renderer/telas/agenda.ts:182` | Implementado |
| RF-65 | Agenda ao vivo | CT-64 | `src/main/agenda.ts:90` | Implementado |
| RN-07 | Validação do post | CT-60 | `src/main/agenda.ts:49` | Implementado |
| RN-08 | Tirar da agenda | CT-62 | `src/renderer/telas/agenda.ts:177` | Implementado |
| RF-80 | Tela de Publicação | CT-80 | `src/renderer/telas/publicar.ts:26` | Implementado |
| RF-81 | Publicar post/carrossel | CT-81 | `src/main/meta.ts:88` | Implementado |
| RF-82 | Publicar reel | CT-82 | `src/main/meta.ts:141` | Implementado |
| RF-83 | Resultado na agenda | CT-83 | `src/main/meta.ts:159` | Implementado |
| RF-84 | Rodada automática | CT-84 | `src/main/meta.ts:196` | Implementado |
| RF-85 | Publicar agora | CT-81 | `src/renderer/telas/agenda.ts:183` | Implementado |
| RN-09 | Automática desligada | CT-85 | `src/main/config.ts:9` | Implementado |
| RN-10 | Trava de 6 h | CT-84 | `src/main/meta.ts:194` | Implementado |
| RN-11 | Recorte 4:5 | CT-81 | `src/main/meta.ts:176` | Implementado |
| RN-12 | Segredos no .env | CT-80 | `src/main/meta.ts:65` | Implementado |
| RNF-03 | Instalador | CT-90 | `package.json` (build) | Implementado |
| RNF-04 | User-Agent ASCII | CT-90 | `src/main/main.ts:34` | Implementado |
| RF-100 | Miniatura de vídeo | CT-100 | `src/main/arquivos.ts:45` | Implementado |
| RF-101 | Editor sem travar | CT-101 | `src/renderer/telas/agenda.ts:98` | Implementado |
| RF-102 | Animações | CT-102 | `src/renderer/estilo/app.css:305` | Implementado |
| RF-103 | Já publiquei | CT-103 | `src/renderer/telas/agenda.ts:83` | Implementado |
| RN-13 | Reduzir movimento | CT-102 | `src/renderer/estilo/app.css` | Implementado |
| RF-120 | Fotos por dia | CT-120 | `src/renderer/telas/galeria.ts:64` | Implementado |
| RF-121 | Álbuns | CT-121 | `src/renderer/telas/galeria.ts:27` | Implementado |
| RF-122 | Adicionar fotos | CT-122 | `src/main/importar.ts:44` | Implementado |
| RF-123 | HEIC para JPG | CT-123 | `src/main/importar.ts:36` | Implementado |
| RF-124 | Banco de imagens | CT-42 | `src/renderer/telas/biblioteca.ts:11` | Implementado |
| RN-14 | Adicionar sem apagar | CT-122 | `src/main/importar.ts:44` | Implementado |
| RN-15 | Soltar na galeria | CT-124 | `src/renderer/app.ts:171` | Implementado |
| RF-130 | Perfil | CT-130 | `src/renderer/telas/perfil.ts:24` | Implementado |
| RF-131 | Grade do perfil | CT-130, CT-131 | `src/renderer/telas/perfil.ts:27` | Implementado |
| RF-132 | Editar perfil | CT-132 | `src/renderer/telas/perfil.ts:101` | Implementado |
| RF-133 | Já postei | CT-133 | `src/renderer/telas/perfil.ts:90` | Implementado |
| RF-140 | Lista de episódios | CT-140 | `src/main/cortes.ts:30` | Implementado |
| RF-141 | Soltar episódio | CT-141 | `src/renderer/telas/filmes.ts:20` | Implementado |
| RF-142 | Fazer cortes | CT-142 | `src/renderer/telas/filmes.ts:55` | Implementado |
| RF-143 | Partes em ordem | CT-143 | `src/renderer/telas/filmes.ts:115` | Implementado |
| RF-144 | Ajuste e agendar | CT-143 | `src/renderer/telas/filmes.ts:71` | Implementado |
| RF-150 | Menu Contas | CT-150 | `src/renderer/app.ts:86` | Implementado |
| RF-151 | Pastas da conta | CT-151 | `src/renderer/telas/contas.ts:64` | Implementado |
| RF-152 | Status das peças | CT-152 | `src/main/contas.ts:77` | Implementado |
| RF-153 | Pedir conteúdo e ajuste | CT-153 | `src/renderer/telas/contas.ts:36` | Implementado |
| RF-154 | Nova conta | CT-154 | `src/main/contas.ts:164` | Implementado |
| RF-155 | Contas no Início | CT-150 | `src/renderer/telas/contas.ts:232` | Implementado |
| RF-156 | Galeria por conta e conta dos cortes | CT-151 | `src/renderer/telas/galeria.ts:86` | Implementado |
| RF-157 | Templates por vídeo | CT-155 | `src/renderer/telas/templates.ts:127` | Implementado |
| RN-18 | Conta nova não sobrescreve | CT-154 | `src/main/contas.ts:164` | Implementado |
| RN-19 | Status pela agenda | CT-152 | `src/main/contas.ts:77` | Implementado |
| RN-20 | Folha fora da conta | CT-151 | `src/main/contas.ts:96` | Implementado |
| RN-16 | Validação do perfil | CT-132 | `src/main/perfil.ts:30` | Implementado |

---

## 9. Glossário

| Termo | Definição |
|---|---|
| Social-Midia | Projeto de vídeos e posts do Daniel (`C:\Users\DG\Documents\Social-Midia`), onde o Claude Code trabalha |
| Preset | Modelo visual pronto (capa ou carrossel) do motor de posts do Social-Midia |
| Anexo | Imagem que o Daniel manda para o Claude pelo app |

---

## 10. Anexos e Referências

- Projeto Social-Midia: `C:\Users\DG\Documents\Social-Midia\DOCUMENTACAO.md`
- Referência de publicação na Meta: GV5 Insight, seção 8.3 (P-02)
