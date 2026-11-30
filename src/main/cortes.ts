// Filmes e Séries (RF-140 a RF-144, E-06): lê os episódios cortados nas contas do Social-Midia
// (contas/<conta>/<série>/temporada-NN/episodio-NN/, E-07): todo projeto com 1-brutos/episodio.json.
// Quem prepara, escolhe os momentos e renderiza é o Claude Code com a skill /cortes; o app só lê e mostra.
import fs from "node:fs";
import path from "node:path";
import { lerConfig } from "./config";
import { listarContas, projetosDe } from "./contas";

export type Etapa = "preparando" | "pronto-para-escolher" | "roteiro" | "renderizando" | "pronto";
export type ParteCorte = { n: number; rel: string | null; duracao?: number };
export type EpisodioCorte = {
  pasta: string; // caminho relativo ao Social-Midia (vai nos pedidos /cortes)
  conta: string;
  id: string;
  serie: string;
  temporada: number;
  episodio: number;
  titulo: string;
  etapa: Etapa;
  partes: ParteCorte[];
  data: number;
};

const relDe = (raiz: string, abs: string) => path.relative(raiz, abs).split(path.sep).join("/");
const lerJson = <T>(p: string): T | null => {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8")) as T;
  } catch {
    return null;
  }
};

export function listarCortes(): EpisodioCorte[] {
  const raiz = lerConfig().pastaSocialMidia;
  const pastas = listarContas().flatMap((c) => projetosDe(c.filhos).map((p) => ({ rel: p.rel, conta: c.nome })));
  const saida: EpisodioCorte[] = [];
  for (const { rel: p, conta } of pastas) {
    const dir = path.join(raiz, p);
    const info = lerJson<{ id: string; serie: string; temporada: number; episodio: number; titulo?: string }>(path.join(dir, "1-brutos", "episodio.json"));
    if (!info) continue;
    const roteiro = lerJson<{ partes?: unknown[] }>(path.join(dir, "2-trabalho", "roteiro.json"));
    const total = Math.max(3, roteiro?.partes?.length ?? 0);
    const partes: ParteCorte[] = [];
    for (let n = 1; n <= total; n++) {
      const abs = path.join(dir, "3-final", `parte-${n}.mp4`);
      partes.push({ n, rel: fs.existsSync(abs) ? relDe(raiz, abs) : null });
    }
    const prontas = partes.filter((x) => x.rel).length;
    const temTranscricao = fs.existsSync(path.join(dir, "2-trabalho", "transcricao.txt"));
    const etapa: Etapa = prontas === total ? "pronto" : prontas > 0 ? "renderizando" : roteiro ? "roteiro" : temTranscricao ? "pronto-para-escolher" : "preparando";
    let data = 0;
    try {
      data = fs.statSync(dir).mtimeMs;
    } catch {
      /* sem data */
    }
    saida.push({ pasta: p, conta, id: info.id, serie: info.serie, temporada: info.temporada, episodio: info.episodio, titulo: info.titulo ?? "", etapa, partes, data });
  }
  return saida.sort((a, b) => a.serie.localeCompare(b.serie) || b.temporada - a.temporada || b.episodio - a.episodio);
}

// palpite de série, temporada e episódio pelo nome do arquivo e das pastas (ex.: rick-and-morty/temporada-9/Ep-01.mp4, Serie.S09E01.mkv)
export function palpiteEpisodio(caminho: string) {
  const partes = caminho.split(/[\\/]/);
  const nome = partes[partes.length - 1].replace(/\.[^.]+$/, "");
  const se = nome.match(/s(\d{1,2})\s*e(\d{1,3})/i) ?? nome.match(/(\d{1,2})x(\d{1,3})/);
  let temporada = se ? Number(se[1]) : 0;
  let episodio = se ? Number(se[2]) : 0;
  let serie = se ? nome.slice(0, se.index).replace(/[._-]+/g, " ").trim() : "";
  if (!temporada) {
    const pastaTemp = partes[partes.length - 2] ?? "";
    const t = pastaTemp.match(/(?:temporada|season|t|s)[\s._-]*(\d{1,2})/i);
    if (t) {
      temporada = Number(t[1]);
      serie = serie || (partes[partes.length - 3] ?? "").replace(/[._-]+/g, " ");
    }
  }
  if (!episodio) {
    const e = nome.match(/(?:ep|episodio|episode|e)[\s._-]*(\d{1,3})/i) ?? nome.match(/(\d{1,3})$/);
    if (e) episodio = Number(e[1]);
  }
  serie = serie.replace(/\b\w/g, (c) => c.toUpperCase()).replace(/\bAnd\b/g, "and");
  return { serie, temporada: temporada || 1, episodio: episodio || 1 };
}

const VIDEO = /\.(mp4|mkv|avi|mov|m4v|webm)$/i;
export const ehVideo = (p: string) => VIDEO.test(p) && fs.existsSync(p);
