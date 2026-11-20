// Tela Templates (RF-25 a RF-29): Vídeo = os efeitos do motor de reels tocando em loop (E-03/S11);
// Foto = os modelos do motor de posts, com os exemplos já feitos.
import type { Efeito, Preset } from "../../preload/preload";
import { abrirPalco } from "../palco";
import { abrirVisualizador, type Midia } from "../visualizador";
import { avisar, cascata, claude, esc, ico, ligarVideoNoHover, urlMini } from "../util";

type Aba = "video" | "foto";
let aba: Aba = "video";

const ORDEM_FOTO = ["Carrosséis em camadas", "Capas e posts", "Carrosséis"];
const GRUPOS_VIDEO: [string, (e: Efeito) => boolean][] = [
  ["Sobre o vídeo", (e) => !e.recorte],
  ["Com a pessoa recortada", (e) => e.recorte],
];

const secao = (titulo: string, n: number, cards: string, verticais = false) =>
  `<section class="projeto"><h2 class="projeto-nome" style="text-transform:none">${titulo}<span>${n}</span></h2><div class="presets${verticais ? " verticais" : ""}">${cards}</div></section>`;

export async function telaTemplates(el: HTMLElement) {
  const [efeitos, presets] = await Promise.all([window.estudio.efeitos.listar(), window.estudio.presets.listar()]);
  const semAmostra = efeitos.filter((e) => !e.amostra).length;

  const usar = (nome: string) => {
    claude.abrir();
    claude.escrever(`/efeitos ${nome} `);
    avisar("Pedido começado na conversa, completa com o vídeo e o texto");
  };
  const verLoop = (nome: string) => {
    const e = efeitos.find((x) => x.nome === nome);
    if (!e?.amostra) return usar(nome);
    const lista: Midia[] = efeitos.filter((x) => x.amostra).map((x) => ({ tipo: "reel", video: true, titulo: x.nome, sub: x.desc, rel: x.amostra! }));
    const atual = lista.find((m) => m.titulo === nome)!;
    abrirVisualizador(atual, [{ nome: "Usar este", icone: "mais", principal: true, fazer: (m) => usar(m.titulo) }], lista);
  };
  const atualizarAmostras = () => {
    claude.abrir();
    claude.escrever("roda o scripts/amostras-efeitos.py dentro do reels-vlog pra atualizar as amostras dos efeitos do Estúdio");
    avisar("Pedido começado na conversa, é só apertar Enter");
  };

  const cardEfeito = (e: Efeito, i: number) => {
    const img = e.amostra ? `<img src="${urlMini(e.amostra, 360)}" loading="lazy" alt="" />` : `<div class="sem-exemplo">${ico("video", 28)}<span>sem amostra</span></div>`;
    return `<button class="preset" data-efeito="${esc(e.nome)}" ${cascata(i)}>
      <div class="preset-img vertical" ${e.amostra ? `data-video="${esc(e.amostra)}"` : ""}>${img}${e.amostra ? `<span class="selo">${ico("play", 10)}loop</span>` : ""}</div>
      <div class="preset-info"><h3>${esc(e.nome)}</h3><p>${esc(e.desc)}</p><span class="preset-tipo">${e.recorte ? "precisa do recorte" : "efeito de vídeo"}</span></div>
    </button>`;
  };

  const cardFoto = (p: Preset, i: number) => {
    const ex = p.exemplos[0];
    const img = ex ? `<img src="${urlMini(ex.laminas?.[0] ?? ex.rel, 480)}" loading="lazy" alt="" class="${ex.laminas || !p.carrossel ? "" : "faixa"}" />` : `<div class="sem-exemplo">${ico("presets", 28)}</div>`;
    return `<button class="preset" data-foto="${esc(p.nome)}" ${cascata(i)}>
      <div class="preset-img">${img}${p.exemplos.length > 1 ? `<span class="selo">${p.exemplos.length} exemplos</span>` : ""}</div>
      <div class="preset-info"><h3>${esc(p.nome)}</h3><p>${esc(p.desc)}</p><span class="preset-tipo">${p.carrossel ? "carrossel" : "capa / post"}</span></div>
    </button>`;
  };

  const desenhar = () => {
    let corpo: string;
    let sub: string;
    if (aba === "video") {
      sub = `${efeitos.length} efeitos do motor de reels. Passe o mouse pra ver tocando; clique pra abrir no palco ao vivo e ajustar.${semAmostra ? ` ${semAmostra} ainda sem amostra.` : ""}`;
      corpo = GRUPOS_VIDEO.map(([g, f]) => ({ g, itens: efeitos.filter(f) }))
        .filter((x) => x.itens.length)
        .map(({ g, itens }) => secao(g, itens.length, itens.map(cardEfeito).join(""), true))
        .join("");
    } else {
      sub = `${presets.length} modelos do motor de posts. Clique pra ver os exemplos e pedir um novo pro Claude.`;
      corpo = ORDEM_FOTO.map((g) => ({ g, itens: presets.filter((p) => p.grupo === g) }))
        .filter((x) => x.itens.length)
        .map(({ g, itens }) => secao(g, itens.length, itens.map(cardFoto).join("")))
        .join("");
    }
    const chips = ([["video", "Vídeo", efeitos.length], ["foto", "Foto", presets.length]] as [Aba, string, number][])
      .map(([a, n, q]) => `<button class="chip ${aba === a ? "ativo" : ""}" data-aba="${a}">${n}<span>${q}</span></button>`)
      .join("");
    el.innerHTML = `
      <div class="tela larga">
        <header class="cabecalho"><div><h1 class="titulo">Templates</h1><p class="sub curta">${sub}</p></div>
          ${aba === "video" ? `<button class="botao" data-atualizar>${ico("video", 16)}Atualizar amostras</button>` : ""}</header>
        <div class="chips">${chips}</div>
        ${corpo || `<p class="sub">Nada encontrado no motor.</p>`}
      </div>`;
    // a área de conteúdo é a mesma entre telas: o clique fica na .tela, que nasce de novo a cada desenho
    el.querySelector(".tela")!.addEventListener("click", aoClicar);
  };

  const aoClicar = (ev: Event) => {
    const alvo = ev.target as HTMLElement;
    const chip = alvo.closest<HTMLElement>("[data-aba]");
    if (chip) {
      aba = chip.dataset.aba as Aba;
      return desenhar();
    }
    if (alvo.closest("[data-atualizar]")) return atualizarAmostras();

    const ef = alvo.closest<HTMLElement>("[data-efeito]");
    if (ef) {
      const e = efeitos.find((x) => x.nome === ef.dataset.efeito)!;
      // palco ao vivo (S13); se o palco não ligar, o loop MP4 (S11)
      return abrirPalco(efeitos, e.nome, verLoop);
    }

    const ft = alvo.closest<HTMLElement>("[data-foto]");
    if (ft) {
      const p = presets.find((x) => x.nome === ft.dataset.foto)!;
      const pedir = {
        nome: "Pedir um novo",
        icone: "mais",
        principal: true,
        fazer: () => {
          claude.abrir();
          claude.escrever(`faz um ${p.carrossel ? "carrossel" : "post"} no preset ${p.nome} sobre `);
          avisar("Pedido começado na conversa, completa o assunto");
        },
      };
      const midias: Midia[] = p.exemplos.map((ex) => ({ tipo: ex.laminas ? "carrossel" : p.carrossel ? "folha" : "capa", titulo: `${p.nome} · ${ex.titulo}`, sub: p.desc, rel: ex.laminas?.[0] ?? ex.rel, laminas: ex.laminas }));
      if (!midias.length) return pedir.fazer();
      abrirVisualizador(midias[0], [pedir], midias);
    }
  };

  desenhar();
  ligarVideoNoHover(el);
}
