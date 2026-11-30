// Peças comuns da tela: atalhos, ícones, aviso, endereços dos arquivos e o "mandar pro Claude".
import type { ApiEstudio } from "../preload/preload";

declare global {
  interface Window {
    estudio: ApiEstudio;
  }
}

export const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// ícones de traço fino (mesmo desenho no app inteiro)
export const ICONES: Record<string, string> = {
  inicio: '<path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" />',
  galeria: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />',
  presets: '<path d="M12 3l8 4.5-8 4.5-8-4.5z" /><path d="M4 12l8 4.5 8-4.5" /><path d="M4 16.5L12 21l8-4.5" />',
  biblioteca: '<rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M21 16l-5-5-8 8" />',
  agenda: '<rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" />',
  publicar: '<path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4z" />',
  play: '<path d="M7 4.5v15l12-7.5z" />',
  pilha: '<rect x="7" y="7" width="13" height="13" rx="2" /><path d="M4 16V5a1 1 0 0 1 1-1h11" />',
  fechar: '<path d="M6 6l12 12M18 6L6 18" />',
  esq: '<path d="M15 6l-6 6 6 6" />',
  dir: '<path d="M9 6l6 6-6 6" />',
  baixo: '<path d="M6 9l6 6 6-6" />',
  pasta: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />',
  claude: '<path d="M4 17l6-5-6-5" /><path d="M12 19h8" />',
  busca: '<circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />',
  baixar: '<path d="M12 4v11M7 10l5 5 5-5" /><path d="M5 20h14" />',
  mais: '<path d="M12 5v14M5 12h14" />',
  relogio: '<circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />',
  lixo: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />',
  ok: '<path d="M5 12.5l4.5 4.5L19 7.5" />',
  voz: '<rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" />',
  voltar: '<path d="M9 14L4 9l5-5" /><path d="M4 9h10a6 6 0 0 1 0 12h-3" />',
  video: '<rect x="3" y="6" width="13" height="12" rx="2" /><path d="M16 10l5-3v10l-5-3" />',
  filme: '<rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" />',
  perfil: '<circle cx="12" cy="8.5" r="3.8" /><path d="M4.5 20c1.4-3.6 4.2-5.4 7.5-5.4s6.1 1.8 7.5 5.4" />',
};
export const ico = (n: string, tam = 18, extra = "") => `<svg class="ico ${extra}" viewBox="0 0 24 24" style="width:${tam}px;height:${tam}px">${ICONES[n] ?? ""}</svg>`;

// endereços servidos pelo protocolo estudio:// (só dentro da pasta do Social-Midia)
const cod = (rel: string) => rel.split("/").map(encodeURIComponent).join("/");
export const urlArquivo = (rel: string) => `estudio://arquivo/${cod(rel)}`;
export const urlMini = (rel: string, w = 420) => `estudio://mini/${cod(rel)}?w=${w}`;

let tAviso = 0;
export function avisar(t: string) {
  const a = $("aviso");
  a.textContent = t;
  a.classList.add("visivel");
  clearTimeout(tAviso);
  tAviso = window.setTimeout(() => a.classList.remove("visivel"), 2400);
}

// ligação com o painel do terminal (preenchida pelo app.ts)
export const claude = {
  escrever: (_t: string) => {},
  abrir: () => {},
  recolher: () => {},
};
// manda um arquivo (ou pasta) do Social-Midia pra conversa, sem apertar Enter
export async function mandarProClaude(rel: string, texto = "") {
  const abs = await window.estudio.arquivo.absoluto(rel);
  if (!abs) return;
  claude.abrir();
  claude.escrever(`${texto}"${abs}" `);
  avisar("Mandado pra conversa, é só completar");
}

// vídeo pesado só carrega com o mouse em cima: a miniatura é um quadro (estudio://mini), o <video> nasce no hover (D-08)
export function ligarVideoNoHover(raiz: HTMLElement) {
  if (raiz.dataset.videoHover) return; // a área de conteúdo é a mesma entre telas: liga uma vez só
  raiz.dataset.videoHover = "1";
  raiz.addEventListener("mouseover", (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>("[data-video]");
    if (!t || t.querySelector("video")) return;
    const v = document.createElement("video");
    v.src = urlArquivo(t.dataset.video!);
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.className = "video-hover";
    v.addEventListener("playing", () => v.classList.add("tocando"));
    t.appendChild(v);
    v.play().catch(() => {});
    t.addEventListener("mouseleave", () => v.remove(), { once: true });
  });
}

// cascata: cada item entra um pouco depois do anterior (limite para não demorar em grade grande)
export const cascata = (i: number) => `style="--i:${Math.min(i, 24)}"`;

export const tiposNome: Record<string, string> = { capa: "Capa", carrossel: "Carrossel", reel: "Reel", folha: "Folha" };
