// Tela Agenda (RF-60 a RF-65): calendário do mês com as miniaturas e o editor de post.
import type { Item, Post, Projeto } from "../../preload/preload";
import { avisar, claude, esc, ico, urlArquivo, urlMini } from "../util";

const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const DIAS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
export const STATUS_NOME: Record<string, string> = { rascunho: "Rascunho", agendado: "Agendado", publicando: "Publicando", publicado: "Publicado", erro: "Erro" };

let mes = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
const z = (n: number) => String(n).padStart(2, "0");
const diaChave = (d: Date) => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
const hora = (q: string) => q.slice(11, 16);
export const miniPost = (p: Post) => (p.formato === "reel" ? p.capa ?? "" : p.arquivos[0]);

function thumb(p: Post) {
  const m = miniPost(p);
  return m ? `<img src="${urlMini(m, 160)}" alt="" />` : `<video src="${urlArquivo(p.arquivos[0])}#t=1" muted preload="metadata"></video>`;
}

export async function telaAgenda(el: HTMLElement) {
  const { posts } = await window.estudio.agenda.ler();
  const inicio = new Date(mes);
  inicio.setDate(1 - inicio.getDay());
  const hoje = diaChave(new Date());
  const porDia = new Map<string, Post[]>();
  for (const p of posts) porDia.set(p.quando.slice(0, 10), [...(porDia.get(p.quando.slice(0, 10)) ?? []), p]);

  const celulas = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(inicio);
    d.setDate(inicio.getDate() + i);
    const k = diaChave(d);
    const doDia = porDia.get(k) ?? [];
    return `<div class="dia ${d.getMonth() !== mes.getMonth() ? "fora" : ""} ${k === hoje ? "hoje" : ""}" data-dia="${k}">
      <div class="dia-num">${d.getDate()}</div>
      <div class="dia-posts">${doDia
        .slice(0, 3)
        .map((p) => `<button class="dia-post ${p.status}" data-id="${p.id}" title="${STATUS_NOME[p.status]} · ${hora(p.quando)}">${thumb(p)}<span>${hora(p.quando)}</span></button>`)
        .join("")}${doDia.length > 3 ? `<span class="dia-mais">+${doDia.length - 3}</span>` : ""}</div>
    </div>`;
  }).join("");

  const proximos = posts.filter((p) => p.status === "agendado" && new Date(p.quando) >= new Date()).slice(0, 4);
  el.innerHTML = `
    <div class="tela larga">
      <header class="cabecalho">
        <div><h1 class="titulo">Agenda</h1><p class="sub curta">${posts.filter((p) => p.status === "agendado").length} agendados · ${posts.filter((p) => p.status === "publicado").length} publicados. O Claude também agenda: ele escreve em <code>agenda/agenda.json</code>.</p></div>
        <button class="botao principal" id="novo">${ico("mais", 16)}Novo post</button>
      </header>
      <div class="mes-topo">
        <h2 class="mes-nome">${MESES[mes.getMonth()]} <span>${mes.getFullYear()}</span></h2>
        <div class="mes-nav"><button class="botao-ico" data-m="-1">${ico("esq")}</button><button class="botao" data-m="0">Hoje</button><button class="botao-ico" data-m="1">${ico("dir")}</button></div>
      </div>
      <div class="calendario">${DIAS.map((d) => `<div class="dia-semana">${d}</div>`).join("")}${celulas}</div>
      ${
        proximos.length
          ? `<h2 class="projeto-nome" style="margin-top:32px">Próximos</h2><div class="proximos">${proximos
              .map((p) => `<button class="proximo" data-id="${p.id}">${thumb(p)}<div><b>${new Date(p.quando).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" })} · ${hora(p.quando)}</b><span>${esc(p.legenda.split("\n")[0] || "sem legenda")}</span></div></button>`)
              .join("")}</div>`
          : ""
      }
    </div>`;

  el.querySelectorAll<HTMLElement>("[data-m]").forEach((b) =>
    b.addEventListener("click", () => {
      const d = Number(b.dataset.m);
      mes = d === 0 ? new Date(new Date().getFullYear(), new Date().getMonth(), 1) : new Date(mes.getFullYear(), mes.getMonth() + d, 1);
      telaAgenda(el);
    }),
  );
  el.querySelector("#novo")!.addEventListener("click", () => abrirEditor({}, () => telaAgenda(el)));
  el.querySelectorAll<HTMLElement>("[data-id]").forEach((b) =>
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      abrirEditor(posts.find((p) => p.id === b.dataset.id)!, () => telaAgenda(el));
    }),
  );
  el.querySelectorAll<HTMLElement>(".dia").forEach((d) => d.addEventListener("dblclick", () => abrirEditor({ quando: `${d.dataset.dia}T19:00` }, () => telaAgenda(el))));
}

// ---------- editor de post (novo ou existente); também aberto pela galeria ("Agendar")
const formatoDe = (it: Item) => (it.tipo === "carrossel" ? "carrossel" : it.tipo === "reel" ? "reel" : "post");
const arquivosDe = (it: Item) => (it.tipo === "carrossel" ? it.laminas ?? [it.rel] : [it.rel]);

export async function abrirEditor(base: Partial<Post> & { item?: Item }, aoSalvar: () => void = () => {}) {
  const projetos: Projeto[] = await window.estudio.galeria.listar();
  const itens = projetos.flatMap((p) => p.itens).filter((i) => i.tipo !== "folha");
  const amanha = new Date(Date.now() + 86400000);
  const p: Partial<Post> = {
    status: "agendado",
    legenda: "",
    quando: `${diaChave(amanha)}T19:00`,
    ...base,
  };
  if (base.item) {
    p.formato = formatoDe(base.item);
    p.arquivos = arquivosDe(base.item);
  }
  const fundo = document.createElement("div");
  fundo.className = "modal-fundo";
  document.body.appendChild(fundo);
  const fechar = () => fundo.remove();

  const desenhar = () => {
    const tags = p.legenda?.match(/#[\p{L}\d_]+/gu)?.length ?? 0;
    const sel = p.arquivos?.length ? (p.formato === "reel" ? `<video src="${urlArquivo(p.arquivos[0])}#t=1" muted></video>` : `<img src="${urlMini(p.arquivos[0], 420)}" alt="" />`) : `<div class="sem-exemplo">${ico("galeria", 26)}</div>`;
    fundo.innerHTML = `
      <div class="modal">
        <header class="modal-topo"><h2>${p.id ? "Editar post" : "Novo post"}</h2><button class="botao-ico" data-a="fechar">${ico("fechar")}</button></header>
        <div class="modal-corpo editor">
          <div class="editor-midia">
            <div class="editor-previa">${sel}${p.formato === "carrossel" ? `<span class="selo">${ico("pilha", 14)}${p.arquivos?.length}</span>` : ""}</div>
            <label class="rotulo">Conteúdo da galeria</label>
            <div class="escolher">${itens
              .slice(0, 60)
              .map((it) => `<button class="escolha ${p.arquivos?.[0] === arquivosDe(it)[0] ? "ativa" : ""}" data-item="${esc(it.id)}" title="${esc(it.titulo)}">${it.tipo === "reel" ? `<video src="${urlArquivo(it.rel)}#t=1" muted preload="metadata"></video>` : `<img src="${urlMini(it.rel, 160)}" loading="lazy" alt="" />`}</button>`)
              .join("")}</div>
          </div>
          <div class="editor-campos">
            <div class="linha">
              <div><label class="rotulo">Dia</label><input type="date" id="f-dia" value="${p.quando?.slice(0, 10)}" /></div>
              <div><label class="rotulo">Hora</label><input type="time" id="f-hora" value="${p.quando?.slice(11, 16)}" /></div>
            </div>
            <label class="rotulo">Status</label>
            <div class="alternar largo">${["rascunho", "agendado"].map((s) => `<button type="button" data-s="${s}" class="${p.status === s ? "ativo" : ""}">${STATUS_NOME[s]}</button>`).join("")}${p.status && !["rascunho", "agendado"].includes(p.status) ? `<span class="pilula ${p.status}">${STATUS_NOME[p.status]}</span>` : ""}</div>
            <label class="rotulo">Legenda <span class="contador ${(p.legenda?.length ?? 0) > 2200 ? "estourou" : ""}">${p.legenda?.length ?? 0}/2200 · ${tags}/30 hashtags</span></label>
            <textarea id="f-legenda" rows="10" placeholder="Escreve a legenda ou pede pro Claude">${esc(p.legenda ?? "")}</textarea>
            ${p.erro ? `<p class="erro-post">${ico("fechar", 14)} ${esc(p.erro)}</p>` : ""}
            ${p.link ? `<p class="bib-desc">Publicado: <a href="${esc(p.link)}" target="_blank">${esc(p.link)}</a></p>` : ""}
            <div class="editor-acoes">
              <button class="botao" data-a="legenda">${ico("claude", 15)}Pedir legenda pro Claude</button>
              ${p.id ? `<button class="botao perigo" data-a="remover">${ico("lixo", 15)}Tirar da agenda</button>` : ""}
              ${p.id && p.status !== "publicado" ? `<button class="botao" data-a="publicar">${ico("publicar", 15)}Publicar agora</button>` : ""}
              <span style="flex:1"></span>
              <button class="botao principal" data-a="salvar">${ico("ok", 15)}Salvar</button>
            </div>
          </div>
        </div>
      </div>`;
    const leg = fundo.querySelector<HTMLTextAreaElement>("#f-legenda")!;
    leg.addEventListener("input", () => {
      p.legenda = leg.value;
      const c = fundo.querySelector(".contador")!;
      c.textContent = `${leg.value.length}/2200 · ${leg.value.match(/#[\p{L}\d_]+/gu)?.length ?? 0}/30 hashtags`;
      c.classList.toggle("estourou", leg.value.length > 2200);
    });
    const ler = () => {
      p.quando = `${fundo.querySelector<HTMLInputElement>("#f-dia")!.value}T${fundo.querySelector<HTMLInputElement>("#f-hora")!.value}`;
      p.legenda = leg.value;
    };
    fundo.querySelectorAll<HTMLElement>("[data-item]").forEach((b) =>
      b.addEventListener("click", () => {
        ler();
        const it = itens.find((i) => i.id === b.dataset.item)!;
        p.formato = formatoDe(it);
        p.arquivos = arquivosDe(it);
        desenhar();
      }),
    );
    fundo.querySelectorAll<HTMLElement>("[data-s]").forEach((b) =>
      b.addEventListener("click", () => {
        ler();
        p.status = b.dataset.s as Post["status"];
        desenhar();
      }),
    );
    fundo.querySelectorAll<HTMLElement>("[data-a]").forEach((b) =>
      b.addEventListener("click", async () => {
        const a = b.dataset.a;
        if (a === "fechar") return fechar();
        ler();
        if (a === "salvar") {
          const r = await window.estudio.agenda.salvar(p as Post);
          if (!r.ok) return avisar(r.erros.join(" · "));
          avisar(p.status === "agendado" ? "Agendado" : "Rascunho salvo");
          fechar();
          aoSalvar();
        } else if (a === "remover") {
          if (!confirm("Tirar este post da agenda? O conteúdo continua na galeria.")) return;
          await window.estudio.agenda.remover(p.id!);
          avisar("Tirado da agenda");
          fechar();
          aoSalvar();
        } else if (a === "publicar") {
          const salvo = await window.estudio.agenda.salvar(p as Post);
          if (!salvo.ok) return avisar(salvo.erros.join(" · "));
          if (!confirm("Publicar agora no Instagram?")) return;
          avisar("Publicando…");
          const r = await window.estudio.meta.publicar(p.id!);
          avisar(r.ok ? "Publicado no Instagram" : `Falhou: ${r.erro}`);
          fechar();
          aoSalvar();
        } else if (a === "legenda") {
          if (!p.arquivos?.length) return avisar("Escolha o conteúdo primeiro");
          const r = p.id ? p : await window.estudio.agenda.salvar({ ...(p as Post), status: "rascunho" }).then((x) => (x.ok ? x.post : null));
          if (!r) return avisar("Confira data e conteúdo antes");
          const primeiro = r.arquivos?.[0] ?? "";
          const abs = await window.estudio.arquivo.absoluto(r.formato === "carrossel" ? primeiro.replace(/\/[^/]+$/, "") : primeiro);
          claude.abrir();
          claude.escrever(`escreve a legenda do post "${abs}" (CTA comenta ZAP, sem emoji, no estilo orgânico) e grava no agenda/agenda.json no post ${r.id}`);
          avisar("Pedido na conversa: aperta Enter no terminal");
          fechar();
          aoSalvar();
        }
      }),
    );
  };
  fundo.addEventListener("click", (e) => e.target === fundo && fechar());
  desenhar();
}
