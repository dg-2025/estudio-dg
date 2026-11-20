// Palco ao vivo (E-04/S13, RF-30 e RF-31): o efeito tocando pelo player do Remotion (página do motor num iframe)
// e, do lado, os ajustes montados a partir dos props de exemplo que o próprio palco manda ao começar.
// Cada mudança vai pro palco por postMessage e o efeito muda na hora.
import { avisar, claude, esc, ico } from "./util";

type Valor = string | number | boolean | null | Valor[] | { [k: string]: Valor };
type Obj = { [k: string]: Valor };
type EfeitoPalco = { nome: string; desc: string };

const ORIGEM = "http://127.0.0.1:4317";
const COR = /^#[0-9a-f]{3,8}$/i;
const NOMES: Record<string, string> = { tam: "tamanho", amt: "intensidade", dir: "direita", esq: "esquerda", y: "altura (y)", x: "lado (x)" };
const rotulo = (k: string) => NOMES[k] ?? k.replace(/[-_]/g, " ");

let fechar: (() => void) | null = null;

// faixa da barra a partir do valor de exemplo: frações (0–1) ficam em 0–1; o resto vai até 3x o exemplo
function faixa(chave: string, v: number) {
  if (v >= 0 && v <= 1 && !Number.isInteger(v)) return { min: 0, max: 1, passo: 0.01 };
  if (["x", "y"].includes(chave) && v >= 0 && v <= 1) return { min: 0, max: 1, passo: 0.01 };
  const max = Math.max(10, Math.ceil(Math.abs(v) * 3));
  return { min: v < 0 ? -max : 0, max, passo: Number.isInteger(v) ? 1 : 0.01 };
}

function campo(chave: string, v: Valor, caminho: string, nivel: number): string {
  const id = esc(caminho);
  const nome = `<span class="aj-nome">${esc(rotulo(chave))}</span>`;
  if (typeof v === "boolean") return `<label class="aj aj-liga"><input type="checkbox" data-c="${id}" data-t="b" ${v ? "checked" : ""} />${nome}</label>`;
  if (typeof v === "number") {
    const f = faixa(chave, v);
    return `<label class="aj">${nome}<span class="aj-linha"><input type="range" min="${f.min}" max="${f.max}" step="${f.passo}" value="${v}" data-c="${id}" data-t="n" /><output>${v}</output></span></label>`;
  }
  if (typeof v === "string") {
    if (COR.test(v)) return `<label class="aj aj-cor">${nome}<input type="color" value="${esc(v.length === 4 ? `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}` : v.slice(0, 7))}" data-c="${id}" data-t="s" /></label>`;
    return `<label class="aj">${nome}<input type="text" value="${esc(v)}" data-c="${id}" data-t="s" spellcheck="false" /></label>`;
  }
  if (Array.isArray(v)) {
    const itens = v.map((x, i) => campo(typeof x === "object" && x !== null ? `${i + 1}` : `${rotulo(chave)} ${i + 1}`, x, `${caminho}.${i}`, nivel + 1)).join("");
    return `<fieldset class="aj-grupo n${Math.min(nivel, 2)}"><legend>${esc(rotulo(chave))}</legend>${itens}</fieldset>`;
  }
  if (v && typeof v === "object") {
    const itens = Object.entries(v).map(([k, x]) => campo(k, x, `${caminho}.${k}`, nivel + 1)).join("");
    return `<fieldset class="aj-grupo n${Math.min(nivel, 2)}"><legend>${esc(rotulo(chave))}</legend>${itens}</fieldset>`;
  }
  return "";
}

function definir(raiz: Obj, caminho: string, valor: Valor) {
  const partes = caminho.split(".").slice(1); // o primeiro é a raiz ("p")
  let o: Valor = raiz;
  for (const p of partes.slice(0, -1)) o = (o as Obj)[p];
  (o as Obj)[partes[partes.length - 1]] = valor;
}

export function abrirPalco(efeitos: EfeitoPalco[], inicial: string, aoFalhar: (nome: string) => void) {
  fechar?.();
  let idx = Math.max(0, efeitos.findIndex((e) => e.nome === inicial));
  let exemplo: Obj = {};
  let ajustes: Obj = {};
  let recorte = false;

  const fundo = document.createElement("div");
  fundo.className = "visual palco-vivo";
  document.body.appendChild(fundo);
  fundo.innerHTML = `
    <div class="visual-palco"><div class="palco-moldura"><iframe class="palco-frame" title="Palco do efeito" allow="autoplay"></iframe><div class="palco-espera">${ico("video", 28)}<span>Ligando o palco…</span></div></div></div>
    <aside class="visual-lado palco-lado"></aside>`;
  const frame = fundo.querySelector<HTMLIFrameElement>(".palco-frame")!;
  const lado = fundo.querySelector<HTMLElement>(".palco-lado")!;
  const espera = fundo.querySelector<HTMLElement>(".palco-espera")!;

  const atual = () => efeitos[idx];
  const mandar = (msg: unknown) => frame.contentWindow?.postMessage(msg, ORIGEM);

  const desenharLado = () => {
    const e = atual();
    const vazio = !Object.keys(ajustes).length;
    lado.innerHTML = `
      <button class="botao-ico visual-fechar" data-a="fechar" title="Fechar (Esc)">${ico("fechar")}</button>
      <span class="pilula">Efeito ao vivo${recorte ? " · com recorte" : ""}</span>
      <h2>${esc(e.nome)}</h2>
      <p class="visual-sub">${esc(e.desc)}</p>
      <div class="aj-painel">${vazio ? `<p class="aj-vazio">Este efeito não tem ajustes no exemplo.</p>` : Object.entries(ajustes).map(([k, v]) => campo(k, v, `p.${k}`, 0)).join("")}</div>
      <div class="visual-acoes">
        <button class="botao principal" data-a="usar">${ico("mais", 16)}Usar com estes ajustes</button>
        ${vazio ? "" : `<button class="botao" data-a="restaurar">${ico("voltar", 16)}Restaurar o exemplo</button>`}
      </div>
      ${efeitos.length > 1 ? `<div class="visual-nav"><button class="botao" data-a="ant" ${idx <= 0 ? "disabled" : ""}>${ico("esq", 16)}Anterior</button><button class="botao" data-a="prox" ${idx >= efeitos.length - 1 ? "disabled" : ""}>Próximo${ico("dir", 16)}</button></div>` : ""}
      <p class="visual-dica"><kbd>←</kbd> <kbd>→</kbd> trocam de efeito · <kbd>Esc</kbd> fecha</p>`;
  };

  const trocar = (d: number) => {
    const i = idx + d;
    if (i < 0 || i >= efeitos.length) return;
    idx = i;
    ajustes = {};
    mandar({ tipo: "efeito", nome: atual().nome });
    desenharLado();
  };

  // o palco avisa quando um efeito começa, com os props de exemplo
  const ouvir = (ev: MessageEvent) => {
    if (ev.origin !== ORIGEM || ev.source !== frame.contentWindow) return;
    const m = ev.data as { tipo?: string; efeito?: string; props?: Obj; recorte?: boolean };
    if (m?.tipo !== "pronto" || m.efeito !== atual().nome) return;
    exemplo = structuredClone(m.props ?? {});
    ajustes = structuredClone(exemplo);
    recorte = Boolean(m.recorte);
    espera.hidden = true;
    desenharLado();
  };
  window.addEventListener("message", ouvir);

  let pendente = 0;
  const aoMudar = (ev: Event) => {
    const el = ev.target as HTMLInputElement;
    if (!el.dataset.c) return;
    const valor: Valor = el.dataset.t === "b" ? el.checked : el.dataset.t === "n" ? Number(el.value) : el.value;
    definir(ajustes, el.dataset.c, valor);
    const saida = el.parentElement?.querySelector("output");
    if (saida) saida.textContent = String(valor);
    cancelAnimationFrame(pendente);
    pendente = requestAnimationFrame(() => mandar({ tipo: "ajustes", props: ajustes }));
  };
  lado.addEventListener("input", aoMudar);
  lado.addEventListener("change", aoMudar);

  lado.addEventListener("click", (ev) => {
    const b = (ev.target as HTMLElement).closest<HTMLButtonElement>("button[data-a]");
    if (!b) return;
    const acoes: Record<string, () => void> = {
      fechar: () => fechar?.(),
      ant: () => trocar(-1),
      prox: () => trocar(1),
      restaurar: () => {
        ajustes = structuredClone(exemplo);
        mandar({ tipo: "ajustes", props: ajustes });
        desenharLado();
      },
      usar: () => {
        const mudou = JSON.stringify(ajustes) !== JSON.stringify(exemplo);
        claude.abrir();
        claude.escrever(mudou ? `/efeitos ${atual().nome} com estes ajustes: ${JSON.stringify(ajustes)} ` : `/efeitos ${atual().nome} `);
        avisar("Pedido começado na conversa, completa com o vídeo");
      },
    };
    acoes[b.dataset.a!]?.();
  });
  fundo.addEventListener("click", (ev) => {
    if (ev.target === fundo || (ev.target as HTMLElement).classList.contains("visual-palco")) fechar?.();
  });
  const tecla = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).matches?.("input[type=text]")) return; // digitando no ajuste
    if (e.key === "Escape") fechar?.();
    else if (e.key === "ArrowRight") trocar(1);
    else if (e.key === "ArrowLeft") trocar(-1);
  };
  document.addEventListener("keydown", tecla);

  fechar = () => {
    window.removeEventListener("message", ouvir);
    document.removeEventListener("keydown", tecla);
    fundo.classList.remove("visivel");
    setTimeout(() => fundo.remove(), 200);
    fechar = null;
  };

  desenharLado();
  requestAnimationFrame(() => fundo.classList.add("visivel"));

  window.estudio.palco.ligar().then((s) => {
    if (!fundo.isConnected) return;
    if (!s.ok) {
      fechar?.();
      avisar(`Palco ao vivo indisponível: ${s.motivo} Mostrando o loop.`);
      return aoFalhar(atual().nome);
    }
    frame.src = `${s.url}/?efeito=${encodeURIComponent(atual().nome)}`;
  });
}
