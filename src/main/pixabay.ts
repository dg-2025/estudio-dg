// Banco do Pixabay dentro do app (RF-42, RF-43): busca fotos e vídeos e baixa pra biblioteca do Social-Midia.
// A chave (PIXABAY_API_KEY no .env do Social-Midia) fica só aqui no processo principal e nunca vai pra tela.
// O registro segue o mesmo formato do scripts/banco-imagens.py: public/posts/banco-usadas.json + FONTES.md.
import { net } from "electron";
import fs from "node:fs";
import path from "node:path";
import { lerConfig } from "./config";

export type Resultado = {
  id: number;
  tipo: "foto" | "video";
  previa: string; // miniatura (foto) ou quadro do vídeo
  grande: string; // foto grande (até 1280) ou vídeo (até 1920)
  largura: number;
  altura: number;
  tags: string;
  pagina: string;
  usada: boolean;
  duracao?: number;
};

const AGENTE = { "User-Agent": "estudio-dg/1.0" };

function chave(): string | null {
  for (const env of [path.join(lerConfig().pastaSocialMidia, ".env"), path.join(lerConfig().pastaSocialMidia, "reels-vlog", ".env")]) {
    try {
      for (const l of fs.readFileSync(env, "utf-8").split(/\r?\n/)) {
        const m = l.match(/^\s*PIXABAY_API_KEY\s*=\s*(.+)\s*$/);
        if (m) return m[1].replace(/^["']|["']$/g, "");
      }
    } catch {
      /* sem .env */
    }
  }
  return null;
}
export const temChave = () => chave() !== null;

const arqUsadas = () => path.join(lerConfig().pastaSocialMidia, "reels-vlog", "public", "posts", "banco-usadas.json");
function usadas(): Record<string, unknown> {
  try {
    return JSON.parse(fs.readFileSync(arqUsadas(), "utf-8"));
  } catch {
    return {};
  }
}

type HitFoto = { id: number; previewURL: string; webformatURL: string; largeImageURL: string; imageWidth: number; imageHeight: number; tags: string; pageURL: string };
type HitVideo = { id: number; tags: string; pageURL: string; duration: number; videos: Record<string, { url: string; width: number; height: number; thumbnail?: string }> };

const melhorVideo = (h: HitVideo) => {
  const vs = Object.values(h.videos).filter((v) => v.url);
  const ate = vs.filter((v) => v.width <= 1920);
  return (ate.length ? ate : vs).sort((a, b) => b.width - a.width)[0];
};

export async function buscar(termo: string, tipo: "foto" | "video", pagina = 1): Promise<{ total: number; itens: Resultado[]; erro?: string }> {
  const k = chave();
  if (!k) return { total: 0, itens: [], erro: "Falta a PIXABAY_API_KEY no .env do Social-Midia" };
  const q = new URLSearchParams({ key: k, q: termo, safesearch: "true", per_page: "60", page: String(pagina), lang: "pt", order: "popular" });
  if (tipo === "foto") q.set("image_type", "photo");
  const url = `https://pixabay.com/api/${tipo === "video" ? "videos/" : ""}?${q}`;
  const r = await net.fetch(url, { headers: AGENTE });
  if (!r.ok) return { total: 0, itens: [], erro: `Pixabay respondeu ${r.status}` };
  const dados = (await r.json()) as { totalHits: number; hits: (HitFoto | HitVideo)[] };
  const ja = usadas();
  const itens: Resultado[] = dados.hits.map((h) => {
    if (tipo === "video") {
      const v = h as HitVideo;
      const m = melhorVideo(v);
      const menor = Object.values(v.videos).sort((a, b) => a.width - b.width)[0];
      return { id: v.id, tipo, previa: menor?.thumbnail ?? m.thumbnail ?? "", grande: m.url, largura: m.width, altura: m.height, tags: v.tags, pagina: v.pageURL, usada: `v${v.id}` in ja, duracao: v.duration };
    }
    const f = h as HitFoto;
    return { id: f.id, tipo, previa: f.webformatURL, grande: f.largeImageURL, largura: f.imageWidth, altura: f.imageHeight, tags: f.tags, pagina: f.pageURL, usada: String(f.id) in ja };
  });
  return { total: dados.totalHits, itens };
}

const slug = (t: string) =>
  t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "banco";

// baixa um resultado pra biblioteca; só aceita endereços do próprio Pixabay
export async function baixar(r: Resultado, termo: string): Promise<{ rel: string } | { erro: string }> {
  const host = new URL(r.grande).hostname;
  if (!/(^|\.)pixabay\.com$/.test(host)) return { erro: "endereço fora do Pixabay" };
  const raiz = lerConfig().pastaSocialMidia;
  const nome = `banco-${slug(r.tags.split(",")[0] ?? termo)}-${r.id}`;
  const relPasta = r.tipo === "video" ? "reels-vlog/public/broll/banco" : "reels-vlog/public/posts/fotos";
  const rel = `${relPasta}/${nome}.${r.tipo === "video" ? "mp4" : "jpg"}`;
  const abs = path.join(raiz, rel);
  const resp = await net.fetch(r.grande, { headers: AGENTE });
  if (!resp.ok) return { erro: `download falhou (${resp.status})` };
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, Buffer.from(await resp.arrayBuffer()));
  const reg = usadas();
  reg[r.tipo === "video" ? `v${r.id}` : String(r.id)] = { nome, termo, pagina: r.pagina, data: new Date().toISOString().slice(0, 10), ...(r.tipo === "video" ? { tipo: "video" } : {}) };
  fs.writeFileSync(arqUsadas(), JSON.stringify(reg, null, 1) + "\n", "utf-8");
  const fontes = path.join(raiz, "reels-vlog", "public", "posts", "FONTES.md");
  fs.appendFileSync(fontes, `- ${rel}: Pixabay ${r.tipo === "video" ? "vídeo " : ""}#${r.id} (${r.pagina}), licença Pixabay (uso comercial, sem crédito), busca "${termo}" (pelo Estúdio)\n`, "utf-8");
  return { rel };
}
