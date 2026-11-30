// Tela Galeria estilo celular (RF-20 a RF-24, RF-120 a RF-124): Fotos (tudo por dia) e Álbuns (projetos e pastas),
// com "Adicionar fotos" (copia para fotos minhas/, converte HEIC). Carrossel abre lâmina por lâmina, reel toca.
import type { Item, Projeto, Secao } from "../../preload/preload";
import { type Acao, abrirVisualizador, type Midia } from "../visualizador";
import { avisar, cascata, esc, ico, ligarVideoNoHover, urlMini } from "../util";

type Vista = "fotos" | "albuns";
type Filtro = "tudo" | "criacoes" | "minhas" | "videos";
type Peca = { id: string; tipo: Midia["tipo"]; titulo: string; rel: string; data: number; album: string; laminas?: string[]; pastaRel?: string; video: boolean };
type Album = { id: string; nome: string; sub: string; pecas: Peca[]; grupo: string }; // grupo: o nome da conta, ou "Material"

let vista: Vista = "fotos";
let filtro: Filtro = "tudo";
let albumAberto: string | null = null;
export const acoesGaleria: Acao[] = []; // o app.ts acrescenta "Agendar"

export const paraMidia = (it: Item, p?: Projeto): Midia => ({
  tipo: it.tipo,
  titulo: it.titulo,
  sub: p ? `${p.nome}${p.data ? ` · ${p.data}` : ""}` : undefined,
  rel: it.rel,
  pastaRel: it.tipo === "carrossel" ? it.id : undefined,
  laminas: it.laminas,
});
const pecaParaMidia = (p: Peca, albuns: Album[]): Midia => ({ tipo: p.tipo, titulo: p.titulo, sub: albuns.find((a) => a.id === p.album)?.nome, rel: p.rel, laminas: p.laminas, pastaRel: p.pastaRel });

function montar(projetos: Projeto[], secoes: Secao[]): Album[] {
  const albuns: Album[] = projetos.map((p) => ({
    id: `p:${p.pasta}`,
    nome: p.nome,
    sub: p.data,
    grupo: p.conta,
    pecas: p.itens.map((it) => ({ id: it.id, tipo: it.tipo, titulo: it.titulo, rel: it.rel, data: it.data, album: `p:${p.pasta}`, laminas: it.laminas, pastaRel: it.tipo === "carrossel" ? it.id : undefined, video: it.tipo === "reel" })),
  }));
  for (const s of secoes) {
    if (!s.itens.length) continue;
    albuns.push({
      id: `s:${s.id}`,
      nome: s.nome,
      sub: s.desc,
      grupo: "Material",
      pecas: s.itens.map((it) => ({ id: it.rel, tipo: it.tipo === "video" ? "reel" : "foto", titulo: it.nome, rel: it.rel, data: it.data, album: `s:${s.id}`, video: it.tipo === "video" })),
    });
  }
  return albuns;
}

// rótulo do dia: Hoje, Ontem, ou "sexta, 14 de novembro"
function rotuloDia(t: number) {
  const d = new Date(t);
  const hoje = new Date();
  const ontem = new Date(Date.now() - 86400000);
  const igual = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (igual(d, hoje)) return "Hoje";
  if (igual(d, ontem)) return "Ontem";
  return d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", ...(d.getFullYear() !== hoje.getFullYear() ? { year: "numeric" } : {}) });
}

function tile(p: Peca, i: number) {
  const selo = p.laminas ? `<span class="selo">${ico("pilha", 14)}${p.laminas.length}</span>` : p.video ? `<span class="selo">${ico("play", 12)}</span>` : "";
  return `<button class="tile ${p.tipo}" data-peca="${esc(p.id)}" ${p.video ? `data-video="${esc(p.rel)}"` : ""} ${cascata(i)}><img src="${urlMini(p.rel, p.tipo === "folha" ? 600 : 360)}" loading="lazy" alt="" />${selo}<span class="tile-nome">${esc(p.titulo)}</span></button>`;
}

export async function telaGaleria(el: HTMLElement) {
  const [projetos, secoes] = await Promise.all([window.estudio.galeria.listar(), window.estudio.biblioteca.listar()]);
  const albuns = montar(projetos, secoes);
  const heic = secoes.find((s) => s.id === "minhas")?.heic ?? 0;

  const topo = `
    <header class="cabecalho">
      <div><h1 class="titulo">Galeria</h1><p class="sub curta">Tudo o que você e o Claude fizeram, por dia ou em álbuns. Arraste fotos pra cá pra guardar nas suas fotos.</p></div>
      <button class="botao principal" id="adicionar">${ico("mais", 16)}Adicionar fotos</button>
    </header>
    <div class="galeria-barra">
      <div class="alternar"><button data-v="fotos" class="${vista === "fotos" && !albumAberto ? "ativo" : ""}">${ico("biblioteca", 15)}Fotos</button><button data-v="albuns" class="${vista === "albuns" || albumAberto ? "ativo" : ""}">${ico("galeria", 15)}Álbuns</button></div>
      ${heic ? `<button class="botao" id="converter">${ico("ok", 15)}Converter ${heic} foto${heic > 1 ? "s" : ""} HEIC</button>` : ""}
    </div>`;

  let corpo = "";
  let visiveis: Peca[] = [];
  if (albumAberto) {
    const a = albuns.find((x) => x.id === albumAberto);
    visiveis = a ? [...a.pecas].sort((x, y) => y.data - x.data) : [];
    corpo = `<button class="voltar" id="voltar">${ico("esq", 16)}Álbuns</button><h2 class="album-titulo">${esc(a?.nome ?? "")}<span>${visiveis.length} itens</span></h2><div class="grade-fotos">${visiveis.map(tile).join("")}</div>`;
  } else if (vista === "albuns") {
    corpo = [...new Set(albuns.map((a) => a.grupo).filter((g) => g !== "Material")), "Material"]
      .map((g) => {
        const lista = albuns.filter((a) => a.grupo === g);
        if (!lista.length) return "";
        return `<section class="projeto"><h2 class="projeto-nome" style="text-transform:none">${esc(g)}<span>${lista.length}</span></h2><div class="albuns">${lista
          .map((a, i) => {
            const capas = [...a.pecas].sort((x, y) => y.data - x.data).slice(0, 4);
            return `<button class="album" data-album="${esc(a.id)}" ${cascata(i)}><div class="album-capa n${capas.length}">${capas.map((c) => `<img src="${urlMini(c.rel, 300)}" loading="lazy" alt="" />`).join("")}</div><b>${esc(a.nome)}</b><span>${a.pecas.length} itens</span></button>`;
          })
          .join("")}</div></section>`;
      })
      .join("");
  } else {
    // Fotos: tudo menos as referências, do mais novo pro mais antigo, separado por dia
    const todas = albuns.filter((a) => a.id !== "s:referencias" && a.id !== "s:premium").flatMap((a) => a.pecas);
    const unicas = [...new Map(todas.map((p) => [p.rel, p])).values()];
    visiveis = unicas
      .filter((p) => (filtro === "tudo" ? true : filtro === "criacoes" ? p.album.startsWith("p:") && p.tipo !== "folha" : filtro === "minhas" ? p.album === "s:minhas" : p.video))
      .sort((x, y) => y.data - x.data);
    const dias = new Map<string, Peca[]>();
    for (const p of visiveis) dias.set(rotuloDia(p.data), [...(dias.get(rotuloDia(p.data)) ?? []), p]);
    const chips = ([["tudo", "Tudo"], ["criacoes", "Criações"], ["minhas", "Suas fotos"], ["videos", "Vídeos"]] as [Filtro, string][])
      .map(([f, n]) => `<button class="chip ${filtro === f ? "ativo" : ""}" data-f="${f}">${n}</button>`)
      .join("");
    let k = 0;
    corpo = `<div class="chips">${chips}</div>${
      visiveis.length
        ? [...dias.entries()].map(([dia, ps]) => `<section class="dia-grupo"><h3 class="dia-rotulo">${dia}<span>${ps.length}</span></h3><div class="grade-fotos">${ps.map((p) => tile(p, k++)).join("")}</div></section>`).join("")
        : `<div class="vazio"><h2>Nada aqui ainda</h2><p>Use <b>Adicionar fotos</b> ou arraste as suas fotos pra esta tela.</p></div>`
    }`;
  }

  el.innerHTML = `<div class="tela larga">${topo}${corpo}</div>`;

  el.querySelectorAll<HTMLElement>("[data-v]").forEach((b) =>
    b.addEventListener("click", () => {
      vista = b.dataset.v as Vista;
      albumAberto = null;
      telaGaleria(el);
    }),
  );
  el.querySelectorAll<HTMLElement>("[data-f]").forEach((b) =>
    b.addEventListener("click", () => {
      filtro = b.dataset.f as Filtro;
      telaGaleria(el);
    }),
  );
  el.querySelectorAll<HTMLElement>("[data-album]").forEach((b) =>
    b.addEventListener("click", () => {
      albumAberto = b.dataset.album!;
      telaGaleria(el);
    }),
  );
  el.querySelector("#voltar")?.addEventListener("click", () => {
    albumAberto = null;
    vista = "albuns";
    telaGaleria(el);
  });
  el.querySelector("#adicionar")!.addEventListener("click", async () => {
    const r = await window.estudio.galeria.escolherEAdicionar();
    if (r) mostrarResultado(r, el);
  });
  el.querySelector("#converter")?.addEventListener("click", async () => {
    avisar("Convertendo HEIC…");
    const r = await window.estudio.galeria.converterHeic();
    avisar(r.convertidas ? `${r.convertidas} foto${r.convertidas > 1 ? "s" : ""} convertida${r.convertidas > 1 ? "s" : ""}` : "Nada convertido");
    telaGaleria(el);
  });

  const midias = visiveis.map((p) => pecaParaMidia(p, albuns));
  el.querySelectorAll<HTMLElement>("[data-peca]").forEach((t) => {
    const i = visiveis.findIndex((p) => p.id === t.dataset.peca);
    t.addEventListener("click", () => abrirVisualizador(midias[i], visiveis[i].album.startsWith("p:") ? acoesGaleria : [], midias));
  });
  ligarVideoNoHover(el);
}

export function mostrarResultado(r: { adicionadas: string[]; convertidas: number; ignoradas: string[]; erros: string[] }, el?: HTMLElement) {
  const partes = [`${r.adicionadas.length} adicionada${r.adicionadas.length === 1 ? "" : "s"} às suas fotos`];
  if (r.convertidas) partes.push(`${r.convertidas} HEIC convertida${r.convertidas > 1 ? "s" : ""}`);
  if (r.ignoradas.length) partes.push(`${r.ignoradas.length} ignorada${r.ignoradas.length > 1 ? "s" : ""}`);
  if (r.erros.length) partes.push(r.erros[0]);
  avisar(partes.join(" · "));
  if (el) {
    vista = "fotos";
    filtro = "minhas";
    albumAberto = null;
    telaGaleria(el);
  }
}

