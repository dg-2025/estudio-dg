// Tela Templates (E-05, RF-32 a RF-35), no jeito do animaqui: menu à esquerda, clipes no meio, detalhe à direita.
//   Presets de vídeo = efeitos recortados dos reels de referência (biblioteca/presets/presets-video.json)
//   Capas e Carrosséis = os modelos do motor de posts, separados
// Embaixo, a "montagem": junta vários presets e pede pro Claude montar com o conteúdo escolhido (skill /montar).
import type { Preset, PresetVideo } from "../../preload/preload";
import { abrirVisualizador, type Midia } from "../visualizador";
import { avisar, cascata, claude, esc, ico, ligarVideoNoHover, urlArquivo, urlMini } from "../util";

type Aba = "video" | "capas" | "carrosseis";

const CATEGORIAS: Record<string, string> = {
  transicao: "Transições",
  texto: "Texto e títulos",
  camera: "Câmera e movimento",
  grafico: "Gráficos e UI",
  recorte: "Recorte",
  look: "Cor, luz e textura",
  layout: "Telas e molduras",
  legenda: "Legendas",
};
const PRECISA: Record<string, string> = {
  recorte: "recorte da pessoa",
  "banco-de-imagens": "banco de imagens",
  foto: "fotos",
  "video-proprio": "vídeo seu",
  texto: "texto",
  icones: "ícones",
};
const DIFICULDADE: Record<string, string> = { facil: "fácil", medio: "médio", dificil: "difícil" };
const CONTEUDOS = ["fotos do banco de imagens", "um vídeo meu", "fotos minhas", "só texto e gráficos"];

// estado que sobrevive à troca de tela
let aba: Aba = "video";
let filtro = "videos"; // "videos" (agrupado por vídeo) | "tudo" | "cat:<categoria>" | "ref:<rNN>" | "grupo:<nome>"
let busca = "";
let escolhido: string | null = null;
let verOriginal = false;
let conteudo = CONTEUDOS[0];
const montagem: string[] = [];

export async function telaTemplates(el: HTMLElement) {
  const [videos, modelos] = await Promise.all([window.estudio.presetsVideo.listar(), window.estudio.presets.listar()]);
  const capas = modelos.filter((p) => !p.carrossel);
  const carrosseis = modelos.filter((p) => p.carrossel);
  const refs = [...new Map(videos.map((v) => [v.referencia, v])).values()];
  claude.recolher(); // a biblioteca precisa da largura toda; o Claude volta sozinho ao pedir algo

  el.innerHTML = `
    <div class="tela tpl-tela">
      <header class="cabecalho"><div><h1 class="titulo">Templates</h1><p class="sub curta" data-sub></p></div></header>
      <div class="chips" data-abas></div>
      <div class="tpl">
        <aside class="tpl-menu"></aside>
        <section class="tpl-centro"><div class="tpl-topo"></div><div class="tpl-grade"></div><div class="tpl-montagem" hidden></div></section>
        <aside class="tpl-detalhe" hidden></aside>
      </div>
    </div>`;
  const tela = el.querySelector<HTMLElement>(".tela")!;
  const menu = tela.querySelector<HTMLElement>(".tpl-menu")!;
  const topo = tela.querySelector<HTMLElement>(".tpl-topo")!;
  const grade = tela.querySelector<HTMLElement>(".tpl-grade")!;
  const barra = tela.querySelector<HTMLElement>(".tpl-montagem")!;
  const detalhe = tela.querySelector<HTMLElement>(".tpl-detalhe")!;

  // ---------- filtros
  const termo = () => busca.trim().toLocaleLowerCase("pt-BR");
  const casaVideo = (v: PresetVideo) =>
    (filtro === "tudo" || filtro === "videos" || filtro === `cat:${v.categoria}` || filtro === `ref:${v.referencia}`) &&
    (!termo() || `${v.nome} ${v.descricao} ${v.usar_em.join(" ")} ${v.video_ref} ${v.nicho}`.toLocaleLowerCase("pt-BR").includes(termo()));
  const grupoCarrossel = (p: Preset) => (p.grupo === "Carrosséis em camadas" ? "Em camadas" : "Simples");
  const casaModelo = (p: Preset) =>
    (filtro === "tudo" || filtro === `grupo:${grupoCarrossel(p)}`) && (!termo() || `${p.nome} ${p.desc}`.toLocaleLowerCase("pt-BR").includes(termo()));
  const modelosDaAba = () => (aba === "capas" ? capas : carrosseis);

  // ---------- menu (esquerda)
  const itemMenu = (chave: string, nome: string, n: number, sub = "") =>
    `<button class="tpl-item ${filtro === chave ? "ativo" : ""}" data-filtro="${esc(chave)}" title="${esc(nome)}"><span class="tpl-item-nome">${esc(nome)}${sub ? `<small>${esc(sub)}</small>` : ""}</span><span class="tpl-conta">${n}</span></button>`;

  const desenharMenu = () => {
    let corpo = "";
    if (aba === "video") {
      const cats = Object.keys(CATEGORIAS)
        .map((c) => [c, videos.filter((v) => v.categoria === c).length] as const)
        .filter(([, n]) => n);
      // primeiro por vídeo (os efeitos de um mesmo reel juntos, na ordem em que aparecem), depois por tipo
      corpo =
        `<p class="tpl-rotulo">Por vídeo de referência</p>` +
        itemMenu("videos", "Todos os vídeos", refs.length) +
        refs.map((r) => itemMenu(`ref:${r.referencia}`, r.video_ref, videos.filter((v) => v.referencia === r.referencia).length, r.nicho)).join("") +
        `<p class="tpl-rotulo">Por tipo de efeito</p>` +
        itemMenu("tudo", "Todos os efeitos", videos.length) +
        cats.map(([c, n]) => itemMenu(`cat:${c}`, CATEGORIAS[c], n)).join("");
    } else {
      const lista = modelosDaAba();
      corpo = `<p class="tpl-rotulo">${aba === "capas" ? "Capas e posts" : "Carrosséis"}</p>` + itemMenu("tudo", "Tudo", lista.length);
      if (aba === "carrosseis")
        corpo += ["Em camadas", "Simples"].map((g) => itemMenu(`grupo:${g}`, g, lista.filter((p) => grupoCarrossel(p) === g).length)).join("");
    }
    menu.innerHTML = `<label class="tpl-busca">${ico("busca", 16)}<input type="search" placeholder="Buscar" value="${esc(busca)}" spellcheck="false" /></label>${corpo}`;
  };

  // ---------- grade (meio)
  const cardVideo = (v: PresetVideo, i: number) => `
    <div class="tpl-card ${escolhido === v.id ? "ativo" : ""}" data-escolher="${esc(v.id)}" ${cascata(i)}>
      <div class="tpl-card-img" data-video="${esc(v.clip)}"><img src="${urlMini(v.capa, 300)}" loading="lazy" alt="" /><span class="selo">${ico("play", 10)}${(v.fim - v.inicio).toFixed(1).replace(".", ",")}s</span></div>
      <div class="tpl-card-info"><h3>${esc(v.nome)}</h3><span>${esc(CATEGORIAS[v.categoria] ?? v.categoria)}</span></div>
      <button class="tpl-mais ${montagem.includes(v.id) ? "dentro" : ""}" data-montar="${esc(v.id)}" title="${montagem.includes(v.id) ? "Tirar da montagem" : "Pôr na montagem"}">${ico(montagem.includes(v.id) ? "ok" : "mais", 16)}</button>
    </div>`;
  const cardModelo = (p: Preset, i: number) => {
    const ex = p.exemplos[0];
    const img = ex ? `<img src="${urlMini(ex.laminas?.[0] ?? ex.rel, 420)}" loading="lazy" alt="" />` : `<div class="sem-exemplo">${ico("presets", 28)}</div>`;
    return `<div class="tpl-card modelo ${escolhido === p.nome ? "ativo" : ""}" data-escolher="${esc(p.nome)}" ${cascata(i)}>
      <div class="tpl-card-img">${img}${p.exemplos.length > 1 ? `<span class="selo">${p.exemplos.length} exemplos</span>` : ""}</div>
      <div class="tpl-card-info"><h3>${esc(p.nome)}</h3><span>${esc(p.desc)}</span></div>
    </div>`;
  };

  const nomeFiltro = () => {
    if (filtro.startsWith("cat:")) return CATEGORIAS[filtro.slice(4)] ?? filtro.slice(4);
    if (filtro.startsWith("ref:")) return refs.find((r) => r.referencia === filtro.slice(4))?.video_ref ?? "";
    if (filtro.startsWith("grupo:")) return filtro.slice(6);
    if (filtro === "videos") return "Vídeos de referência";
    return aba === "video" ? "Todos os efeitos" : aba === "capas" ? "Todas as capas" : "Todos os carrosséis";
  };

  // um vídeo de referência: cabeçalho (ver inteiro, pedir no estilo, copiar) + os efeitos dele em ordem
  const acoesRef = (r: PresetVideo) => `
    <div class="tpl-ref-acoes">
      <button class="botao" data-ver-ref="${esc(r.referencia)}">${ico("play", 13)}Ver o vídeo inteiro</button>
      <button class="botao" data-copiar-ref="${esc(r.referencia)}" title="Copia o pedido pra colar onde quiser">${ico("pilha", 15)}Copiar pedido</button>
      <button class="botao principal" data-pedir-ref="${esc(r.referencia)}">${ico("claude", 15)}Pedir um vídeo nesse estilo</button>
    </div>`;
  const efeitosDe = (ref: string, lista: PresetVideo[]) => lista.filter((v) => v.referencia === ref).sort((a, b) => a.inicio - b.inicio);

  const desenharGrade = () => {
    let cards = "";
    let n = 0;
    if (aba === "video" && filtro === "videos" && !termo()) {
      let i = 0;
      n = refs.length;
      cards = refs
        .map((r) => {
          const efs = efeitosDe(r.referencia, videos);
          return `<section class="tpl-refbloco">
            <header><div><h3>${esc(r.video_ref)}</h3><p>${esc([r.nicho, r.estilo_ref].filter(Boolean).join(" · "))}</p><small>${efs.length} efeito${efs.length === 1 ? "" : "s"}, na ordem do vídeo</small></div>${acoesRef(r)}</header>
            <div class="tpl-grade tpl-trilho">${efs.map((v) => cardVideo(v, i++)).join("")}</div>
          </section>`;
        })
        .join("");
      topo.innerHTML = `<h2>${esc(nomeFiltro())}<span>${n}</span></h2><p>Cada vídeo com os efeitos dele juntos, na ordem em que aparecem. Passe o mouse pra ver tocando.</p>`;
      grade.className = "tpl-grade-refs";
      grade.innerHTML = cards;
      return;
    }
    if (aba === "video") {
      const lista = filtro.startsWith("ref:") ? efeitosDe(filtro.slice(4), videos.filter(casaVideo)) : videos.filter(casaVideo);
      n = lista.length;
      cards = lista.map(cardVideo).join("");
    } else {
      const lista = modelosDaAba().filter(casaModelo);
      n = lista.length;
      cards = lista.map(cardModelo).join("");
    }
    const ref = filtro.startsWith("ref:") ? refs.find((r) => r.referencia === filtro.slice(4)) : null;
    topo.innerHTML = `<h2>${esc(nomeFiltro())}<span>${n}</span></h2>${ref?.estilo_ref ? `<p>${esc(ref.estilo_ref)}</p>` : ""}${ref ? acoesRef(ref) : ""}`;
    grade.className = `tpl-grade${aba === "video" ? "" : " modelos"}`;
    grade.innerHTML =
      cards ||
      (aba === "video" && !videos.length
        ? `<div class="tpl-vazio">${ico("video", 28)}<p>Nenhum preset de vídeo ainda. Os efeitos dos reels de referência aparecem aqui depois de recortados (<code>scripts/referencias.py cortar</code>).</p></div>`
        : `<div class="tpl-vazio"><p>Nada com esse filtro.</p></div>`);
  };

  // ---------- detalhe (direita)
  const tagsLista = (xs: string[]) => xs.map((x) => `<span class="tpl-tag">${esc(x)}</span>`).join("");

  const desenharDetalhe = (): void => {
    detalhe.hidden = !escolhido;
    tela.querySelector(".tpl")!.classList.toggle("com-detalhe", Boolean(escolhido));
    if (!escolhido) {
      detalhe.innerHTML = "";
      return;
    }
    const fechar = `<button class="botao-ico tpl-fechar" data-fechar title="Fechar">${ico("fechar")}</button>`;

    if (aba === "video") {
      const v = videos.find((x) => x.id === escolhido);
      if (!v) {
        escolhido = null;
        return desenharDetalhe();
      }
      const src = urlArquivo(verOriginal ? v.original : v.clip);
      const dentro = montagem.includes(v.id);
      detalhe.innerHTML = `${fechar}
        <div class="tpl-tela-video"><video src="${src}" autoplay ${verOriginal ? "controls" : "loop muted"} playsinline></video></div>
        <div class="tpl-alterna">
          <button class="${verOriginal ? "" : "ativo"}" data-ver="efeito">O efeito</button>
          <button class="${verOriginal ? "ativo" : ""}" data-ver="original">No vídeo original</button>
        </div>
        <span class="pilula">${esc(CATEGORIAS[v.categoria] ?? v.categoria)}</span>
        <h2>${esc(v.nome)}</h2>
        <p class="tpl-desc">${esc(v.descricao)}</p>
        <div class="tpl-bloco"><h4>Pra pedir</h4><p>${esc(v.como_pedir)}</p></div>
        ${v.usar_em.length ? `<div class="tpl-bloco"><h4>Fica bom em</h4><div class="tpl-tags">${tagsLista(v.usar_em)}</div></div>` : ""}
        <div class="tpl-bloco"><h4>Precisa de</h4><div class="tpl-tags">${tagsLista(v.precisa.map((p) => PRECISA[p] ?? p))}<span class="tpl-tag dif-${esc(v.dificuldade)}">${esc(DIFICULDADE[v.dificuldade] ?? v.dificuldade)} de fazer</span></div></div>
        <div class="tpl-bloco tpl-ref"><h4>De onde veio</h4><button class="tpl-link" data-filtro="ref:${esc(v.referencia)}">${esc(v.video_ref)}</button><small>${esc(v.nicho)} · ${v.inicio.toFixed(1)}s a ${v.fim.toFixed(1)}s</small></div>
        <div class="visual-acoes">
          <button class="botao principal" data-pedir="${esc(v.id)}">${ico("mais", 16)}Pedir pra montar com este</button>
          <button class="botao" data-montar="${esc(v.id)}">${ico(dentro ? "ok" : "mais", 16)}${dentro ? "Está na montagem" : "Pôr na montagem"}</button>
          <button class="botao" data-copiar="${esc(v.id)}" title="Copia o pedido pra colar no Claude ou onde quiser">${ico("pilha", 15)}Copiar pedido</button>
        </div>`;
      // no original, pula pro momento do efeito (o #t= da URL não vale no protocolo estudio://)
      const tela = detalhe.querySelector("video")!;
      if (verOriginal) tela.addEventListener("loadedmetadata", () => ((tela.currentTime = v.inicio), tela.play().catch(() => {})), { once: true });
      return;
    }

    const p = modelosDaAba().find((x) => x.nome === escolhido);
    if (!p) {
      escolhido = null;
      return desenharDetalhe();
    }
    const ex = p.exemplos[0];
    detalhe.innerHTML = `${fechar}
      <div class="tpl-tela-img">${ex ? `<img src="${urlMini(ex.laminas?.[0] ?? ex.rel, 900)}" alt="" />` : `<div class="sem-exemplo">${ico("presets", 28)}</div>`}</div>
      <span class="pilula">${p.carrossel ? "Carrossel" : "Capa / post"}</span>
      <h2>${esc(p.nome)}</h2>
      <p class="tpl-desc">${esc(p.desc)}</p>
      <div class="visual-acoes">
        <button class="botao principal" data-pedir-modelo>${ico("mais", 16)}Pedir um novo</button>
        ${p.exemplos.length ? `<button class="botao" data-exemplos>${ico("galeria", 16)}Ver ${p.exemplos.length > 1 ? `os ${p.exemplos.length} exemplos` : "o exemplo"}</button>` : ""}
      </div>`;
  };

  // ---------- montagem (barra de baixo)
  const desenharMontagem = () => {
    barra.hidden = aba !== "video" || !montagem.length;
    if (barra.hidden) return;
    const nomes = montagem.map((id) => videos.find((v) => v.id === id)).filter(Boolean) as PresetVideo[];
    barra.innerHTML = `
      <div class="tpl-mont-itens"><strong>Montagem</strong>${nomes.map((v) => `<span class="tpl-mont-item">${esc(v.nome)}<button data-montar="${esc(v.id)}" title="Tirar">${ico("fechar", 12)}</button></span>`).join("")}</div>
      <div class="tpl-mont-acao">
        <label>com <select data-conteudo>${CONTEUDOS.map((c) => `<option ${c === conteudo ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
        <button class="botao principal" data-pedir-montagem>${ico("mais", 16)}Pedir pra montar</button>
      </div>`;
  };

  const desenhar = () => {
    tela.querySelector<HTMLElement>("[data-sub]")!.textContent =
      aba === "video"
        ? `${videos.length} efeitos tirados de ${refs.length} reels de referência. Passe o mouse pra ver tocando, clique pra ver o detalhe e junte vários na montagem.`
        : aba === "capas"
          ? `${capas.length} modelos de capa e post do motor.`
          : `${carrosseis.length} modelos de carrossel do motor.`;
    tela.querySelector<HTMLElement>("[data-abas]")!.innerHTML = (
      [
        ["video", "Presets de vídeo", videos.length],
        ["capas", "Capas", capas.length],
        ["carrosseis", "Carrosséis", carrosseis.length],
      ] as [Aba, string, number][]
    )
      .map(([a, n, q]) => `<button class="chip ${aba === a ? "ativo" : ""}" data-aba="${a}">${n}<span>${q}</span></button>`)
      .join("");
    desenharMenu();
    desenharGrade();
    desenharDetalhe();
    desenharMontagem();
  };

  // ---------- pedidos pro Claude
  const textoPedido = (ids: string[]) => `/montar ${ids.join(" ")} com ${conteudo}. Conta: <conta>. Assunto: `;
  const pedir = (ids: string[]) => {
    claude.abrir();
    claude.escrever(`/montar ${ids.join(" ")} com ${conteudo}. Assunto: `);
    avisar("Pedido começado na conversa, completa com o assunto (e a conta)");
  };
  const copiar = (t: string) =>
    navigator.clipboard.writeText(t).then(
      () => avisar("Pedido copiado: cole no Claude e troque <conta> e o assunto"),
      () => avisar("Não deu pra copiar"),
    );

  const alternarMontagem = (id: string) => {
    const i = montagem.indexOf(id);
    if (i >= 0) montagem.splice(i, 1);
    else montagem.push(id);
    desenharGrade();
    desenharDetalhe();
    desenharMontagem();
  };

  // ---------- eventos (na .tela, que nasce de novo a cada abertura da tela)
  tela.addEventListener("click", (ev) => {
    const alvo = ev.target as HTMLElement;
    const b = <T extends HTMLElement = HTMLElement>(sel: string) => alvo.closest<T>(sel);

    const abaBtn = b("[data-aba]");
    if (abaBtn) {
      aba = abaBtn.dataset.aba as Aba;
      filtro = aba === "video" ? "videos" : "tudo";
      escolhido = null;
      verOriginal = false;
      return desenhar();
    }
    const f = b("[data-filtro]");
    if (f) {
      filtro = f.dataset.filtro!;
      desenharMenu();
      desenharGrade();
      return grade.scrollIntoView({ block: "nearest" });
    }
    const m = b("[data-montar]");
    if (m) return alternarMontagem(m.dataset.montar!);
    if (b("[data-fechar]")) {
      escolhido = null;
      desenharGrade();
      return desenharDetalhe();
    }
    const ver = b("[data-ver]");
    if (ver) {
      verOriginal = ver.dataset.ver === "original";
      return desenharDetalhe();
    }
    const pd = b("[data-pedir]");
    if (pd) return pedir([pd.dataset.pedir!]);
    const cp = b("[data-copiar]");
    if (cp) return copiar(textoPedido([cp.dataset.copiar!]));
    const ref = (k: string) => refs.find((r) => r.referencia === k);
    const vr = b("[data-ver-ref]");
    if (vr) {
      const r = ref(vr.dataset.verRef!);
      if (r) abrirVisualizador({ tipo: "reel", titulo: r.video_ref, sub: [r.nicho, r.estilo_ref].filter(Boolean).join(" · "), rel: r.original });
      return;
    }
    const pr = b("[data-pedir-ref]");
    if (pr) return pedir(efeitosDe(pr.dataset.pedirRef!, videos).map((v) => v.id));
    const cr = b("[data-copiar-ref]");
    if (cr) return copiar(textoPedido(efeitosDe(cr.dataset.copiarRef!, videos).map((v) => v.id)));
    if (b("[data-pedir-montagem]")) return pedir(montagem);

    const modelo = escolhido ? modelosDaAba().find((x) => x.nome === escolhido) : undefined;
    if (b("[data-pedir-modelo]") && modelo) {
      claude.abrir();
      claude.escrever(`/posts ${modelo.nome} sobre `);
      return avisar("Pedido começado na conversa, completa o assunto");
    }
    if (b("[data-exemplos]") && modelo) {
      const midias: Midia[] = modelo.exemplos.map((ex) => ({
        tipo: ex.laminas ? "carrossel" : modelo.carrossel ? "folha" : "capa",
        titulo: `${modelo.nome} · ${ex.titulo}`,
        sub: modelo.desc,
        rel: ex.laminas?.[0] ?? ex.rel,
        laminas: ex.laminas,
      }));
      return abrirVisualizador(midias[0], [], midias);
    }

    const card = b("[data-escolher]");
    if (card) {
      escolhido = card.dataset.escolher!;
      verOriginal = false;
      grade.querySelectorAll(".tpl-card.ativo").forEach((c) => c.classList.remove("ativo"));
      card.classList.add("ativo");
      desenharDetalhe();
    }
  });
  tela.addEventListener("input", (ev) => {
    const alvo = ev.target as HTMLInputElement;
    if (alvo.matches(".tpl-busca input")) {
      busca = alvo.value;
      desenharGrade();
    }
  });
  tela.addEventListener("change", (ev) => {
    const alvo = ev.target as HTMLSelectElement;
    if (alvo.matches("[data-conteudo]")) conteudo = alvo.value;
  });

  desenhar();
  ligarVideoNoHover(el);
}
