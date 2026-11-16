// Adicionar fotos do Daniel (RF-122, RF-123): copia para <Social-Midia>/fotos minhas/ e converte HEIC (iPhone) para JPG.
// Nunca apaga nem move a origem; o HEIC original continua junto do JPG convertido.
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { lerConfig } from "./config";

const ACEITOS = /\.(png|jpe?g|webp|gif|heic|heif|mp4|mov)$/i;
const HEIC = /\.(heic|heif)$/i;
export const PASTA_FOTOS = "fotos minhas";

const pasta = () => {
  const p = path.join(lerConfig().pastaSocialMidia, PASTA_FOTOS);
  fs.mkdirSync(p, { recursive: true });
  return p;
};

function nomeLivre(dir: string, nome: string) {
  const ext = path.extname(nome);
  const base = path.basename(nome, ext);
  let n = nome;
  for (let i = 2; fs.existsSync(path.join(dir, n)); i++) n = `${base}-${i}${ext}`;
  return path.join(dir, n);
}

// HEIC → JPG com o pillow-heif do Python (o mesmo que o Social-Midia já usa), girando conforme o EXIF
const CONVERSOR = [
  "import sys",
  "from PIL import Image, ImageOps",
  "import pillow_heif",
  "pillow_heif.register_heif_opener()",
  "im = ImageOps.exif_transpose(Image.open(sys.argv[1])).convert('RGB')",
  "im.save(sys.argv[2], 'JPEG', quality=92)",
].join("\n");

function converterHeic(origem: string, destino: string): Promise<boolean> {
  return new Promise((ok) => {
    execFile("python", ["-c", CONVERSOR, origem, destino], { timeout: 60000, windowsHide: true }, (erro) => ok(!erro && fs.existsSync(destino)));
  });
}

export type ResultadoImportar = { adicionadas: string[]; convertidas: number; ignoradas: string[]; erros: string[] };

export async function adicionarFotos(origens: string[]): Promise<ResultadoImportar> {
  const dir = pasta();
  const r: ResultadoImportar = { adicionadas: [], convertidas: 0, ignoradas: [], erros: [] };
  for (const o of origens) {
    if (!ACEITOS.test(o) || !fs.existsSync(o)) {
      r.ignoradas.push(path.basename(o));
      continue;
    }
    const destino = nomeLivre(dir, path.basename(o));
    fs.copyFileSync(o, destino);
    r.adicionadas.push(`${PASTA_FOTOS}/${path.basename(destino)}`);
    if (HEIC.test(destino)) {
      const jpg = nomeLivre(dir, path.basename(destino).replace(HEIC, ".jpg"));
      if (await converterHeic(destino, jpg)) r.convertidas++;
      else r.erros.push(`não consegui converter ${path.basename(o)}`);
    }
  }
  return r;
}

// converte os HEIC que já estão em fotos minhas/ e ainda não têm JPG ao lado
export async function converterHeicPendentes(): Promise<{ convertidas: number; erros: string[] }> {
  const dir = pasta();
  const r = { convertidas: 0, erros: [] as string[] };
  for (const n of fs.readdirSync(dir).filter((x) => HEIC.test(x))) {
    const jpg = path.join(dir, n.replace(HEIC, ".jpg"));
    if (fs.existsSync(jpg)) continue;
    if (await converterHeic(path.join(dir, n), jpg)) r.convertidas++;
    else r.erros.push(n);
  }
  return r;
}
