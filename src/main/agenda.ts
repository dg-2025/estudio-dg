// Agenda de postagens (RF-60 a RF-65). Fica em <Social-Midia>/agenda/agenda.json para o Claude também poder
// agendar pelo terminal (é só editar o arquivo; o app percebe e atualiza o calendário).
import fs from "node:fs";
import path from "node:path";
import { resolverDentro } from "./arquivos";
import { lerConfig } from "./config";

export type Formato = "post" | "carrossel" | "reel";
export type StatusPost = "rascunho" | "agendado" | "publicando" | "publicado" | "erro";
export type Post = {
  id: string;
  quando: string; // "AAAA-MM-DDTHH:mm" no horário local
  rede: "instagram";
  formato: Formato;
  arquivos: string[]; // caminhos relativos ao Social-Midia (carrossel: lâminas em ordem; reel: o vídeo)
  capa?: string; // reel: imagem de capa (opcional)
  legenda: string;
  status: StatusPost;
  erro?: string;
  publicadoEm?: string;
  idMeta?: string;
  link?: string;
};
export type Agenda = { versao: 1; posts: Post[] };

const FORMATOS: Formato[] = ["post", "carrossel", "reel"];
const STATUS: StatusPost[] = ["rascunho", "agendado", "publicando", "publicado", "erro"];
export const LIMITE_LEGENDA = 2200; // limite do Instagram
export const LIMITE_HASHTAGS = 30;

const arquivo = () => path.join(lerConfig().pastaSocialMidia, "agenda", "agenda.json");

export function lerAgenda(): Agenda {
  try {
    const a = JSON.parse(fs.readFileSync(arquivo(), "utf-8")) as Agenda;
    return { versao: 1, posts: Array.isArray(a.posts) ? a.posts : [] };
  } catch {
    return { versao: 1, posts: [] };
  }
}

function gravar(a: Agenda) {
  fs.mkdirSync(path.dirname(arquivo()), { recursive: true });
  a.posts.sort((x, y) => x.quando.localeCompare(y.quando));
  fs.writeFileSync(arquivo(), JSON.stringify(a, null, 2) + "\n", "utf-8");
}

// confere um post antes de gravar; devolve a lista de problemas (vazia = ok)
export function validar(p: Partial<Post>): string[] {
  const erros: string[] = [];
  if (!p.quando || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(p.quando) || isNaN(new Date(p.quando).getTime())) erros.push("data e hora inválidas");
  if (!p.formato || !FORMATOS.includes(p.formato)) erros.push("formato inválido");
  if (!p.status || !STATUS.includes(p.status)) erros.push("status inválido");
  if (!Array.isArray(p.arquivos) || !p.arquivos.length) erros.push("escolha o conteúdo do post");
  else if (p.arquivos.some((r) => typeof r !== "string" || !resolverDentro(r) || !fs.existsSync(resolverDentro(r)!))) erros.push("algum arquivo do post não existe");
  if (p.formato === "carrossel" && (p.arquivos?.length ?? 0) > 10) erros.push("carrossel tem no máximo 10 lâminas");
  if (p.formato === "reel" && p.arquivos?.length !== 1) erros.push("reel tem um vídeo só");
  if (typeof p.legenda !== "string" || p.legenda.length > LIMITE_LEGENDA) erros.push(`legenda passa de ${LIMITE_LEGENDA} caracteres`);
  if ((p.legenda?.match(/#[\p{L}\d_]+/gu)?.length ?? 0) > LIMITE_HASHTAGS) erros.push(`mais de ${LIMITE_HASHTAGS} hashtags`);
  return erros;
}

export function salvarPost(p: Post): { ok: true; post: Post } | { ok: false; erros: string[] } {
  const post: Post = { ...p, rede: "instagram", id: p.id || `p-${Date.now().toString(36)}`, legenda: p.legenda ?? "" };
  const erros = validar(post);
  if (erros.length) return { ok: false, erros };
  const a = lerAgenda();
  const i = a.posts.findIndex((x) => x.id === post.id);
  if (i >= 0) a.posts[i] = post;
  else a.posts.push(post);
  gravar(a);
  return { ok: true, post };
}

export function atualizarPost(id: string, mudar: Partial<Post>) {
  const a = lerAgenda();
  const p = a.posts.find((x) => x.id === id);
  if (!p) return;
  Object.assign(p, mudar);
  gravar(a);
}

// tirar um post da agenda (ação do Daniel, com confirmação na tela); não apaga o conteúdo do post
export function removerPost(id: string) {
  const a = lerAgenda();
  a.posts = a.posts.filter((x) => x.id !== id);
  gravar(a);
}

export function vigiarAgenda(aoMudar: () => void): () => void {
  const pasta = path.dirname(arquivo());
  fs.mkdirSync(pasta, { recursive: true });
  let t: NodeJS.Timeout | undefined;
  try {
    const w = fs.watch(pasta, () => {
      clearTimeout(t);
      t = setTimeout(aoMudar, 400);
    });
    return () => w.close();
  } catch {
    return () => {};
  }
}
