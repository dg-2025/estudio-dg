// Tela Perfil (RF-130 a RF-133): o perfil do Instagram nas cores do estúdio, para montar o portfólio.
// A grade mostra os posts da agenda (publicados e agendados), do mais novo pro mais antigo, como no Instagram.
import type { Perfil, Post } from "../../preload/preload";
import { abrirEditor, miniPost } from "./agenda";
import { avisar, cascata, esc, ico, urlMini } from "../util";

type Aba = "posts" | "reels" | "planejados";
let aba: Aba = "posts";
let comRascunhos = false;

const numero = (n: number) => (n >= 10000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1).replace(".", ",")} mil` : n.toLocaleString("pt-BR"));

function tile(p: Post, i: number) {
  const futuro = p.status !== "publicado";
  const selo = p.formato === "carrossel" ? ico("pilha", 15) : p.formato === "reel" ? ico("video", 15) : "";
  const quando = new Date(p.quando).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
  return `<button class="ig-tile ${futuro ? "futuro" : ""} ${p.status}" data-id="${p.id}" ${cascata(i)}>
    <img src="${urlMini(miniPost(p), 420)}" loading="lazy" alt="" />
    ${selo ? `<span class="ig-selo">${selo}</span>` : ""}
    ${futuro ? `<span class="ig-quando">${ico(p.status === "rascunho" ? "lixo" : "relogio", 12)}${p.status === "rascunho" ? "rascunho" : quando}</span>` : ""}
  </button>`;
}

export async function telaPerfil(el: HTMLElement) {
  const [perfil, agenda, conta] = await Promise.all([window.estudio.perfil.ler(), window.estudio.agenda.ler(), window.estudio.meta.conta()]);
  const publicados = agenda.posts.filter((p) => p.status === "publicado");
  const naGrade = agenda.posts
    .filter((p) => (aba === "planejados" ? p.status !== "publicado" && (comRascunhos || p.status !== "rascunho") : p.status === "publicado" || p.status === "agendado" || p.status === "publicando"))
    .filter((p) => aba !== "reels" || p.formato === "reel")
    .sort((a, b) => b.quando.localeCompare(a.quando));
  const seguidores = conta.ok && conta.seguidores != null ? conta.seguidores : perfil.seguidores;

  el.innerHTML = `
    <div class="tela ig">
      <div class="ig-coluna">
        <div class="ig-topo"><b>${esc(perfil.usuario)}</b>${ico("dir", 14, "ig-seta")}<span class="ig-ponto"></span><span style="flex:1"></span><button class="botao-ico" data-a="novo" title="Novo post">${ico("mais", 20)}</button></div>
        <div class="ig-cabeca">
          <button class="ig-avatar" data-a="editar" title="Trocar foto"><img src="${urlMini(perfil.avatar, 300)}" alt="" /></button>
          <div class="ig-numeros">
            <div><b>${publicados.length}</b><span>posts</span></div>
            <div><b>${numero(seguidores)}</b><span>seguidores</span></div>
            <div><b>${numero(perfil.seguindo)}</b><span>seguindo</span></div>
          </div>
        </div>
        <div class="ig-nome">${esc(perfil.nome)}</div>
        <div class="ig-bio">${esc(perfil.bio)}</div>
        ${perfil.link ? `<a class="ig-link" href="https://${esc(perfil.link.replace(/^https?:\/\//, ""))}" target="_blank">${ico("dir", 13)}${esc(perfil.link.replace(/^https?:\/\//, ""))}</a>` : ""}
        <div class="ig-botoes"><button class="botao" data-a="editar">Editar perfil</button><button class="botao" data-a="compartilhar">Compartilhar perfil</button></div>
        <div class="ig-destaques">
          <button class="ig-destaque" data-a="novo"><span class="ig-circulo novo">${ico("mais", 22)}</span>Novo</button>
          <button class="ig-destaque" data-a="ja"><span class="ig-circulo">${ico("ok", 20)}</span>Já postei</button>
          <button class="ig-destaque" data-ir="agenda"><span class="ig-circulo">${ico("agenda", 20)}</span>Agenda</button>
          <button class="ig-destaque" data-ir="galeria"><span class="ig-circulo">${ico("galeria", 20)}</span>Galeria</button>
        </div>
        <div class="ig-abas">
          <button data-aba="posts" class="${aba === "posts" ? "ativa" : ""}" title="Posts">${ico("galeria", 20)}</button>
          <button data-aba="reels" class="${aba === "reels" ? "ativa" : ""}" title="Reels">${ico("video", 20)}</button>
          <button data-aba="planejados" class="${aba === "planejados" ? "ativa" : ""}" title="Planejados">${ico("relogio", 20)}</button>
        </div>
        ${aba === "planejados" ? `<label class="ig-rascunhos"><input type="checkbox" id="rascunhos" ${comRascunhos ? "checked" : ""} /> mostrar rascunhos</label>` : ""}
        ${
          naGrade.length
            ? `<div class="ig-grade">${naGrade.map((p, i) => tile(p, i)).join("")}</div>`
            : `<div class="vazio ig-vazio"><h2>${aba === "planejados" ? "Nada planejado" : "A grade aparece aqui"}</h2><p>${
                aba === "planejados"
                  ? "Agende posts pela galeria ou pela Agenda e veja como o perfil vai ficar."
                  : "Os posts publicados e agendados entram aqui, do mais novo pro mais antigo. Os 2 reels que já estão no ar? Registra em <b>Já postei</b>."
              }</p><button class="botao principal" data-a="ja" style="margin-top:16px">${ico("ok", 15)}Registrar post já publicado</button></div>`
        }
        <p class="ig-nota">Prévia montada com a agenda${conta.ok ? ` · seguidores vindos da Meta (@${esc(conta.usuario)})` : " · números do perfil.json"}. Os que estão com relógio ainda não foram ao ar.</p>
      </div>
    </div>`;

  const recarregar = () => telaPerfil(el);
  el.querySelectorAll<HTMLElement>("[data-aba]").forEach((b) =>
    b.addEventListener("click", () => {
      aba = b.dataset.aba as Aba;
      recarregar();
    }),
  );
  el.querySelector<HTMLInputElement>("#rascunhos")?.addEventListener("change", (e) => {
    comRascunhos = (e.target as HTMLInputElement).checked;
    recarregar();
  });
  el.querySelectorAll<HTMLElement>(".ig-tile").forEach((t) => t.addEventListener("click", () => abrirEditor(agenda.posts.find((p) => p.id === t.dataset.id)!, recarregar)));
  el.querySelectorAll<HTMLElement>("[data-a]").forEach((b) =>
    b.addEventListener("click", () => {
      const a = b.dataset.a;
      if (a === "novo") abrirEditor({}, recarregar);
      else if (a === "ja") abrirEditor({ status: "publicado", quando: new Date(Date.now() - 86400000).toISOString().slice(0, 11) + "19:00" }, recarregar);
      else if (a === "editar") editarPerfil(perfil, recarregar);
      else if (a === "compartilhar") {
        navigator.clipboard.writeText(`https://instagram.com/${perfil.usuario}`);
        avisar("Link do perfil copiado");
      }
    }),
  );
}

// ---------- editar perfil (nome, @, bio, link, números e foto)
async function editarPerfil(p: Perfil, aoSalvar: () => void) {
  const secoes = await window.estudio.biblioteca.listar();
  const fotos = [...(secoes.find((s) => s.id === "minhas")?.itens ?? []), ...(secoes.find((s) => s.id === "fotos")?.itens.filter((i) => /daniel/i.test(i.nome)) ?? [])].filter((i) => i.tipo === "foto");
  const novo = { ...p };
  const fundo = document.createElement("div");
  fundo.className = "modal-fundo";
  fundo.innerHTML = `
    <div class="modal" style="width:min(760px,100%)">
      <header class="modal-topo"><h2>Editar perfil</h2><button class="botao-ico" data-a="fechar">${ico("fechar")}</button></header>
      <div class="modal-corpo editor-perfil">
        <label class="rotulo">Foto de perfil</label>
        <div class="escolher-avatar">${fotos.map((f) => `<button class="${f.rel === p.avatar ? "ativa" : ""}" data-foto="${esc(f.rel)}"><img src="${urlMini(f.rel, 160)}" alt="" /></button>`).join("")}</div>
        <div class="linha">
          <div><label class="rotulo">Nome</label><input class="campo" id="p-nome" value="${esc(p.nome)}" /></div>
          <div><label class="rotulo">Usuário</label><input class="campo" id="p-usuario" value="${esc(p.usuario)}" /></div>
        </div>
        <label class="rotulo">Bio <span class="contador" id="p-cont">${p.bio.length}/150</span></label>
        <textarea id="p-bio" rows="4" style="min-height:100px">${esc(p.bio)}</textarea>
        <div class="linha">
          <div><label class="rotulo">Link</label><input class="campo" id="p-link" value="${esc(p.link)}" /></div>
          <div><label class="rotulo">Seguidores</label><input class="campo" id="p-seg" type="number" value="${p.seguidores}" /></div>
          <div><label class="rotulo">Seguindo</label><input class="campo" id="p-sgn" type="number" value="${p.seguindo}" /></div>
        </div>
        <div class="editor-acoes"><span style="flex:1"></span><button class="botao principal" data-a="salvar">${ico("ok", 15)}Salvar</button></div>
      </div>
    </div>`;
  document.body.appendChild(fundo);
  requestAnimationFrame(() => fundo.classList.add("visivel"));
  const fechar = () => {
    fundo.classList.remove("visivel");
    setTimeout(() => fundo.remove(), 200);
  };
  const v = (id: string) => (fundo.querySelector(`#${id}`) as HTMLInputElement).value;
  fundo.querySelector("#p-bio")!.addEventListener("input", () => {
    const n = v("p-bio").length;
    const c = fundo.querySelector("#p-cont")!;
    c.textContent = `${n}/150`;
    c.classList.toggle("estourou", n > 150);
  });
  fundo.querySelector(".escolher-avatar")!.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>("[data-foto]");
    if (!b) return;
    novo.avatar = b.dataset.foto!;
    fundo.querySelectorAll("[data-foto]").forEach((x) => x.classList.toggle("ativa", x === b));
  });
  fundo.addEventListener("click", async (e) => {
    if (e.target === fundo) return fechar();
    const a = (e.target as HTMLElement).closest<HTMLElement>("[data-a]")?.dataset.a;
    if (a === "fechar") fechar();
    if (a === "salvar") {
      const r = await window.estudio.perfil.salvar({ ...novo, nome: v("p-nome"), usuario: v("p-usuario"), bio: v("p-bio"), link: v("p-link"), seguidores: Number(v("p-seg")), seguindo: Number(v("p-sgn")) });
      if (!r.ok) return avisar(r.erros.join(" · "));
      avisar("Perfil salvo");
      fechar();
      aoSalvar();
    }
  });
}
