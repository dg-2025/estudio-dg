// Tela Filmes e Séries (RF-140 a RF-144, E-06): solta o episódio, pede os cortes ao Claude (/cortes)
// e mostra as 3 partes de cada episódio em ordem, com Ver, Pedir ajuste e Agendar.
import type { Conta, EpisodioCorte, PalpiteEpisodio } from "../../preload/preload";
import { abrirVisualizador } from "../visualizador";
import { abrirEditor } from "./agenda";
import { avisar, cascata, claude, esc, ico, ligarVideoNoHover, urlMini } from "../util";

let pendente: PalpiteEpisodio | null = null;
let raizTela: HTMLElement | null = null;

const ETAPA: Record<EpisodioCorte["etapa"], string> = {
  preparando: "Preparando",
  "pronto-para-escolher": "Escolhendo os momentos",
  roteiro: "Roteiro pronto",
  renderizando: "Renderizando",
  pronto: "Pronto",
};

// chamado pelo app.ts quando um arquivo é solto com esta tela aberta
export async function filmesSoltar(arquivos: File[]) {
  const f = arquivos[0];
  if (!f) return;
  const p = await window.estudio.cortes.palpite(f);
  if (!p) return avisar("Isso não é um vídeo");
  pendente = p;
  if (raizTela) telaFilmes(raizTela);
}

export async function telaFilmes(el: HTMLElement) {
  raizTela = el;
  const [lista, contas] = await Promise.all([window.estudio.cortes.listar(), window.estudio.contas.listar()]);
  const series = [...new Set(lista.map((e) => e.serie))];
  el.innerHTML = `
    <div class="tela larga">
      <header class="cabecalho">
        <div><h1 class="titulo">Filmes e Séries</h1><p class="sub curta">Solte um episódio dublado e o Claude acha os 3 momentos mais fortes, narra com a sua voz e monta as partes em sequência.</p></div>
        <button class="botao" id="fs-escolher">${ico("mais", 16)}Escolher episódio</button>
      </header>
      ${pendente ? formulario(pendente, series, contas) : `<div class="fs-soltar" id="fs-soltar">${ico("filme", 26)}<div><b>Arraste o episódio pra cá</b><span>mp4, mkv ou avi, dublado em português</span></div></div>`}
      <div id="fs-lista">${lista.length ? agrupar(lista) : `<div class="vazio"><h2>Nenhum episódio ainda</h2><p>O primeiro que você soltar aparece aqui, com as partes chegando conforme ficam prontas.</p></div>`}</div>
    </div>`;
  ligarVideoNoHover(el);

  el.querySelector("#fs-escolher")!.addEventListener("click", async () => {
    const p = await window.estudio.cortes.escolher();
    if (p) {
      pendente = p;
      telaFilmes(el);
    }
  });
  el.querySelector("#fs-cancelar")?.addEventListener("click", () => {
    pendente = null;
    telaFilmes(el);
  });
  el.querySelector<HTMLFormElement>("#fs-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!pendente) return;
    const v = (id: string) => el.querySelector<HTMLInputElement>(id)!.value.trim();
    const serie = v("#fs-serie").replace(/"/g, "");
    const temporada = Number(v("#fs-temporada")) || 1;
    const episodio = Number(v("#fs-episodio")) || 1;
    if (!serie) return avisar("Falta o nome da série");
    const conta = el.querySelector<HTMLSelectElement>("#fs-conta")?.value || "filmes-e-series";
    claude.abrir();
    claude.escrever(`/cortes "${pendente.caminho}" --serie "${serie}" --temporada ${temporada} --episodio ${episodio}${conta !== "filmes-e-series" ? ` --conta ${conta}` : ""}\r`);
    avisar("Pedido mandado pro Claude");
    pendente = null;
    telaFilmes(el);
  });

  const porPasta = new Map(lista.map((e) => [e.pasta, e]));
  el.querySelectorAll<HTMLElement>("[data-acao]").forEach((b) =>
    b.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const ep = porPasta.get(b.dataset.pasta!)!;
      const n = Number(b.dataset.n);
      const parte = ep.partes.find((x) => x.n === n);
      const nome = `${ep.serie} T${ep.temporada}E${ep.episodio} · Parte ${n}`;
      if (b.dataset.acao === "ver" && parte?.rel) {
        abrirVisualizador({ tipo: "reel", titulo: nome, sub: `de ${ep.partes.length}`, rel: parte.rel }, [
          { nome: "Agendar", icone: "agenda", principal: true, fazer: () => agendar(parte.rel!) },
        ]);
      } else if (b.dataset.acao === "ajuste") {
        claude.abrir();
        claude.escrever(`/cortes ajuste ${ep.pasta} parte ${n}: `);
        avisar("Diga o que mudar e aperte Enter");
      } else if (b.dataset.acao === "agendar" && parte?.rel) agendar(parte.rel);
      else if (b.dataset.acao === "continuar") {
        claude.abrir();
        claude.escrever(`/cortes continuar ${ep.pasta}\r`);
      }
    }),
  );
}

function agendar(rel: string) {
  abrirEditor({ formato: "reel", arquivos: [rel] }, () => avisar("Agendado"));
}

function formulario(p: PalpiteEpisodio, series: string[], contas: Conta[]) {
  // os cortes vão pra uma conta de cortes (conta.json com "tipo": "cortes"); sem nenhuma, oferece todas
  const deCortes = contas.filter((c) => c.tipo === "cortes");
  const opcoes = (deCortes.length ? deCortes : contas.filter((c) => c.id !== "_sem-conta"))
    .map((c) => `<option value="${esc(c.id)}" ${c.id === "filmes-e-series" ? "selected" : ""}>${esc(c.nome)}</option>`)
    .join("");
  const nome = p.caminho.split(/[\\/]/).pop() ?? "";
  return `
    <form class="fs-form" id="fs-form">
      <div class="fs-arquivo">${ico("filme", 20)}<span title="${esc(p.caminho)}">${esc(nome)}</span></div>
      <label>Série<input class="campo" id="fs-serie" list="fs-series" value="${esc(p.serie)}" placeholder="Rick and Morty" /></label>
      <datalist id="fs-series">${series.map((s) => `<option value="${esc(s)}"></option>`).join("")}</datalist>
      <label class="curto">Temporada<input class="campo" id="fs-temporada" type="number" min="1" value="${p.temporada}" /></label>
      <label class="curto">Episódio<input class="campo" id="fs-episodio" type="number" min="1" value="${p.episodio}" /></label>
      ${deCortes.length > 1 || !deCortes.length ? `<label>Conta<select class="campo" id="fs-conta">${opcoes}</select></label>` : `<input type="hidden" id="fs-conta" value="${esc(deCortes[0].id)}" />`}
      <div class="fs-form-acoes">
        <button type="button" class="botao" id="fs-cancelar">Cancelar</button>
        <button class="botao principal">${ico("claude", 16)}Fazer cortes</button>
      </div>
    </form>`;
}

function agrupar(lista: EpisodioCorte[]) {
  const grupos = new Map<string, EpisodioCorte[]>();
  for (const e of lista) grupos.set(e.serie, [...(grupos.get(e.serie) ?? []), e]);
  let i = 0;
  return [...grupos]
    .map(
      ([serie, eps]) => `
      <section class="fs-serie">
        <h2>${esc(serie)}</h2>
        ${eps
          .map(
            (e) => `
          <div class="fs-ep">
            <div class="fs-ep-topo">
              <h3>T${e.temporada} · Episódio ${e.episodio}${e.titulo ? ` <span>${esc(e.titulo)}</span>` : ""}</h3>
              <span class="fs-etapa ${e.etapa}">${ETAPA[e.etapa]}</span>
              ${e.etapa !== "pronto" ? `<button class="botao" data-acao="continuar" data-pasta="${esc(e.pasta)}">${ico("claude", 15)}Continuar</button>` : ""}
            </div>
            <div class="fs-partes">
              ${e.partes
                .map(
                  (p) => `
                <div class="fs-parte ${p.rel ? "" : "falta"}" ${cascata(i++)}>
                  ${
                    p.rel
                      ? `<button class="fs-mini" data-acao="ver" data-pasta="${esc(e.pasta)}" data-n="${p.n}" data-video="${esc(p.rel)}"><img src="${urlMini(p.rel, 360)}" alt="" loading="lazy" /><span class="selo">${ico("play", 12)}Parte ${p.n}</span></button>`
                      : `<div class="fs-mini vazia"><b>Parte ${p.n}</b><span>${e.etapa === "pronto" ? "" : "ainda não saiu"}</span></div>`
                  }
                  <div class="fs-parte-acoes">
                    <button class="botao" data-acao="ajuste" data-pasta="${esc(e.pasta)}" data-n="${p.n}" ${p.rel ? "" : "disabled"}>Pedir ajuste</button>
                    <button class="botao" data-acao="agendar" data-pasta="${esc(e.pasta)}" data-n="${p.n}" ${p.rel ? "" : "disabled"}>${ico("agenda", 15)}Agendar</button>
                  </div>
                </div>`,
                )
                .join("")}
            </div>
          </div>`,
          )
          .join("")}
      </section>`,
    )
    .join("");
}
