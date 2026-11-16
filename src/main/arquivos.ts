// Protocolo estudio:// — serve à tela só arquivos de dentro da pasta do Social-Midia, mais miniaturas em cache.
//   estudio://arquivo/<caminho relativo codificado>   arquivo original (imagem, vídeo)
//   estudio://mini/<caminho relativo codificado>?w=360 miniatura JPEG (cache em <userData>/miniaturas)
import { app, nativeImage, net, protocol } from "electron";
import crypto from "node:crypto";
import fs from "node:fs";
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

function miniatura(abs: string, largura: number): { buf: Buffer; png: boolean } | null {
  const st = fs.statSync(abs);
  const png = /\.png$/i.test(abs); // PNG mantém a transparência (recortes)
  const chave = crypto.createHash("sha1").update(`${abs}|${st.mtimeMs}|${largura}`).digest("hex");
  const cache = path.join(pastaMini(), `${chave}.${png ? "png" : "jpg"}`);
  if (fs.existsSync(cache)) return { buf: fs.readFileSync(cache), png };
  const img = nativeImage.createFromPath(abs);
  if (img.isEmpty()) return null;
  const { width } = img.getSize();
  const menor = width > largura ? img.resize({ width: largura, quality: "good" }) : img;
  const buf = png ? menor.toPNG() : menor.toJPEG(84);
  fs.writeFileSync(cache, buf);
  return { buf, png };
}

export function tratarProtocolo() {
  protocol.handle("estudio", async (req) => {
    const u = new URL(req.url);
    const rel = decodeURIComponent(u.pathname.replace(/^\//, ""));
    const abs = resolverDentro(rel);
    if (!abs || !fs.existsSync(abs)) return new Response("não encontrado", { status: 404 });
    if (u.hostname === "mini") {
      const m = miniatura(abs, Math.min(Number(u.searchParams.get("w") ?? 360), 1600));
      if (m) return new Response(new Uint8Array(m.buf), { headers: { "content-type": m.png ? "image/png" : "image/jpeg", "cache-control": "max-age=31536000" } });
    }
    // repassa só o Range (vídeo pulando para frente); os outros cabeçalhos não interessam a um arquivo local
    const range = req.headers.get("range");
    return net.fetch(pathToFileURL(abs).toString(), range ? { headers: { range } } : {});
  });
}
