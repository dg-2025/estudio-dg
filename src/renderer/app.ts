// Tela principal: menu, roteamento das telas, pasta do projeto, soltar arquivo e painel do terminal (RF-01, RF-03, RF-05, RF-06).
import "./estilo/app.css";
import { abrirEditor, telaAgenda } from "./telas/agenda";
import { telaBiblioteca } from "./telas/biblioteca";
import { telaPerfil } from "./telas/perfil";
import { telaPublicar } from "./telas/publicar";
import { acoesGaleria, mostrarResultado, telaGaleria } from "./telas/galeria";
import { telaTemplates } from "./telas/templates";
import { filmesSoltar, telaFilmes } from "./telas/filmes";
import { abrirNovaConta, cartoesContas, telaConta } from "./telas/contas";
import type { Conta } from "../preload/preload";
import { montarTerminal } from "./terminal";
import { $, avisar, claude, esc, ico } from "./util";

type Tela = { id: string; nome: string; icone: string; grupo: "" | "Criar" | "Material" | "Redes"; sprint?: string; desc: string; render?: (el: HTMLElement) => Promise<void> | void };
const TELAS: Tela[] = [
  { id: "inicio", nome: "Início", icone: "inicio", grupo: "", desc: "", render: (el) => telaInicio(el) },
  { id: "filmes", nome: "Filmes e Séries", icone: "filme", grupo: "Criar", desc: "Solte um episódio e receba 3 partes em sequência com os ganchos mais fortes, na sua voz.", render: telaFilmes },
  { id: "templates", nome: "Templates", icone: "presets", grupo: "Criar", desc: "Os efeitos de cada vídeo de referência, juntos, e os modelos de capa e carrossel.", render: telaTemplates },
  { id: "galeria", nome: "Galeria", icone: "galeria", grupo: "Material", desc: "Tudo por dia ou em álbuns, como a galeria do celular. Adicione as suas fotos aqui.", render: telaGaleria },
  { id: "biblioteca", nome: "Banco de imagens", icone: "busca", grupo: "Material", desc: "Fotos e vídeos livres do Pixabay, direto pros álbuns da galeria.", render: telaBiblioteca },
  { id: "perfil", nome: "Perfil", icone: "perfil", grupo: "Redes", desc: "O seu Instagram nas cores do estúdio: veja a grade do portfólio antes de postar.", render: telaPerfil },
  { id: "agenda", nome: "Agenda", icone: "agenda", grupo: "Redes", desc: "Calendário com as miniaturas do que vai pro ar em cada dia.", render: telaAgenda },
  { id: "publicar", nome: "Publicação", icone: "publicar", grupo: "Redes", desc: "Postagem automática no Instagram pela API oficial da Meta.", render: telaPublicar },
];
let telaAtual = "inicio";
let contas: Conta[] = [];

// ---------- telas
function saudacao() {
  const h = new Date().getHours();
  return h >= 5 && h < 12 ? "Bom dia" : h >= 12 && h < 18 ? "Boa tarde" : "Boa noite";
}

function telaInicio(el: HTMLElement) {
  const cards = TELAS.slice(1)
    .map((t, i) => `<button class="card" data-ir="${t.id}" style="--i:${i}"><div class="card-ico">${ico(t.icone, 20)}</div><h3>${t.nome}</h3><p>${t.desc}</p><div class="quando">${t.sprint ? `chega na ${t.sprint}` : "abrir"}</div></button>`)
    .join("");
  el.innerHTML = `
    <div class="tela">
      <h1 class="saudacao">${saudacao()}, <em>Daniel</em>.</h1>
      <p class="sub">O que a gente cria hoje? Abra uma conta e peça o conteúdo: o Claude guarda tudo dentro dela, e você vê o que já foi postado e o que falta.</p>
      <h2 class="inicio-titulo">Suas contas<button class="botao" data-nova-conta>${ico("mais", 15)}Nova conta</button></h2>
      <div class="grade ct-grade">${cartoesContas(contas.filter((c) => c.id !== "_sem-conta"))}</div>
      <h2 class="inicio-titulo">Ferramentas</h2>
      <div class="grade">${cards}</div>
      <div class="dica">
        <div class="card-ico">${ico("biblioteca", 20)}</div>
        <div>
          <h4>Mandar imagem pro Claude</h4>
          <p>Arraste qualquer imagem pra janela ou dê um print e cole com <kbd>Ctrl</kbd> <kbd>V</kbd> no terminal. Na galeria, qualquer peça tem o botão <b>Mandar pro Claude</b>: “muda a cor desse”.</p>
        </div>
      </div>
    </div>`;
}

function telaEmBreve(el: HTMLElement, t: Tela) {
  el.innerHTML = `<div class="tela"><div class="vazio"><div class="card-ico" style="margin:0 auto">${ico(t.icone, 22)}</div><h2>${t.nome}</h2><p>${t.desc}</p><p style="color:var(--texto-3);margin-top:16px">Chega na ${t.sprint}.</p></div></div>`;
}

export async function ir(id: string, manterRolagem = false) {
  const conta = id.startsWith("conta:") ? contas.find((c) => `conta:${c.id}` === id) : undefined;
  const t = conta ? undefined : (TELAS.find((x) => x.id === id) ?? TELAS[0]);
  telaAtual = conta ? id : t!.id;
  document.querySelectorAll<HTMLElement>(".nav-item[data-id]").forEach((b) => b.classList.toggle("ativo", b.dataset.id === telaAtual));
  document.querySelector(`.nav-item[data-id="${CSS.escape(telaAtual)}"]`)?.classList.remove("novidade");
  const el = $("conteudo");
  const rolagem = el.scrollTop;
  el.scrollTop = 0;
  if (conta) await telaConta(el, conta.id);
  else if (t!.render) await t!.render(el);
  else telaEmBreve(el, t!);
  if (manterRolagem) el.scrollTop = rolagem;
  el.querySelectorAll<HTMLElement>("[data-ir]").forEach((b) => b.addEventListener("click", () => ir(b.dataset.ir!)));
  el.querySelectorAll<HTMLElement>("[data-nova-conta]").forEach((b) => b.addEventListener("click", novaConta));
}

function novaConta() {
  abrirNovaConta(async (id) => {
    await desenharMenu();
    ir(`conta:${id}`);
  });
}

// menu: Início, as contas (pastas de Social-Midia/contas) e as ferramentas por grupo
async function desenharMenu() {
  contas = await window.estudio.contas.listar();
  const item = (id: string, nome: string, icone: string, extra = "") => `<button class="nav-item" data-id="${id}">${icone}<span class="nav-nome">${nome}</span>${extra}</button>`;
  let html = item("inicio", "Início", ico("inicio"));
  html += `<div class="nav-titulo">Contas</div>`;
  html += contas
    .map((c) => item(`conta:${esc(c.id)}`, esc(c.nome), `<span class="nav-cor" style="--cor:${c.cor}"></span>`, c.contagem.pronto ? `<span class="etiqueta" title="prontos pra postar">${c.contagem.pronto}</span>` : ""))
    .join("");
  html += `<button class="nav-item nav-nova" data-nova-conta>${ico("mais")}<span class="nav-nome">Nova conta</span></button>`;
  let grupo = "";
  for (const t of TELAS.slice(1)) {
    if (t.grupo !== grupo) html += `<div class="nav-titulo">${t.grupo}</div>`;
    grupo = t.grupo;
    html += item(t.id, t.nome, ico(t.icone), t.sprint ? `<span class="etiqueta">${t.sprint}</span>` : "");
  }
  $("nav").innerHTML = html;
  $("nav").querySelectorAll<HTMLElement>(".nav-item[data-id]").forEach((b) => {
    b.classList.toggle("ativo", b.dataset.id === telaAtual);
    b.addEventListener("click", () => ir(b.dataset.id!));
  });
  $("nav").querySelector("[data-nova-conta]")!.addEventListener("click", novaConta);
}

// ao vivo: o Claude renderizou algo, criou projeto ou conta → menu e tela aberta se atualizam
window.estudio.galeria.aoMudar(async () => {
  await desenharMenu();
  if (telaAtual === "inicio" || telaAtual.startsWith("conta:") || ["galeria", "templates", "filmes"].includes(telaAtual)) ir(telaAtual, true);
  else document.querySelector('.nav-item[data-id="galeria"]')?.classList.add("novidade");
});

// agenda ao vivo (o Claude escreveu no agenda.json) e "Agendar" no visualizador: o status das peças vem da agenda
window.estudio.agenda.aoMudar(async () => {
  await desenharMenu();
  if (["agenda", "publicar", "perfil", "inicio"].includes(telaAtual) || telaAtual.startsWith("conta:")) ir(telaAtual, true);
});
window.estudio.aoAviso(avisar);
acoesGaleria.push({
  nome: "Agendar",
  icone: "agenda",
  fazer: (m) => {
    if (m.tipo === "folha") return avisar("Folha de catálogo não é post");
    document.querySelector(".visual")?.remove();
    abrirEditor({ formato: m.tipo === "carrossel" ? "carrossel" : m.tipo === "reel" ? "reel" : "post", arquivos: m.laminas ?? [m.rel] }, () => ir("agenda"));
  },
});

// ---------- serviços locais (RF-44): Voicebox
async function atualizarServicos() {
  const lista = await window.estudio.servicos.status();
  $("servicos").innerHTML = lista
    .map((s) => `<div class="servico ${s.ligado ? "" : "desligado"}" title="${s.endereco}">${ico("voz", 15)}<span>${s.nome}</span><span class="servico-estado">${s.ligado ? "ligado" : "desligado"}</span></div>`)
    .join("");
}
atualizarServicos();
setInterval(atualizarServicos, 30000);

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
  ir(telaAtual);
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
claude.abrir = () => alternar(true);
claude.recolher = () => alternar(false);
claude.escrever = (t) => painel.escreverTexto(t);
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
  // na galeria, soltar guarda nas suas fotos; no resto do app, manda pro Claude
  const naGaleria = telaAtual === "galeria";
  const emFilmes = telaAtual === "filmes";
  $("soltar").querySelector("h2")!.textContent = emFilmes ? "Solta o episódio" : naGaleria ? "Solta pra guardar nas suas fotos" : "Solta pra mandar pro Claude";
  $("soltar").querySelector("p")!.textContent = emFilmes ? "Depois é só conferir série, temporada e episódio" : naGaleria ? "Vai pra pasta fotos minhas. HEIC do iPhone vira JPG sozinho" : "A imagem vai pra conversa e você completa a mensagem";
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
  const arquivos = Array.from(e.dataTransfer?.files ?? []);
  if (telaAtual === "filmes" && arquivos.length) filmesSoltar(arquivos);
  else if (telaAtual === "galeria" && arquivos.length) {
    avisar("Guardando nas suas fotos…");
    window.estudio.galeria.adicionarArquivos(arquivos).then((r) => mostrarResultado(r, $("conteudo")));
  } else anexar(arquivos);
});
const escolher = $<HTMLInputElement>("escolher-arquivo");
$("anexar").addEventListener("click", () => escolher.click());
escolher.addEventListener("change", () => {
  anexar(Array.from(escolher.files ?? []));
  escolher.value = "";
});

// imagem aparece suave quando termina de carregar (sem pulo de grade vazia)
document.addEventListener("load", (e) => (e.target as HTMLElement).tagName === "IMG" && (e.target as HTMLElement).classList.add("pronta"), true);
document.addEventListener("error", (e) => (e.target as HTMLElement).tagName === "IMG" && (e.target as HTMLElement).classList.add("pronta", "falhou"), true);

desenharMenu().then(() => ir("inicio"));
(window as unknown as { estudioIr: typeof ir }).estudioIr = ir; // usado pela conferência visual (ESTUDIO_JS)
