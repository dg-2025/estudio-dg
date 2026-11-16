// Anexos: imagens que o Daniel manda para o Claude (arrastadas ou coladas).
// Ficam em <Social-Midia>/.estudio/anexos/ (fora do git). O app nunca apaga nem move nada do Social-Midia (RN-01).
import fs from "node:fs";
import path from "node:path";

const IMAGEM = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"]);

const carimbo = () => {
  const d = new Date();
  const z = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`;
};

function pastaAnexos(base: string) {
  const p = path.join(base, ".estudio", "anexos");
  fs.mkdirSync(p, { recursive: true });
  return p;
}

function nomeLivre(pasta: string, ext: string) {
  const base = carimbo();
  let nome = `${base}${ext}`;
  for (let i = 2; fs.existsSync(path.join(pasta, nome)); i++) nome = `${base}-${i}${ext}`;
  return path.join(pasta, nome);
}

// imagem colada: chega como bytes
export function salvarBytes(base: string, bytes: Uint8Array, tipo: string): string {
  const ext = tipo.includes("jpeg") ? ".jpg" : tipo.includes("webp") ? ".webp" : tipo.includes("gif") ? ".gif" : ".png";
  const destino = nomeLivre(pastaAnexos(base), ext);
  fs.writeFileSync(destino, bytes);
  return destino;
}

// arquivo arrastado: imagem é copiada para anexos; outro tipo de arquivo vai com o caminho original, sem copiar
export function anexarArquivo(base: string, origem: string): string {
  const ext = path.extname(origem).toLowerCase();
  if (!IMAGEM.has(ext)) return origem;
  const destino = nomeLivre(pastaAnexos(base), ext);
  fs.copyFileSync(origem, destino);
  return destino;
}
