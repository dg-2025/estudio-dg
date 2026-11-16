// Tela Presets (RF-25 a RF-27): vitrine dos modelos do motor de posts, com os exemplos já feitos.
import type { Preset } from "../../preload/preload";
import { abrirVisualizador, type Midia } from "../visualizador";
import { avisar, cascata, claude, esc, ico, urlMini } from "../util";

const ORDEM = ["Carrosséis em camadas", "Capas e posts", "Carrosséis"];

export async function telaPresets(el: HTMLElement) {
  const presets = await window.estudio.presets.listar();
  const grupos = ORDEM.map((g) => ({ g, itens: presets.filter((p) => p.grupo === g) })).filter((x) => x.itens.length);

  const card = (p: Preset, i: number) => {
    const ex = p.exemplos[0];
    const img = ex ? `<img src="${urlMini(ex.laminas?.[0] ?? ex.rel, 480)}" loading="lazy" alt="" class="${ex.laminas || !p.carrossel ? "" : "faixa"}" />` : `<div class="sem-exemplo">${ico("presets", 28)}</div>`;
    return `<button class="preset" data-nome="${esc(p.nome)}" ${cascata(i)}>
      <div class="preset-img">${img}${p.exemplos.length > 1 ? `<span class="selo">${p.exemplos.length} exemplos</span>` : ""}</div>
      <div class="preset-info"><h3>${esc(p.nome)}</h3><p>${esc(p.desc)}</p><span class="preset-tipo">${p.carrossel ? "carrossel" : "capa / post"}</span></div>
    </button>`;
  };

  el.innerHTML = `
    <div class="tela larga">
      <header class="cabecalho"><div><h1 class="titulo">Presets</h1><p class="sub curta">${presets.length} modelos do motor de posts. Clique pra ver os exemplos e pedir um novo pro Claude.</p></div></header>
      ${grupos.map(({ g, itens }) => `<section class="projeto"><h2 class="projeto-nome" style="text-transform:none">${g}<span>${itens.length}</span></h2><div class="presets">${itens.map((p, i) => card(p, i)).join("")}</div></section>`).join("")}
    </div>`;

  el.querySelectorAll<HTMLElement>(".preset").forEach((b) =>
    b.addEventListener("click", () => {
      const p = presets.find((x) => x.nome === b.dataset.nome)!;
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
    }),
  );
}
