// Presets (RF-25 a RF-27): os modelos do motor de posts do Social-Midia, com exemplos já renderizados.
// Fonte dos modelos: reels-vlog/src/posts/modelos/registro.ts (CATALOGO_POSTS). Exemplos: os JSON de src/data/posts
// que usam o modelo e cujo resultado existe na galeria; sem isso, a imagem do catálogo antigo (biblioteca/…/catalogo).
import fs from "node:fs";
import path from "node:path";
import { lerConfig } from "./config";
import type { Projeto } from "./galeria";

export type Preset = { nome: string; desc: string; carrossel: boolean; grupo: string; exemplos: { titulo: string; rel: string; laminas?: string[] }[] };

export function listarPresets(projetos: Projeto[]): Preset[] {
  const raiz = lerConfig().pastaSocialMidia;
  let reg = "";
  try {
    reg = fs.readFileSync(path.join(raiz, "reels-vlog", "src", "posts", "modelos", "registro.ts"), "utf-8");
  } catch {
    return [];
  }
  const presets: Preset[] = [];
  for (const m of reg.matchAll(/^\s*"?([\w-]+)"?:\s*\{\s*c:\s*\w+,([^\n]*?)desc:\s*"([^"]+)"/gm)) {
    const carrossel = /carrossel:\s*true/.test(m[2]);
    presets.push({ nome: m[1], desc: m[3].replace(/^[CK]\d+\s*·\s*/, ""), carrossel, grupo: carrossel ? (/camadas|escuro|celulares|arco/.test(m[1]) ? "Carrosséis em camadas" : "Carrosséis") : "Capas e posts", exemplos: [] });
  }

  // exemplos renderizados: id do JSON == nome da pasta/arquivo na galeria
  const porId = new Map<string, { titulo: string; rel: string; laminas?: string[] }>();
  for (const p of projetos)
    for (const it of p.itens) {
      const id = (it.tipo === "carrossel" ? it.id.split("/").pop() : it.rel.split("/").pop()?.replace(/\.[^.]+$/, "")) ?? "";
      if (!porId.has(id)) porId.set(id, { titulo: it.titulo, rel: it.rel, laminas: it.laminas });
    }
  const dados = path.join(raiz, "reels-vlog", "src", "data", "posts");
  let jsons: string[] = [];
  try {
    jsons = fs.readdirSync(dados).filter((n) => n.endsWith(".json"));
  } catch {
    /* sem dados */
  }
  for (const n of jsons) {
    try {
      const d = JSON.parse(fs.readFileSync(path.join(dados, n), "utf-8"));
      const ex = porId.get(d.id);
      const pr = presets.find((p) => p.nome === d.modelo);
      if (ex && pr) pr.exemplos.push(ex);
    } catch {
      /* json inválido */
    }
  }
  // catálogo antigo (uma imagem por modelo) para quem não tem exemplo renderizado
  const cat = path.join(raiz, "biblioteca", "referencias", "posts", "catalogo");
  let catalogo: string[] = [];
  try {
    catalogo = fs.readdirSync(cat);
  } catch {
    /* sem catálogo */
  }
  for (const pr of presets) {
    if (pr.exemplos.length) continue;
    const f = catalogo.find((c) => c.replace(/^cat-[ck]\d+-/, "").replace(/\.[^.]+$/, "") === pr.nome);
    if (f) pr.exemplos.push({ titulo: "catálogo", rel: `biblioteca/referencias/posts/catalogo/${f}` });
  }
  return presets;
}
