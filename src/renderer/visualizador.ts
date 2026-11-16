// Visualizador em tela cheia: capa grande, carrossel lâmina por lâmina, reel tocando (RF-22).
import { esc, ico, mandarProClaude, tiposNome, urlArquivo } from "./util";

export type Midia = {
  tipo: "capa" | "carrossel" | "reel" | "folha" | "foto";
  titulo: string;
  sub?: string;
  rel: string; // arquivo principal
  pastaRel?: string; // carrossel: pasta das lâminas
  laminas?: string[];
  url?: string; // mídia de fora (Pixabay): usa este endereço e não mostra as ações de arquivo local
  video?: boolean;
};
export type Acao = { nome: string; icone: string; principal?: boolean; fazer: (m: Midia) => void };

let fechar: (() => void) | null = null;

export function abrirVisualizador(m: Midia, acoesExtras: Acao[] = [], lista?: Midia[]) {
  fechar?.();
  const fundo = document.createElement("div");
  fundo.className = "visual";
  document.body.appendChild(fundo);
  let atual = m;
  let lam = 0;
  let direcao = 0; // -1 voltou, 1 avançou: a mídia entra deslizando do lado certo

  const acoes: Acao[] = m.url
    ? acoesExtras
    : [
        { nome: "Mandar pro Claude", icone: "claude", principal: !acoesExtras.some((a) => a.principal), fazer: (x) => mandarProClaude(x.pastaRel ?? x.rel) },
        ...acoesExtras,
        { nome: "Mostrar na pasta", icone: "pasta", fazer: (x) => window.estudio.arquivo.mostrar(x.laminas ? x.laminas[lam] : x.rel) },
      ];

  const palco = () => {
    const src = atual.url ?? urlArquivo(atual.rel);
    if (atual.tipo === "reel" || atual.video) return `<video class="visual-midia" src="${src}" controls autoplay playsinline loop></video>`;
    if (atual.laminas?.length) {
      const n = atual.laminas.length;
      return `
        <div class="visual-carrossel">
          <button class="visual-seta esq" data-a="ant" ${lam === 0 ? "disabled" : ""}>${ico("esq", 22)}</button>
          <img class="visual-midia entra${direcao < 0 ? " da-esq" : direcao > 0 ? " da-dir" : ""}" src="${urlArquivo(atual.laminas[lam])}" alt="" />
          <button class="visual-seta dir" data-a="prox" ${lam === n - 1 ? "disabled" : ""}>${ico("dir", 22)}</button>
        </div>
        <div class="visual-pontos">${atual.laminas.map((_, i) => `<button class="${i === lam ? "ativo" : ""}" data-l="${i}"></button>`).join("")}</div>`;
    }
    return `<img class="visual-midia ${atual.tipo === "folha" ? "folha" : ""}" src="${src}" alt="" />`;
  };

  const desenhar = () => {
    const n = atual.laminas?.length ?? 0;
    const idx = lista ? lista.indexOf(atual) : -1;
    fundo.innerHTML = `
      <div class="visual-palco">${palco()}</div>
      <aside class="visual-lado">
        <button class="botao-ico visual-fechar" data-a="fechar" title="Fechar (Esc)">${ico("fechar")}</button>
        <span class="pilula">${tiposNome[atual.tipo] ?? "Foto"}${n ? ` · ${lam + 1} de ${n}` : ""}</span>
        <h2>${esc(atual.titulo)}</h2>
        ${atual.sub ? `<p class="visual-sub">${esc(atual.sub)}</p>` : ""}
        <div class="visual-acoes">${acoes.map((a, i) => `<button class="botao ${a.principal ? "principal" : ""}" data-acao="${i}">${ico(a.icone, 16)}${a.nome}</button>`).join("")}</div>
        ${lista && lista.length > 1 ? `<div class="visual-nav"><button class="botao" data-a="itemAnt" ${idx <= 0 ? "disabled" : ""}>${ico("esq", 16)}Anterior</button><button class="botao" data-a="itemProx" ${idx >= lista.length - 1 ? "disabled" : ""}>Próximo${ico("dir", 16)}</button></div>` : ""}
        <p class="visual-dica"><kbd>←</kbd> <kbd>→</kbd> navegam · <kbd>Esc</kbd> fecha</p>
      </aside>`;
  };

  const ir = (d: number) => {
    const n = atual.laminas?.length ?? 0;
    if (n && lam + d >= 0 && lam + d < n) {
      direcao = d;
      lam += d;
      desenhar();
    } else if (lista) trocarItem(d);
  };
  const trocarItem = (d: number) => {
    if (!lista) return;
    const i = lista.indexOf(atual) + d;
    if (i < 0 || i >= lista.length) return;
    atual = lista[i];
    direcao = d;
    lam = d < 0 && atual.laminas ? atual.laminas.length - 1 : 0;
    desenhar();
  };

  fundo.addEventListener("click", (e) => {
    const alvo = e.target as HTMLElement;
    if (alvo === fundo || alvo.classList.contains("visual-palco")) return fechar?.();
    const b = alvo.closest("button") as HTMLButtonElement | null;
    if (!b) return;
    if (b.dataset.acao) return acoes[Number(b.dataset.acao)].fazer(atual);
    if (b.dataset.l) {
      direcao = Math.sign(Number(b.dataset.l) - lam);
      lam = Number(b.dataset.l);
      return desenhar();
    }
    ({ fechar: () => fechar?.(), ant: () => ir(-1), prox: () => ir(1), itemAnt: () => trocarItem(-1), itemProx: () => trocarItem(1) })[b.dataset.a as "fechar"]?.();
  });
  const tecla = (e: KeyboardEvent) => {
    if (e.key === "Escape") fechar?.();
    else if (e.key === "ArrowRight") ir(1);
    else if (e.key === "ArrowLeft") ir(-1);
  };
  window.addEventListener("keydown", tecla);
  fechar = () => {
    window.removeEventListener("keydown", tecla);
    fundo.classList.remove("visivel");
    fechar = null;
    setTimeout(() => fundo.remove(), 220);
  };
  desenhar();
  requestAnimationFrame(() => fundo.classList.add("visivel"));
}
