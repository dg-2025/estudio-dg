// Tela da conta (E-07, RF-150 a RF-156): tudo o que foi feito pra uma conta, nas pastas de verdade
// (série → temporada → episódio, ou um projeto por assunto), com o status de cada peça:
// fazendo (projeto sem nada no 3-final), pronto, agendado e postado (tirados da agenda).
import type { Conta, Nodo, Peca, ProjetoConta, StatusPeca } from "../../preload/preload";
import { abrirVisualizador, type Midia } from "../visualizador";
import { acoesGaleria } from "./galeria";
import { avisar, cascata, claude, esc, ico, ligarVideoNoHover, urlMini } from "../util";

type Filtro = "tudo" | "fazendo" | StatusPeca;
const filtros = new Map<string, Filtro>(); // por conta, sobrevive à troca de tela
const fechadas = new Set<string>(); // pastas recolhidas

export const STATUS_NOME: Record<StatusPeca, string> = { pronto: "Pronto", agendado: "Agendado", postado: "Postado" };
const projetosDe = (nodos: Nodo[]): ProjetoConta[] => nodos.flatMap((n) => (n.tipo === "projeto" ? [n] : projetosDe(n.filhos)));

const quandoCurto = (q?: string) => {
  if (!q) return "";
  const [d, h] = q.split("T");
  const [, m, dia] = d.split("-");
  return `${dia}/${m}${h ? ` ${h}` : ""}`;
};

const selo = (p: Peca) =>
  `<span class="ct-status s-${p.status}">${ico(p.status === "postado" ? "ok" : p.status === "agendado" ? "relogio" : "pilha", 12)}${p.status === "agendado" ? quandoCurto(p.quando) : STATUS_NOME[p.status]}</span>`;

function tilePeca(p: Peca, i: number) {
  const tipo = p.tipo === "carrossel" ? `<span class="selo">${ico("pilha", 14)}${p.laminas?.length ?? ""}</span>` : p.tipo === "reel" ? `<span class="selo">${ico("play", 12)}</span>` : "";
  return `<button class="ct-peca" data-peca="${esc(p.id)}" ${cascata(i)}>
    <span class="tile ${p.tipo}" ${p.tipo === "reel" ? `data-video="${esc(p.rel)}"` : ""}><img src="${urlMini(p.rel, 360)}" loading="lazy" alt="" />${tipo}${selo(p)}</span>
    <span class="ct-peca-nome">${esc(p.titulo)}</span>
  </button>`;
}

const visivel = (p: ProjetoConta, f: Filtro) => (f === "tudo" ? true : f === "fazendo" ? !p.pecas.length : p.pecas.some((x) => x.status === f));

function blocoProjeto(c: Conta, p: ProjetoConta, f: Filtro, k: { i: number }) {
  const pecas = f === "tudo" || f === "fazendo" ? p.pecas : p.pecas.filter((x) => x.status === f);
  const conta = (s: StatusPeca) => p.pecas.filter((x) => x.status === s).length;
  const resumo = p.pecas.length
    ? (["pronto", "agendado", "postado"] as StatusPeca[])
        .filter((s) => conta(s))
        .map((s) => `<span class="ct-mini s-${s}">${conta(s)} ${STATUS_NOME[s].toLowerCase()}${conta(s) > 1 ? "s" : ""}</span>`)
        .join("")
    : `<span class="ct-mini s-fazendo">fazendo</span>`;
  const mover = c.id === "_sem-conta" ? `<button class="botao" data-mover="${esc(p.rel)}">${ico("pasta", 15)}Mover pra uma conta</button>` : "";
  return `
    <article class="ct-proj">
      <header class="ct-proj-topo">
        <h3>${esc(p.nome)}</h3>${p.data ? `<span class="ct-data">${p.data}</span>` : ""}${resumo}
        <div class="ct-proj-acoes">
          ${mover}
          <button class="botao" data-pedir-proj="${esc(p.rel)}" title="Pedir pro Claude mexer neste projeto">${ico("claude", 15)}${p.pecas.length ? "Pedir ajuste" : "Continuar"}</button>
          <button class="botao-ico" data-pasta="${esc(p.rel)}" title="Mostrar na pasta">${ico("pasta", 16)}</button>
        </div>
      </header>
      ${
        pecas.length
          ? `<div class="ct-pecas">${pecas.map((x) => tilePeca(x, k.i++)).join("")}</div>`
          : `<div class="ct-fazendo">${ico("relogio", 16)}Em andamento: nada no <code>3-final</code> ainda. Quando o Claude terminar, aparece aqui.</div>`
      }
    </article>`;
}

function blocoNodos(c: Conta, nodos: Nodo[], f: Filtro, k: { i: number }, nivel = 0): string {
  return nodos
    .map((n) => {
      if (n.tipo === "projeto") return visivel(n, f) ? blocoProjeto(c, n, f, k) : "";
      const dentro = blocoNodos(c, n.filhos, f, k, nivel + 1);
      if (!dentro && f !== "tudo") return "";
      const total = projetosDe(n.filhos).length;
      const aberta = !fechadas.has(n.rel);
      return `
        <section class="ct-pasta n${Math.min(nivel, 3)} ${aberta ? "" : "fechada"}">
          <button class="ct-pasta-nome" data-alternar="${esc(n.rel)}">${ico(aberta ? "baixo" : "dir", 15)}${ico("pasta", 16)}<b>${esc(n.nome)}</b><span>${total} ${total === 1 ? "projeto" : "projetos"}</span></button>
          ${aberta ? `<div class="ct-pasta-corpo">${dentro || `<p class="ct-nada">Pasta vazia.</p>`}</div>` : ""}
        </section>`;
    })
    .join("");
}

export async function telaConta(el: HTMLElement, id: string) {
  const contas = await window.estudio.contas.listar();
  const c = contas.find((x) => x.id === id);
  if (!c) {
    el.innerHTML = `<div class="tela"><div class="vazio"><h2>Conta não encontrada</h2><p>A pasta <code>contas/${esc(id)}</code> sumiu.</p></div></div>`;
    return;
  }
  const f: Filtro = filtros.get(id) ?? "tudo";
  const n = c.contagem;
  const totalPecas = n.pronto + n.agendado + n.postado;
  const chips = (
    [
      ["tudo", "Tudo", totalPecas + n.fazendo],
      ["fazendo", "Fazendo", n.fazendo],
      ["pronto", "Pronto pra postar", n.pronto],
      ["agendado", "Agendado", n.agendado],
      ["postado", "Postado", n.postado],
    ] as [Filtro, string, number][]
  )
    .map(([v, nome, q]) => `<button class="chip ct-chip ${f === v ? "ativo" : ""} ${v !== "tudo" ? `s-${v}` : ""}" data-filtro="${v}">${nome}<span>${q}</span></button>`)
    .join("");
  const k = { i: 0 };
  const corpo = blocoNodos(c, c.filhos, f, k);
  const vazio = !projetosDe(c.filhos).length
    ? `<div class="vazio"><div class="card-ico" style="margin:0 auto;color:var(--cor)">${ico("pasta", 22)}</div><h2>Nada nesta conta ainda</h2><p>Clique em <b>Pedir conteúdo</b> e diga o que criar. O Claude guarda tudo aqui dentro, em <code>contas/${esc(c.id)}/</code>.</p></div>`
    : `<div class="vazio"><h2>Nada com esse filtro</h2></div>`;

  el.innerHTML = `
    <div class="tela larga ct-tela" style="--cor:${c.cor}">
      <header class="cabecalho">
        <div>
          <div class="ct-titulo"><span class="ct-ponto"></span><h1 class="titulo">${esc(c.nome)}</h1>${c.usuario ? `<span class="ct-usuario">@${esc(c.usuario)}</span>` : ""}</div>
          <p class="sub curta">${esc(c.descricao || "Tudo o que foi feito pra esta conta, nas pastas, com o que já foi postado e o que falta.")}</p>
        </div>
        <div class="ct-acoes">
          ${c.tipo === "cortes" ? `<button class="botao" data-tela="filmes">${ico("filme", 16)}Fazer cortes</button>` : ""}
          <button class="botao-ico" data-pasta="contas/${esc(c.id)}" title="Abrir a pasta da conta">${ico("pasta", 17)}</button>
          <button class="botao principal" id="ct-pedir">${ico("claude", 16)}Pedir conteúdo</button>
        </div>
      </header>
      <div class="chips">${chips}</div>
      ${corpo || vazio}
    </div>`;

  const pecas = projetosDe(c.filhos).flatMap((p) => p.pecas.map((x) => ({ x, p })));
  const midia = ({ x, p }: { x: Peca; p: ProjetoConta }): Midia => ({
    tipo: x.tipo,
    titulo: x.titulo,
    sub: `${c.nome} · ${p.nome}${x.status === "postado" ? " · postado" : x.status === "agendado" ? ` · agendado ${quandoCurto(x.quando)}` : ""}`,
    rel: x.rel,
    pastaRel: x.tipo === "carrossel" ? x.id : undefined,
    laminas: x.laminas,
  });
  const lista = pecas.map(midia);

  el.querySelector(".ct-tela")!.addEventListener("click", (ev) => {
    const alvo = ev.target as HTMLElement;
    const b = (s: string) => alvo.closest<HTMLElement>(s);
    const fl = b("[data-filtro]");
    if (fl) {
      filtros.set(id, fl.dataset.filtro as Filtro);
      return telaConta(el, id);
    }
    const al = b("[data-alternar]");
    if (al) {
      const r = al.dataset.alternar!;
      if (fechadas.has(r)) fechadas.delete(r);
      else fechadas.add(r);
      return telaConta(el, id);
    }
    const tl = b("[data-tela]");
    if (tl) return (window as unknown as { estudioIr: (t: string) => void }).estudioIr(tl.dataset.tela!);
    const pa = b("[data-pasta]");
    if (pa) return window.estudio.arquivo.mostrar(pa.dataset.pasta!);
    if (b("#ct-pedir")) {
      claude.abrir();
      claude.escrever(`Conta: ${c.id} (salvar em contas/${c.id}/). `);
      return avisar("Diga o que criar pra esta conta e aperte Enter");
    }
    const pp = b("[data-pedir-proj]");
    if (pp) {
      const p = projetosDe(c.filhos).find((x) => x.rel === pp.dataset.pedirProj);
      claude.abrir();
      claude.escrever(p?.pecas.length ? `Conta: ${c.id}. Ajuste no projeto ${pp.dataset.pedirProj}: ` : `Conta: ${c.id}. Continua o projeto ${pp.dataset.pedirProj} de onde parou.\r`);
      return avisar(p?.pecas.length ? "Diga o que mudar e aperte Enter" : "Pedido mandado pro Claude");
    }
    const mv = b("[data-mover]");
    if (mv) {
      const outras = contas.filter((x) => x.id !== "_sem-conta").map((x) => x.id);
      claude.abrir();
      claude.escrever(`Move o projeto ${mv.dataset.mover} pra conta (${outras.join(", ")}): `);
      return avisar("Diga a conta e aperte Enter");
    }
    const pc = b("[data-peca]");
    if (pc) {
      const i = pecas.findIndex((q) => q.x.id === pc.dataset.peca);
      if (i >= 0) abrirVisualizador(lista[i], acoesGaleria, lista);
    }
  });
  ligarVideoNoHover(el);
}

// ---------- conta nova (só cria a pasta e o conta.json)
const CORES = ["#D97757", "#34A853", "#4285F4", "#EA4335", "#FFD84D", "#9BE15D", "#B48EF0", "#5CC8D6"];

export function abrirNovaConta(aoCriar: (id: string) => void) {
  const fundo = document.createElement("div");
  fundo.className = "modal-fundo";
  let cor = CORES[0];
  fundo.innerHTML = `
    <form class="modal ct-nova">
      <header class="modal-topo"><h2>Nova conta</h2><button type="button" class="botao-ico" data-fechar>${ico("fechar")}</button></header>
      <div class="modal-corpo">
        <label class="ct-campo">Nome<input class="campo" name="nome" placeholder="Curiosidades de Filmes" maxlength="60" required /></label>
        <label class="ct-campo">@ do Instagram <small>opcional</small><input class="campo" name="usuario" placeholder="curiosidades.filmes" maxlength="30" spellcheck="false" /></label>
        <label class="ct-campo">Do que é a conta <small>o Claude lê isto pra acertar o tom</small><input class="campo" name="descricao" placeholder="Curiosidades rápidas sobre filmes e séries, sem mostrar o rosto" maxlength="200" /></label>
        <div class="ct-campo">Cor<div class="ct-cores">${CORES.map((c, i) => `<button type="button" class="ct-cor ${i ? "" : "ativo"}" data-cor="${c}" style="--c:${c}" title="${c}"></button>`).join("")}</div></div>
        <p class="ct-erros" hidden></p>
        <div class="editor-acoes"><button type="button" class="botao" data-fechar>Cancelar</button><button class="botao principal">${ico("mais", 16)}Criar conta</button></div>
      </div>
    </form>`;
  document.body.appendChild(fundo);
  requestAnimationFrame(() => fundo.classList.add("visivel"));
  const form = fundo.querySelector("form")!;
  const fechar = () => {
    fundo.classList.remove("visivel");
    setTimeout(() => fundo.remove(), 200);
  };
  fundo.addEventListener("click", (e) => {
    const t = e.target as HTMLElement;
    if (t === fundo || t.closest("[data-fechar]")) return fechar();
    const c = t.closest<HTMLElement>("[data-cor]");
    if (c) {
      cor = c.dataset.cor!;
      fundo.querySelectorAll(".ct-cor").forEach((x) => x.classList.toggle("ativo", x === c));
    }
  });
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const r = await window.estudio.contas.criar({ nome: String(d.get("nome")), usuario: String(d.get("usuario")), descricao: String(d.get("descricao")), cor });
    if (!r.ok) {
      const er = fundo.querySelector<HTMLElement>(".ct-erros")!;
      er.hidden = false;
      er.textContent = r.erros.join(" · ");
      return;
    }
    fechar();
    avisar("Conta criada");
    aoCriar(r.id);
  });
  setTimeout(() => form.querySelector<HTMLInputElement>("[name=nome]")!.focus(), 50);
}

// cartões das contas na tela de início
export function cartoesContas(contas: Conta[]) {
  return contas
    .map((c, i) => {
      const n = c.contagem;
      const partes = [n.fazendo && `${n.fazendo} fazendo`, n.pronto && `${n.pronto} pronto${n.pronto > 1 ? "s" : ""}`, n.agendado && `${n.agendado} agendado${n.agendado > 1 ? "s" : ""}`, n.postado && `${n.postado} postado${n.postado > 1 ? "s" : ""}`].filter(Boolean);
      return `<button class="card ct-card" data-ir="conta:${esc(c.id)}" style="--i:${i};--cor:${c.cor}"><div class="ct-titulo"><span class="ct-ponto"></span><h3>${esc(c.nome)}</h3></div>${c.usuario ? `<span class="ct-usuario">@${esc(c.usuario)}</span>` : ""}<p>${esc(c.descricao)}</p><div class="quando">${partes.join(" · ") || "vazia"}</div></button>`;
    })
    .join("");
}
