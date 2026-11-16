// Publicação no Instagram pela API oficial da Meta (RF-80 a RF-85).
// Configuração no .env do Social-Midia (só nomes aparecem no app): META_IG_USER_ID, META_ACCESS_TOKEN, META_PAGE_ID,
// META_GRAPH_VERSION (opcional). A API exige imagem num endereço público: a imagem sobe como foto não publicada da
// Página do Facebook ligada à conta (endereço da CDN da Meta), é usada pelo Instagram e apagada depois.
// Reel sobe direto do PC pelo upload "resumable" (sem precisar de endereço público).
import { nativeImage, net } from "electron";
import fs from "node:fs";
import path from "node:path";
import { atualizarPost, lerAgenda, type Post } from "./agenda";
import { resolverDentro } from "./arquivos";
import { lerConfig } from "./config";

type Cfg = { ig: string; token: string; pagina: string; versao: string };
export const VARIAVEIS = ["META_IG_USER_ID", "META_ACCESS_TOKEN", "META_PAGE_ID"];

function lerEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  try {
    for (const l of fs.readFileSync(path.join(lerConfig().pastaSocialMidia, ".env"), "utf-8").split(/\r?\n/)) {
      const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    /* sem .env */
  }
  return env;
}

function cfg(): Cfg | null {
  const e = lerEnv();
  if (!e.META_IG_USER_ID || !e.META_ACCESS_TOKEN || !e.META_PAGE_ID) return null;
  return { ig: e.META_IG_USER_ID, token: e.META_ACCESS_TOKEN, pagina: e.META_PAGE_ID, versao: e.META_GRAPH_VERSION || "v23.0" };
}

export const faltando = () => {
  const e = lerEnv();
  return VARIAVEIS.filter((v) => !e[v]);
};

class ErroMeta extends Error {
  constructor(msg: string, public codigo?: number, public sub?: number) {
    super(msg);
  }
}

async function graph(c: Cfg, metodo: "GET" | "POST" | "DELETE", caminho: string, campos: Record<string, string> = {}, corpo?: FormData) {
  const url = new URL(`https://graph.facebook.com/${c.versao}/${caminho}`);
  const params = new URLSearchParams({ ...campos, access_token: c.token });
  let resp: Response;
  if (metodo === "GET" || metodo === "DELETE") {
    params.forEach((v, k) => url.searchParams.set(k, v));
    resp = await net.fetch(url.toString(), { method: metodo });
  } else if (corpo) {
    params.forEach((v, k) => corpo.set(k, v));
    resp = await net.fetch(url.toString(), { method: "POST", body: corpo });
  } else {
    resp = await net.fetch(url.toString(), { method: "POST", body: params });
  }
  const j = (await resp.json().catch(() => ({}))) as { error?: { message: string; code?: number; error_subcode?: number; error_user_msg?: string } } & Record<string, unknown>;
  if (!resp.ok || j.error) throw new ErroMeta(j.error?.error_user_msg || j.error?.message || `Meta respondeu ${resp.status}`, j.error?.code, j.error?.error_subcode);
  return j;
}

// conta conectada (para a tela de Publicação)
export async function conta(): Promise<{ ok: true; usuario: string; foto?: string; seguidores?: number } | { ok: false; erro: string; faltando: string[] }> {
  const c = cfg();
  if (!c) return { ok: false, erro: "Configuração incompleta", faltando: faltando() };
  try {
    const j = await graph(c, "GET", c.ig, { fields: "username,profile_picture_url,followers_count" });
    return { ok: true, usuario: String(j.username), foto: j.profile_picture_url as string | undefined, seguidores: j.followers_count as number | undefined };
  } catch (e) {
    return { ok: false, erro: (e as Error).message, faltando: [] };
  }
}

// ---------- imagem: JPEG (a API não aceita PNG) e, se a Meta recusar a proporção 3:4, recorte 4:5 no centro
function jpeg(abs: string, quatroCinco: boolean): Buffer {
  let img = nativeImage.createFromPath(abs);
  if (img.isEmpty()) throw new ErroMeta(`não consegui abrir ${path.basename(abs)}`);
  if (quatroCinco) {
    const { width: w, height: h } = img.getSize();
    const alvoH = Math.round((w * 5) / 4);
    if (h > alvoH) img = img.crop({ x: 0, y: Math.round((h - alvoH) / 2), width: w, height: alvoH });
  }
  return img.toJPEG(92);
}

async function hospedar(c: Cfg, abs: string, quatroCinco: boolean): Promise<{ url: string; foto: string }> {
  const fd = new FormData();
  fd.set("source", new Blob([new Uint8Array(jpeg(abs, quatroCinco))], { type: "image/jpeg" }), "post.jpg");
  fd.set("published", "false");
  fd.set("temporary", "true");
  const up = await graph(c, "POST", `${c.pagina}/photos`, {}, fd);
  const foto = String(up.id);
  const info = await graph(c, "GET", foto, { fields: "images" });
  const imgs = (info.images as { source: string; width: number }[]) ?? [];
  const maior = imgs.sort((a, b) => b.width - a.width)[0];
  if (!maior) throw new ErroMeta("a Meta não devolveu o endereço da imagem");
  return { url: maior.source, foto };
}

const esperar = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function aguardarPronto(c: Cfg, container: string, limite = 300000) {
  const fim = Date.now() + limite;
  while (Date.now() < fim) {
    const j = await graph(c, "GET", container, { fields: "status_code,status" });
    if (j.status_code === "FINISHED") return;
    if (j.status_code === "ERROR" || j.status_code === "EXPIRED") throw new ErroMeta(`a Meta não processou a mídia (${j.status ?? j.status_code})`);
    await esperar(4000);
  }
  throw new ErroMeta("a Meta demorou demais para processar a mídia");
}

async function publicarImagens(c: Cfg, p: Post, quatroCinco: boolean): Promise<string> {
  const fotos: string[] = [];
  try {
    const urls: string[] = [];
    for (const rel of p.arquivos) {
      const abs = resolverDentro(rel);
      if (!abs) throw new ErroMeta(`arquivo fora do Social-Midia: ${rel}`);
      const h = await hospedar(c, abs, quatroCinco);
      fotos.push(h.foto);
      urls.push(h.url);
    }
    let container: string;
    if (p.formato === "post") {
      container = String((await graph(c, "POST", `${c.ig}/media`, { image_url: urls[0], caption: p.legenda })).id);
    } else {
      const filhos: string[] = [];
      for (const u of urls) filhos.push(String((await graph(c, "POST", `${c.ig}/media`, { image_url: u, is_carousel_item: "true" })).id));
      container = String((await graph(c, "POST", `${c.ig}/media`, { media_type: "CAROUSEL", children: filhos.join(","), caption: p.legenda })).id);
    }
    await aguardarPronto(c, container);
    return String((await graph(c, "POST", `${c.ig}/media_publish`, { creation_id: container })).id);
  } finally {
    // as fotos temporárias da Página só serviam de endereço público
    for (const f of fotos) await graph(c, "DELETE", f).catch(() => {});
  }
}

async function publicarReel(c: Cfg, p: Post): Promise<string> {
  const abs = resolverDentro(p.arquivos[0]);
  if (!abs) throw new ErroMeta("vídeo fora do Social-Midia");
  const ini = await graph(c, "POST", `${c.ig}/media`, { media_type: "REELS", upload_type: "resumable", caption: p.legenda, share_to_feed: "true" });
  const container = String(ini.id);
  const dados = fs.readFileSync(abs);
  const up = await net.fetch(String(ini.uri ?? `https://rupload.facebook.com/ig-api-upload/${c.versao}/${container}`), {
    method: "POST",
    headers: { Authorization: `OAuth ${c.token}`, offset: "0", file_size: String(dados.length) },
    body: new Uint8Array(dados),
  });
  if (!up.ok) throw new ErroMeta(`envio do vídeo falhou (${up.status})`);
  await aguardarPronto(c, container, 600000);
  return String((await graph(c, "POST", `${c.ig}/media_publish`, { creation_id: container })).id);
}

const emAndamento = new Set<string>();

export async function publicar(id: string): Promise<{ ok: boolean; erro?: string; link?: string }> {
  const c = cfg();
  if (!c) return { ok: false, erro: `Falta no .env: ${faltando().join(", ")}` };
  const p = lerAgenda().posts.find((x) => x.id === id);
  if (!p) return { ok: false, erro: "post não encontrado" };
  if (p.status === "publicado") return { ok: false, erro: "esse post já foi publicado" };
  if (emAndamento.has(id)) return { ok: false, erro: "já está publicando" };
  emAndamento.add(id);
  atualizarPost(id, { status: "publicando", erro: undefined });
  try {
    let midia: string;
    if (p.formato === "reel") midia = await publicarReel(c, p);
    else {
      try {
        midia = await publicarImagens(c, p, false);
      } catch (e) {
        // proporção recusada (3:4 fora do que a API aceita): tenta de novo com recorte 4:5 no centro
        if (!/aspect|propor/i.test((e as Error).message)) throw e;
        midia = await publicarImagens(c, p, true);
      }
    }
    const info = await graph(c, "GET", midia, { fields: "permalink" }).catch(() => ({ permalink: undefined }));
    const link = info.permalink as string | undefined;
    atualizarPost(id, { status: "publicado", publicadoEm: new Date().toISOString(), idMeta: midia, link, erro: undefined });
    return { ok: true, link };
  } catch (e) {
    const erro = (e as Error).message;
    atualizarPost(id, { status: "erro", erro });
    return { ok: false, erro };
  } finally {
    emAndamento.delete(id);
  }
}

// ---------- rodada automática (RF-84): só com a publicação automática ligada e o app aberto
export const ATRASO_MAXIMO = 6 * 3600 * 1000; // passou de 6 h com o app fechado: não publica sozinho (vira erro)

export function iniciarRodada(ligada: () => boolean, aviso: (t: string) => void): () => void {
  const rodar = async () => {
    if (!ligada() || !cfg()) return;
    const agora = Date.now();
    for (const p of lerAgenda().posts) {
      if (p.status !== "agendado") continue;
      const t = new Date(p.quando).getTime();
      if (t > agora) continue;
      if (agora - t > ATRASO_MAXIMO) {
        atualizarPost(p.id, { status: "erro", erro: "passou da hora com o app fechado; confira e publique na mão" });
        continue;
      }
      const r = await publicar(p.id);
      aviso(r.ok ? "Post publicado no Instagram" : `Falhou ao publicar: ${r.erro}`);
    }
  };
  const t = setInterval(rodar, 60000);
  setTimeout(rodar, 8000);
  return () => clearInterval(t);
}
