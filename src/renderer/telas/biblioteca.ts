// Tela Biblioteca (RF-40 a RF-43): pastas de material do Social-Midia e a busca no banco do Pixabay.
import type { Resultado } from "../../preload/preload";
import { abrirVisualizador, type Midia } from "../visualizador";
import { avisar, cascata, esc, ico } from "../util";

let termo = "";
let tipoBusca: "foto" | "video" = "foto";
let resultados: Resultado[] = [];
let total = 0;

export async function telaBiblioteca(el: HTMLElement) {
  el.innerHTML = `
    <div class="tela larga">
      <header class="cabecalho"><div><h1 class="titulo">Banco de imagens</h1><p class="sub curta">Fotos e vídeos livres do Pixabay. O que você baixar vai pros álbuns da galeria e fica anotado com a fonte.</p></div></header>
      <div id="bib-corpo"></div>
    </div>`;
  pixabay(el.querySelector<HTMLElement>("#bib-corpo")!);
}

async function pixabay(el: HTMLElement) {
  const tem = await window.estudio.pixabay.temChave();
  el.innerHTML = `
    <form class="busca" id="busca">
      <div class="busca-campo">${ico("busca", 18)}<input id="termo" placeholder="barbearia, hambúrguer, escritório contabilidade…" value="${esc(termo)}" ${tem ? "" : "disabled"} /></div>
      <div class="alternar">
        <button type="button" class="${tipoBusca === "foto" ? "ativo" : ""}" data-t="foto">${ico("biblioteca", 15)}Fotos</button>
        <button type="button" class="${tipoBusca === "video" ? "ativo" : ""}" data-t="video">${ico("video", 15)}Vídeos</button>
      </div>
      <button class="botao principal" ${tem ? "" : "disabled"}>Buscar</button>
    </form>
    ${tem ? "" : `<p class="bib-desc aviso-chave">Falta a <code>PIXABAY_API_KEY</code> no <code>.env</code> do Social-Midia.</p>`}
    <p class="bib-desc" id="bib-total">${total ? `${total} resultados · licença livre do Pixabay (uso comercial, sem crédito) · as já usadas aparecem marcadas` : "Busque em português. O que você baixar vai pra biblioteca e fica anotado com a fonte."}</p>
    <div class="resultados" id="resultados"></div>`;

  const desenhar = () => {
    const r = el.querySelector<HTMLElement>("#resultados")!;
    r.innerHTML = resultados
      .map(
        (x, i) =>
          `<button class="resultado" data-i="${i}" ${cascata(i)}><img src="${esc(x.previa)}" loading="lazy" alt="" />${x.tipo === "video" ? `<span class="selo">${ico("play", 12)}${x.duracao}s</span>` : ""}${x.usada ? `<span class="selo usada">${ico("ok", 12)}usada</span>` : ""}</button>`,
      )
      .join("");
    r.querySelectorAll<HTMLElement>(".resultado").forEach((b) => b.addEventListener("click", () => abrirResultado(resultados[Number(b.dataset.i)])));
  };
  desenhar();

  el.querySelectorAll<HTMLElement>("[data-t]").forEach((b) =>
    b.addEventListener("click", () => {
      tipoBusca = b.dataset.t as "foto" | "video";
      el.querySelectorAll("[data-t]").forEach((x) => x.classList.toggle("ativo", x === b));
      if (termo) el.querySelector<HTMLFormElement>("#busca")!.requestSubmit();
    }),
  );
  el.querySelector<HTMLFormElement>("#busca")!.addEventListener("submit", async (e) => {
    e.preventDefault();
    termo = el.querySelector<HTMLInputElement>("#termo")!.value.trim();
    if (!termo) return;
    el.querySelector("#bib-total")!.textContent = "Buscando…";
    const r = await window.estudio.pixabay.buscar(termo, tipoBusca);
    if (r.erro) {
      avisar(r.erro);
      return;
    }
    resultados = r.itens;
    total = r.total;
    el.querySelector("#bib-total")!.textContent = `${total} resultados · licença livre do Pixabay (uso comercial, sem crédito) · as já usadas aparecem marcadas`;
    desenhar();
  });
}

function abrirResultado(x: Resultado) {
  const m: Midia = { tipo: "foto", titulo: x.tags.split(",").slice(0, 3).join(", "), sub: `${x.largura}×${x.altura}${x.duracao ? ` · ${x.duracao}s` : ""}${x.usada ? " · já usada num post" : ""}`, rel: "", url: x.grande, video: x.tipo === "video" };
  abrirVisualizador(m, [
    {
      nome: x.tipo === "video" ? "Baixar pros reels" : "Baixar pra biblioteca",
      icone: "baixar",
      principal: true,
      fazer: async () => {
        avisar("Baixando…");
        const r = await window.estudio.pixabay.baixar(x, termo);
        if ("erro" in r) return avisar(r.erro);
        x.usada = true;
        avisar("Baixado. Já está na biblioteca e anotado no FONTES.md");
      },
    },
    { nome: "Abrir no Pixabay", icone: "busca", fazer: () => window.open(x.pagina, "_blank") },
  ]);
}
