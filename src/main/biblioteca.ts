// Biblioteca (RF-40, RF-41): as pastas de material do Social-Midia (fotos, recortes, vídeos do banco, referências).
import fs from "node:fs";
import path from "node:path";
import { lerConfig } from "./config";

export type ItemBiblioteca = { rel: string; nome: string; tipo: "foto" | "video"; data: number };
export type Secao = { id: string; nome: string; desc: string; pasta: string; itens: ItemBiblioteca[]; heic: number };

const FOTO = /\.(png|jpe?g|webp|gif)$/i;
const VIDEO = /\.(mp4|mov|webm)$/i;

const SECOES: { id: string; nome: string; desc: string; pasta: string; filtro?: (n: string) => boolean }[] = [
  { id: "minhas", nome: "Suas fotos", desc: "Suas fotos já convertidas e as da pasta fotos minhas", pasta: "fotos minhas" },
  { id: "fotos", nome: "Fotos dos posts", desc: "Fotos usadas nas capas e carrosséis (Mixkit, Pixabay e as suas)", pasta: "reels-vlog/public/posts/fotos" },
  { id: "recortes", nome: "Recortes", desc: "Pessoas e objetos sem fundo", pasta: "reels-vlog/public/posts/recortes" },
  { id: "videos", nome: "Vídeos do banco", desc: "Vídeos baixados do Pixabay pros reels", pasta: "reels-vlog/public/broll/banco" },
  { id: "premium", nome: "Referências premium", desc: "As referências que você separou (conteudo premion)", pasta: "conteudo premion" },
  { id: "referencias", nome: "Referências", desc: "A pasta Conteudo, com centenas de referências salvas", pasta: "Conteudo" },
];

function ler(raiz: string, relPasta: string, filtro?: (n: string) => boolean) {
  const abs = path.join(raiz, relPasta);
  const itens: ItemBiblioteca[] = [];
  let heic = 0;
  let nomes: string[] = [];
  try {
    nomes = fs.readdirSync(abs);
  } catch {
    return { itens, heic };
  }
  for (const n of nomes) {
    if (/\.heic$/i.test(n)) {
      heic++;
      continue;
    }
    const tipo = FOTO.test(n) ? "foto" : VIDEO.test(n) ? "video" : null;
    if (!tipo || (filtro && !filtro(n))) continue;
    let data = 0;
    try {
      data = fs.statSync(path.join(abs, n)).mtimeMs;
    } catch {
      continue;
    }
    itens.push({ rel: `${relPasta}/${n}`, nome: n.replace(/\.[^.]+$/, ""), tipo, data });
  }
  return { itens: itens.sort((a, b) => b.data - a.data), heic };
}

export function listarBiblioteca(): Secao[] {
  const raiz = lerConfig().pastaSocialMidia;
  return SECOES.map((s) => {
    const r = ler(raiz, s.pasta, s.filtro);
    if (s.id === "minhas") {
      // as suas já convertidas de HEIC ficam em posts/fotos como daniel-*
      const conv = ler(raiz, "reels-vlog/public/posts/fotos", (n) => /^daniel-/i.test(n));
      r.itens.unshift(...conv.itens);
    }
    return { ...s, ...r };
  });
}
