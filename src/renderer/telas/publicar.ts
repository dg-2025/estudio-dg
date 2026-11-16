// Tela Publicação (RF-80 a RF-85): conta conectada, publicação automática, fila e histórico.
import type { Post } from "../../preload/preload";
import { abrirEditor, miniPost, STATUS_NOME } from "./agenda";
import { avisar, esc, ico, urlArquivo, urlMini } from "../util";

const PASSOS = [
  "Deixe o Instagram como <b>conta profissional</b> (Criador ou Empresa) e ligue a uma <b>Página do Facebook</b>.",
  "No <b>Business Manager</b>, crie um app em <code>developers.facebook.com</code> (tipo Empresa) e adicione o produto <b>Instagram</b> (login com o Facebook).",
  "Crie um <b>usuário do sistema</b> no Business Manager, dê acesso à Página e à conta do Instagram e gere um token com <code>instagram_basic</code>, <code>instagram_content_publish</code>, <code>pages_show_list</code>, <code>pages_read_engagement</code> e <code>pages_manage_posts</code>.",
  "Pegue o <b>ID da conta do Instagram</b> e o <b>ID da Página</b> (o Claude te ajuda no terminal).",
  "Coloque no <code>.env</code> do Social-Midia: <code>META_IG_USER_ID</code>, <code>META_ACCESS_TOKEN</code> e <code>META_PAGE_ID</code>. O token nunca aparece no app.",
];

function linha(p: Post, acao?: string) {
  const m = miniPost(p);
  const midia = m ? `<img src="${urlMini(m, 160)}" alt="" />` : `<video src="${urlArquivo(p.arquivos[0])}#t=1" muted preload="metadata"></video>`;
  const quando = new Date(p.quando).toLocaleString("pt-BR", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  return `<div class="fila-item" data-id="${p.id}">
    ${midia}
    <div class="fila-txt"><b>${quando}</b><span>${esc(p.legenda.split("\n")[0] || "sem legenda")}</span>${p.erro ? `<span class="erro-post">${esc(p.erro)}</span>` : ""}${p.link ? `<a href="${esc(p.link)}" target="_blank">ver no Instagram</a>` : ""}</div>
    <span class="pilula ${p.status}">${STATUS_NOME[p.status]}</span>
    ${acao ? `<button class="botao" data-pub="${p.id}">${ico("publicar", 15)}${acao}</button>` : ""}
  </div>`;
}

export async function telaPublicar(el: HTMLElement) {
  el.innerHTML = `<div class="tela larga"><header class="cabecalho"><div><h1 class="titulo">Publicação</h1><p class="sub curta">Conferindo a conexão com a Meta…</p></div></header></div>`;
  const [conta, auto, agenda] = await Promise.all([window.estudio.meta.conta(), window.estudio.meta.automatica(), window.estudio.agenda.ler()]);
  const fila = agenda.posts.filter((p) => p.status === "agendado" || p.status === "publicando");
  const erros = agenda.posts.filter((p) => p.status === "erro");
  const feitos = agenda.posts.filter((p) => p.status === "publicado").reverse().slice(0, 12);

  const cartao = conta.ok
    ? `<div class="conta">${conta.foto ? `<img src="${esc(conta.foto)}" alt="" />` : `<div class="conta-foto">${ico("publicar", 22)}</div>`}<div><b>@${esc(conta.usuario)}</b><span>${conta.seguidores != null ? `${conta.seguidores} seguidores · ` : ""}conectado pela API oficial</span></div><span class="pilula publicado">Conectado</span></div>`
    : `<div class="conta desconectada"><div class="conta-foto">${ico("publicar", 22)}</div><div><b>Instagram não conectado</b><span>${esc(conta.erro)}${conta.faltando.length ? ` · falta no .env: ${conta.faltando.map((f) => `<code>${f}</code>`).join(" ")}` : ""}</span></div></div>
       <ol class="passos">${PASSOS.map((p) => `<li>${p}</li>`).join("")}</ol>`;

  el.innerHTML = `
    <div class="tela larga">
      <header class="cabecalho"><div><h1 class="titulo">Publicação</h1><p class="sub curta">Posta no Instagram na hora agendada, pela API oficial da Meta. Só funciona com o app aberto.</p></div></header>
      ${cartao}
      <label class="interruptor ${conta.ok ? "" : "travado"}">
        <input type="checkbox" id="auto" ${auto ? "checked" : ""} ${conta.ok ? "" : "disabled"} />
        <span class="trilho"><span></span></span>
        <div><b>Publicação automática</b><span>${conta.ok ? "Quando ligada, cada post agendado vai pro ar sozinho na hora marcada." : "Liga depois de conectar a conta."} Post atrasado mais de 6 h (app fechado) não sai sozinho.</span></div>
      </label>
      <section class="projeto"><h2 class="projeto-nome" style="text-transform:none">Na fila<span>${fila.length}</span></h2>${fila.length ? fila.map((p) => linha(p, conta.ok ? "Publicar agora" : undefined)).join("") : `<p class="bib-desc">Nada agendado. Agende pela Agenda ou peça pro Claude.</p>`}</section>
      ${erros.length ? `<section class="projeto"><h2 class="projeto-nome" style="text-transform:none">Com erro<span>${erros.length}</span></h2>${erros.map((p) => linha(p, conta.ok ? "Tentar de novo" : undefined)).join("")}</section>` : ""}
      ${feitos.length ? `<section class="projeto"><h2 class="projeto-nome" style="text-transform:none">Publicados<span>${feitos.length}</span></h2>${feitos.map((p) => linha(p)).join("")}</section>` : ""}
    </div>`;

  el.querySelector<HTMLInputElement>("#auto")?.addEventListener("change", async (e) => {
    const v = (e.target as HTMLInputElement).checked;
    await window.estudio.meta.definirAutomatica(v);
    avisar(v ? "Publicação automática ligada" : "Publicação automática desligada");
  });
  el.querySelectorAll<HTMLElement>("[data-pub]").forEach((b) =>
    b.addEventListener("click", async (e) => {
      e.stopPropagation();
      if (!confirm("Publicar agora no Instagram?")) return;
      avisar("Publicando…");
      const r = await window.estudio.meta.publicar(b.dataset.pub!);
      avisar(r.ok ? "Publicado no Instagram" : `Falhou: ${r.erro}`);
      telaPublicar(el);
    }),
  );
  el.querySelectorAll<HTMLElement>(".fila-item").forEach((d) =>
    d.addEventListener("click", () => abrirEditor(agenda.posts.find((p) => p.id === d.dataset.id)!, () => telaPublicar(el))),
  );
}
