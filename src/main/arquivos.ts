// Protocolo estudio:// — serve à tela só arquivos de dentro da pasta do Social-Midia, mais miniaturas em cache.
//   estudio://arquivo/<caminho relativo codificado>   arquivo original (imagem, vídeo)
//   estudio://mini/<caminho relativo codificado>?w=360 miniatura (JPEG; PNG mantém transparência; vídeo vira um quadro, D-08)
import { app, nativeImage, net, protocol } from "electron";
import { execFile } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { lerConfig } from "./config";

export function registrarEsquema() {
  protocol.registerSchemesAsPrivileged([{ scheme: "estudio", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
}

// caminho absoluto seguro: precisa ficar dentro da raiz do Social-Midia
export function resolverDentro(rel: string): string | null {
  const raiz = path.resolve(lerConfig().pastaSocialMidia);
  const abs = path.resolve(raiz, rel);
  return abs === raiz || abs.startsWith(raiz + path.sep) ? abs : null;
}

const pastaMini = () => {
  const p = path.join(app.getPath("userData"), "miniaturas");
  fs.mkdirSync(p, { recursive: true });
  return p;
};

// ffmpeg: o do PATH ou o que o Social-Midia já usa (ffmpegio)
let ffmpegCache: string | null | undefined;
export function ffmpeg(): string | null {
  if (ffmpegCache !== undefined) return ffmpegCache;
  const candidatos = [
    path.join(os.homedir(), "AppData", "Local", "ffmpegio", "ffmpeg-downloader", "ffmpeg", "bin", "ffmpeg.exe"),
    ...(process.env.PATH ?? "").split(path.delimiter).map((d) => path.join(d, "ffmpeg.exe")),
  ];
  ffmpegCache = candidatos.find((c) => fs.existsSync(c)) ?? null;
  return ffmpegCache;
}

const VIDEO = /\.(mp4|mov|webm)$/i;
const fila = new Map<string, Promise<Buffer | null>>(); // não tira o mesmo quadro duas vezes ao mesmo tempo

function quadroDoVideo(abs: string, largura: number, cache: string): Promise<Buffer | null> {
  const ff = ffmpeg();
  if (!ff) return Promise.resolve(null);
  if (fila.has(cache)) return fila.get(cache)!;
  const p = new Promise<Buffer | null>((ok) => {
    execFile(ff, ["-v", "error", "-y", "-ss", "1", "-i", abs, "-frames:v", "1", "-vf", `scale=${largura}:-2`, "-q:v", "4", cache], { timeout: 20000, windowsHide: true }, (erro) => {
      fila.delete(cache);
      ok(!erro && fs.existsSync(cache) ? fs.readFileSync(cache) : null);
    });
  });
  fila.set(cache, p);
  return p;
}

async function miniatura(abs: string, largura: number): Promise<{ buf: Buffer; tipo: string } | null> {
  const st = fs.statSync(abs);
  const video = VIDEO.test(abs);
  const png = !video && /\.png$/i.test(abs); // PNG mantém a transparência (recortes)
  const chave = crypto.createHash("sha1").update(`${abs}|${st.mtimeMs}|${largura}`).digest("hex");
  const cache = path.join(pastaMini(), `${chave}.${png ? "png" : "jpg"}`);
  const tipo = png ? "image/png" : "image/jpeg";
  if (fs.existsSync(cache)) return { buf: fs.readFileSync(cache), tipo };
  if (video) {
    const buf = await quadroDoVideo(abs, largura, cache);
    return buf ? { buf, tipo } : null;
  }
  const img = nativeImage.createFromPath(abs);
  if (img.isEmpty()) return null;
  const { width } = img.getSize();
  const menor = width > largura ? img.resize({ width: largura, quality: "good" }) : img;
  const buf = png ? menor.toPNG() : menor.toJPEG(84);
  fs.writeFileSync(cache, buf);
  return { buf, tipo };
}

export function tratarProtocolo() {
  protocol.handle("estudio", async (req) => {
    const u = new URL(req.url);
    const rel = decodeURIComponent(u.pathname.replace(/^\//, ""));
    const abs = resolverDentro(rel);
    if (!abs || !fs.existsSync(abs)) return new Response("não encontrado", { status: 404 });
    if (u.hostname === "mini") {
      const m = await miniatura(abs, Math.min(Number(u.searchParams.get("w") ?? 360), 1600));
      if (m) return new Response(new Uint8Array(m.buf), { headers: { "content-type": m.tipo, "cache-control": "max-age=31536000" } });
      if (VIDEO.test(abs)) return new Response("sem quadro", { status: 404 });
    }
    // repassa só o Range (vídeo pulando para frente); os outros cabeçalhos não interessam a um arquivo local
    const range = req.headers.get("range");
    return net.fetch(pathToFileURL(abs).toString(), range ? { headers: { range } } : {});
  });
}
