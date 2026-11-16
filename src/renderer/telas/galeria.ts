// Tela Galeria (RF-20, RF-21, RF-23, RF-24): tudo o que já foi feito, por projeto, em grade de perfil.
import type { Item, Projeto } from "../../preload/preload";
import { type Acao, abrirVisualizador, type Midia } from "../visualizador";
import { esc, ico, tiposNome, urlArquivo, urlMini } from "../util";

type Filtro = "tudo" | "capa" | "carrossel" | "reel" | "folha";
let filtro: Filtro = "tudo";
export const acoesGaleria: Acao[] = []; // o app.ts acrescenta "Agendar" (S04)

export const paraMidia = (it: Item, p?: Projeto): Midia => ({
  tipo: it.tipo,
  titulo: it.titulo,
  sub: p ? `${p.nome}${p.data ? ` · ${p.data}` : ""}` : undefined,
  rel: it.rel,
  pastaRel: it.tipo === "carrossel" ? it.id : undefined,
  laminas: it.laminas,
});

function tile(it: Item) {
  const selo =
    it.tipo === "carrossel" ? `<span class="selo">${ico("pilha", 15)}${it.laminas?.length}</span>` : it.tipo === "reel" ? `<span class="selo">${ico("play", 13)}</span>` : "";
  const midia =
    it.tipo === "reel"
      ? `<video src="${urlArquivo(it.rel)}#t=1.2" muted preload="metadata" playsinline loop></video>`
      : `<img src="${urlMini(it.rel, it.tipo === "folha" ? 600 : 420)}" loading="lazy" alt="" />`;
  return `<button class="tile ${it.tipo}" data-id="${esc(it.id)}">${midia}${selo}<span class="tile-nome">${esc(it.titulo)}</span></button>`;
}

export async function telaGaleria(el: HTMLElement) {
  const projetos = await window.estudio.galeria.listar();
  const todos = projetos.flatMap((p) => p.itens);
  const conta = (t: Filtro) => (t === "tudo" ? todos.length : todos.filter((i) => i.tipo === t).length);
  const chips = (["tudo", "capa", "carrossel", "reel", "folha"] as Filtro[])
    .filter((t) => conta(t) > 0)
    .map((t) => `<button class="chip ${filtro === t ? "ativo" : ""}" data-f="${t}">${t === "tudo" ? "Tudo" : tiposNome[t] + "s"}<span>${conta(t)}</span></button>`)
    .join("");

  const visiveis = projetos.map((p) => ({ p, itens: p.itens.filter((i) => filtro === "tudo" || i.tipo === filtro) })).filter((x) => x.itens.length);
  const lista: { it: Item; p: Projeto }[] = visiveis.flatMap(({ p, itens }) => itens.map((it) => ({ it, p })));

  el.innerHTML = `
    <div class="tela larga">
      <header class="cabecalho">
        <div><h1 class="titulo">Galeria</h1><p class="sub curta">${todos.length} peças em ${projetos.length} projetos. Atualiza sozinha quando o Claude renderiza algo novo.</p></div>
      </header>
      <div class="chips">${chips}</div>
      ${
        visiveis.length
          ? visiveis
              .map(({ p, itens }) => `<section class="projeto"><h2 class="projeto-nome">${esc(p.nome)}<span>${p.data}</span></h2><div class="perfil">${itens.map(tile).join("")}</div></section>`)
              .join("")
          : `<div class="vazio"><h2>Nada por aqui ainda</h2><p>Quando o Claude renderizar capas, carrosséis ou reels em <code>projetos/*/3-final</code>, eles aparecem aqui.</p></div>`
      }
    </div>`;

  el.querySelectorAll<HTMLElement>(".chip").forEach((c) =>
    c.addEventListener("click", () => {
      filtro = c.dataset.f as Filtro;
      telaGaleria(el);
    }),
  );
  const midias = lista.map(({ it, p }) => paraMidia(it, p));
  el.querySelectorAll<HTMLElement>(".tile").forEach((t) => {
    const i = lista.findIndex((x) => x.it.id === t.dataset.id);
    t.addEventListener("click", () => abrirVisualizador(midias[i], acoesGaleria, midias));
    const v = t.querySelector("video");
    if (v) {
      t.addEventListener("mouseenter", () => v.play().catch(() => {}));
      t.addEventListener("mouseleave", () => v.pause());
    }
  });
}
