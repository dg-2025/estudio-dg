// Tela principal: menu, telas, pasta do projeto, soltar arquivo e painel do terminal (RF-01, RF-03, RF-05, RF-06).
import "./estilo/app.css";
import { montarTerminal } from "./terminal";

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

// ---------- ícones (traço fino, mesmo desenho em todo o app)
const ICONES: Record<string, string> = {
  inicio: '<path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-6h4v6" />',
  galeria: '<rect x="3" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />',
  presets: '<path d="M12 3l8 4.5-8 4.5-8-4.5z" /><path d="M4 12l8 4.5 8-4.5" /><path d="M4 16.5L12 21l8-4.5" />',
  biblioteca: '<rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M21 16l-5-5-8 8" />',
  agenda: '<rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" />',
  publicar: '<path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4z" />',
};
const ico = (n: string, tam = 18) => `<svg class="ico" viewBox="0 0 24 24" style="width:${tam}px;height:${tam}px">${ICONES[n]}</svg>`;

type Tela = { id: string; nome: string; icone: string; sprint?: string; desc: string };
const TELAS: Tela[] = [
  { id: "inicio", nome: "Início", icone: "inicio", desc: "" },
  { id: "galeria", nome: "Galeria", icone: "galeria", sprint: "S02", desc: "Capas, carrosséis lâmina por lâmina e reels tocando, tudo que já foi feito, por projeto." },
  { id: "presets", nome: "Presets", icone: "presets", sprint: "S02", desc: "A vitrine dos modelos: camadas, escuro, celulares, arco e as capas." },
  { id: "biblioteca", nome: "Biblioteca", icone: "biblioteca", sprint: "S03", desc: "Suas fotos, recortes e a busca no banco do Pixabay com miniaturas." },
  { id: "agenda", nome: "Agenda", icone: "agenda", sprint: "S04", desc: "Calendário com as miniaturas do que vai pro ar em cada dia." },
  { id: "publicar", nome: "Publicação", icone: "publicar", sprint: "S05", desc: "Postagem automática no Instagram pela API oficial da Meta." },
];

// ---------- aviso rápido
let tAviso = 0;
function avisar(t: string) {
  const a = $("aviso");
  a.textContent = t;
  a.classList.add("visivel");
  clearTimeout(tAviso);
  tAviso = window.setTimeout(() => a.classList.remove("visivel"), 2200);
}

// ---------- menu e telas
function saudacao() {
  const h = new Date().getHours();
  return h >= 5 && h < 12 ? "Bom dia" : h >= 12 && h < 18 ? "Boa tarde" : "Boa noite";
}

function telaInicio() {
  const cards = TELAS.filter((t) => t.sprint)
    .map((t) => `<button class="card" data-ir="${t.id}"><div class="card-ico">${ico(t.icone, 20)}</div><h3>${t.nome}</h3><p>${t.desc}</p><div class="quando">chega na ${t.sprint}</div></button>`)
    .join("");
  return `
    <div class="tela">
      <h1 class="saudacao">${saudacao()}, <em>Daniel</em>.</h1>
      <p class="sub">O que a gente cria hoje? Fala com o Claude aí do lado. Tudo o que ele fizer vai aparecer aqui, sem você caçar arquivo em pasta.</p>
      <div class="grade">${cards}</div>
      <div class="dica">
        <div class="card-ico">${ico("biblioteca", 20)}</div>
        <div>
          <h4>Mandar imagem pro Claude</h4>
          <p>Arraste qualquer imagem pra janela ou dê um print e cole com <kbd>Ctrl</kbd> <kbd>V</kbd> no terminal. Ela vai pra conversa e você completa: “faz um carrossel nesse estilo”.</p>
        </div>
      </div>
    </div>`;
}

function telaEmBreve(t: Tela) {
  return `<div class="tela"><div class="vazio"><div class="card-ico" style="margin:0 auto">${ico(t.icone, 22)}</div><h2>${t.nome}</h2><p>${t.desc}</p><p style="color:var(--texto-3);margin-top:16px">Chega na ${t.sprint}.</p></div></div>`;
}

function ir(id: string) {
  const t = TELAS.find((x) => x.id === id) ?? TELAS[0];
  document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("ativo", (b as HTMLElement).dataset.id === t.id));
  $("conteudo").innerHTML = t.id === "inicio" ? telaInicio() : telaEmBreve(t);
  $("conteudo").querySelectorAll<HTMLElement>("[data-ir]").forEach((b) => b.addEventListener("click", () => ir(b.dataset.ir!)));
}

$("nav").innerHTML =
  TELAS.slice(0, 1).map((t) => `<button class="nav-item" data-id="${t.id}">${ico(t.icone)}${t.nome}</button>`).join("") +
  `<div class="nav-titulo">Conteúdo</div>` +
  TELAS.slice(1, 4).map((t) => `<button class="nav-item" data-id="${t.id}">${ico(t.icone)}${t.nome}<span class="etiqueta">${t.sprint}</span></button>`).join("") +
  `<div class="nav-titulo">Redes</div>` +
  TELAS.slice(4).map((t) => `<button class="nav-item" data-id="${t.id}">${ico(t.icone)}${t.nome}<span class="etiqueta">${t.sprint}</span></button>`).join("");
$("nav").querySelectorAll<HTMLElement>(".nav-item").forEach((b) => b.addEventListener("click", () => ir(b.dataset.id!)));
ir("inicio");

// ---------- pasta do projeto (RF-06)
function mostrarPasta(info: { pastaSocialMidia: string; existe: boolean }) {
  $("pasta-caminho").textContent = info.pastaSocialMidia.split(/[\\/]/).slice(-2).join("\\");
  $("pasta").title = info.pastaSocialMidia + (info.existe ? "" : " (não encontrada)");
  $("pasta").classList.toggle("erro", !info.existe);
}
window.estudio.config.ler().then(mostrarPasta);
$("pasta").addEventListener("click", async () => {
  const info = await window.estudio.config.escolherPasta();
  if (!info) return;
  mostrarPasta(info);
  await painel.reiniciar();
  avisar("Pasta trocada, Claude reiniciado");
});

// ---------- terminal (RF-02, RF-05)
const painel = montarTerminal($("terminal"), $("estado"), avisar);
const painelEl = $("terminal-painel");
const alternar = (abrir: boolean) => {
  painelEl.classList.toggle("fechado", !abrir);
  $("abrir-terminal").classList.toggle("visivel", !abrir);
  if (abrir) setTimeout(() => (painel.ajustar(), painel.focar()), 260);
};
$("recolher").addEventListener("click", () => alternar(false));
$("abrir-terminal").addEventListener("click", () => alternar(true));
$("reiniciar").addEventListener("click", () => painel.reiniciar().then(() => avisar("Conversa reiniciada")));

// largura do painel: arrastar a borda (guardada no navegador do app)
try {
  const w = localStorage.getItem("larguraTerminal");
  if (w) painelEl.style.setProperty("--largura-terminal", w);
} catch {
  /* sem armazenamento */
}
const alca = $("alca");
alca.addEventListener("pointerdown", (e) => {
  alca.setPointerCapture(e.pointerId);
  alca.classList.add("arrastando");
  painelEl.style.transition = "none";
  const mover = (ev: PointerEvent) => painelEl.style.setProperty("--largura-terminal", `${Math.round(window.innerWidth - ev.clientX)}px`);
  const soltar = () => {
    alca.classList.remove("arrastando");
    painelEl.style.transition = "";
    alca.removeEventListener("pointermove", mover);
    try {
      localStorage.setItem("larguraTerminal", painelEl.style.getPropertyValue("--largura-terminal"));
    } catch {
      /* sem armazenamento */
    }
  };
  alca.addEventListener("pointermove", mover);
  alca.addEventListener("pointerup", soltar, { once: true });
});

// ---------- mandar imagem: arrastar (RF-03) ou escolher no botão
async function anexar(arquivos: File[]) {
  if (!arquivos.length) return;
  alternar(true);
  for (const f of arquivos) painel.escreverCaminho(await window.estudio.anexo.arquivo(f));
  avisar(arquivos.length > 1 ? `${arquivos.length} arquivos na conversa` : "Imagem na conversa");
}
let profundidade = 0;
window.addEventListener("dragenter", (e) => {
  if (!e.dataTransfer?.types.includes("Files")) return;
  profundidade++;
  $("soltar").classList.add("visivel");
});
window.addEventListener("dragleave", () => {
  profundidade = Math.max(0, profundidade - 1);
  if (!profundidade) $("soltar").classList.remove("visivel");
});
window.addEventListener("dragover", (e) => e.preventDefault());
window.addEventListener("drop", (e) => {
  e.preventDefault();
  profundidade = 0;
  $("soltar").classList.remove("visivel");
  anexar(Array.from(e.dataTransfer?.files ?? []));
});
const escolher = $<HTMLInputElement>("escolher-arquivo");
$("anexar").addEventListener("click", () => escolher.click());
escolher.addEventListener("change", () => {
  anexar(Array.from(escolher.files ?? []));
  escolher.value = "";
});
