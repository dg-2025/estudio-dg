// Galeria (RF-20 a RF-24): lê projetos/*/3-final do Social-Midia e devolve capas, carrosséis (pastas 01.png…) e reels.
import fs from "node:fs";
import path from "node:path";
import { lerConfig } from "./config";

export type TipoItem = "capa" | "carrossel" | "reel" | "folha";
export type Item = {
  id: string; // caminho relativo (único)
  tipo: TipoItem;
  titulo: string;
  projeto: string;
  rel: string; // arquivo principal (capa do carrossel = 1ª lâmina)
  abs: string;
  laminas?: string[]; // carrossel: caminhos relativos das lâminas, em ordem
  data: number; // modificação (ms)
};
export type Projeto = { pasta: string; nome: string; data: string; itens: Item[] };

const IMG = /\.(png|jpe?g|webp)$/i;
const VID = /\.(mp4|mov|webm)$/i;
const LAMINA = /^\d{2}\.(png|jpe?g)$/i;
const FOLHA = /(mosaico|catalogo|catálogo)/i;

const relDe = (raiz: string, abs: string) => path.relative(raiz, abs).split(path.sep).join("/");
const tituloDe = (nome: string) => nome.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();

function lerPasta(raiz: string, pasta: string, projeto: string, itens: Item[], nivel = 0) {
  let entradas: fs.Dirent[];
  try {
    entradas = fs.readdirSync(pasta, { withFileTypes: true });
  } catch {
    return;
  }
  const arquivos = entradas.filter((e) => e.isFile()).map((e) => e.name);
  const subpastas = entradas.filter((e) => e.isDirectory()).map((e) => e.name);

  // pasta com 01.png, 02.png… é um carrossel
  const laminas = arquivos.filter((n) => LAMINA.test(n)).sort();
  if (laminas.length >= 2 && nivel > 0) {
    const abs = path.join(pasta, laminas[0]);
    itens.push({
      id: relDe(raiz, pasta), tipo: "carrossel", titulo: tituloDe(path.basename(pasta)), projeto,
      rel: relDe(raiz, abs), abs, laminas: laminas.map((n) => relDe(raiz, path.join(pasta, n))), data: fs.statSync(abs).mtimeMs,
    });
    return;
  }
  const carrosseisVizinhos = new Set(subpastas.filter((s) => fs.existsSync(path.join(pasta, s, "01.png"))));
  for (const n of arquivos) {
    const abs = path.join(pasta, n);
    const base = n.replace(/\.[^.]+$/, "");
    let tipo: TipoItem | null = null;
    if (VID.test(n)) tipo = "reel";
    else if (IMG.test(n) && !carrosseisVizinhos.has(base)) tipo = FOLHA.test(n) ? "folha" : "capa"; // faixa inteira do carrossel fica de fora
    if (!tipo) continue;
    itens.push({ id: relDe(raiz, abs), tipo, titulo: tituloDe(n), projeto, rel: relDe(raiz, abs), abs, data: fs.statSync(abs).mtimeMs });
  }
  if (nivel < 3) for (const s of subpastas) lerPasta(raiz, path.join(pasta, s), projeto, itens, nivel + 1);
}

export function listarGaleria(): Projeto[] {
  const raiz = lerConfig().pastaSocialMidia;
  const base = path.join(raiz, "projetos");
  let pastas: string[] = [];
  try {
    pastas = fs.readdirSync(base, { withFileTypes: true }).filter((e) => e.isDirectory() && !e.name.startsWith("_")).map((e) => e.name);
  } catch {
    return [];
  }
  const projetos: Projeto[] = [];
  for (const p of pastas.sort().reverse()) {
    const itens: Item[] = [];
    lerPasta(raiz, path.join(base, p, "3-final"), p, itens);
    if (!itens.length) continue;
    const m = p.match(/^(\d{4})-(\d{2})-(\d{2})_(.+)$/);
    projetos.push({ pasta: p, nome: tituloDe(m ? m[4] : p), data: m ? `${m[3]}/${m[2]}/${m[1]}` : "", itens: itens.sort((a, b) => b.data - a.data) });
  }
  return projetos;
}

// avisa quando algo muda em projetos/ (o Claude renderizou algo novo)
export function vigiarProjetos(aoMudar: () => void): () => void {
  const base = path.join(lerConfig().pastaSocialMidia, "projetos");
  let t: NodeJS.Timeout | undefined;
  try {
    const w = fs.watch(base, { recursive: true }, (_ev, nome) => {
      if (nome && !/3-final/.test(String(nome))) return;
      clearTimeout(t);
      t = setTimeout(aoMudar, 900);
    });
    return () => w.close();
  } catch {
    return () => {};
  }
}
