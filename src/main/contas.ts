// Contas (E-07, RF-150 a RF-156): lê <Social-Midia>/contas/<conta>/ e devolve a árvore de cada conta
// (pastas de grupo → projetos → peças do 3-final), com o status de cada peça tirado da agenda.
// O app só cria conta nova (pasta + conta.json); mover e apagar continua sendo do Claude (RN-01).
import fs from "node:fs";
import path from "node:path";
import { lerAgenda } from "./agenda";
import { lerConfig } from "./config";
import { type Item, lerPasta } from "./galeria";

export type StatusPeca = "pronto" | "agendado" | "postado";
export type Peca = Item & { status: StatusPeca; quando?: string };
export type ProjetoConta = { tipo: "projeto"; rel: string; nome: string; data: string; pecas: Peca[]; ordem: number };
export type PastaConta = { tipo: "pasta"; rel: string; nome: string; filhos: Nodo[] };
export type Nodo = ProjetoConta | PastaConta;
export type Contagem = { fazendo: number; pronto: number; agendado: number; postado: number };
export type Conta = {
  id: string;
  nome: string;
  usuario: string;
  descricao: string;
  cor: string;
  ordem: number;
  tipo: string; // "" ou "cortes"
  filhos: Nodo[];
  contagem: Contagem;
};
export type NovaConta = { nome: string; usuario?: string; descricao?: string; cor?: string };

export const PASTA_CONTAS = "contas";
const PASTAS_PROJETO = ["1-brutos", "2-trabalho", "3-final"];
const MINUSCULAS = new Set(["and", "e", "de", "da", "do", "das", "dos", "of", "the", "a", "o"]);
const COR = /^#[0-9a-f]{6}$/i;
const ACENTOS: Record<string, string> = { episodio: "episódio", serie: "série", series: "séries", video: "vídeo", videos: "vídeos", carrosseis: "carrosséis", gratis: "grátis", opinioes: "opiniões", automacao: "automação", aprovacao: "aprovação", cardapios: "cardápios" };

const relDe = (raiz: string, abs: string) => path.relative(raiz, abs).split(path.sep).join("/");
const lerJson = <T>(p: string): T | null => {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8")) as T;
  } catch {
    return null;
  }
};

export const slug = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

// "rick-and-morty" → "Rick and Morty", "temporada-09" → "Temporada 09"
export function nomeBonito(pasta: string) {
  return pasta
    .replace(/[-_]+/g, " ")
    .trim()
    .split(" ")
    .map((w) => ACENTOS[w.toLowerCase()] ?? w)
    .map((w, i) => (i > 0 && MINUSCULAS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

const ehProjeto = (dir: string) => PASTAS_PROJETO.some((p) => fs.existsSync(path.join(dir, p)));
const subpastas = (dir: string) => {
  try {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .filter((e) => e.isDirectory() && !e.name.startsWith("."))
      .map((e) => e.name);
  } catch {
    return [];
  }
};

// status de cada arquivo pela agenda: publicado → postado; agendado/publicando/erro → agendado; rascunho → pronto
function mapaAgenda() {
  const mapa = new Map<string, { status: StatusPeca; quando: string }>();
  for (const p of lerAgenda().posts) {
    const status: StatusPeca = p.status === "publicado" ? "postado" : p.status === "rascunho" ? "pronto" : "agendado";
    for (const a of p.arquivos) {
      const atual = mapa.get(a);
      if (!atual || (atual.status !== "postado" && status === "postado") || (atual.status === "pronto" && status === "agendado")) mapa.set(a, { status, quando: p.quando });
    }
  }
  return mapa;
}

function lerProjeto(raiz: string, dir: string, agenda: ReturnType<typeof mapaAgenda>): ProjetoConta {
  const rel = relDe(raiz, dir);
  const itens: Item[] = [];
  lerPasta(raiz, path.join(dir, "3-final"), rel, itens);
  const pecas: Peca[] = itens
    .filter((i) => i.tipo !== "folha")
    .map((i) => {
      const arqs = i.laminas ?? [i.rel];
      const achado = arqs.map((a) => agenda.get(a)).find(Boolean);
      return { ...i, status: achado?.status ?? "pronto", quando: achado?.quando };
    })
    .sort((a, b) => a.rel.localeCompare(b.rel, "pt-BR", { numeric: true }));
  const base = path.basename(dir);
  const m = base.match(/^(\d{4})-(\d{2})-(\d{2})_(.+)$/);
  let ordem = 0;
  try {
    ordem = fs.statSync(dir).mtimeMs;
  } catch {
    /* sem data */
  }
  if (m) ordem = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
  return { tipo: "projeto", rel, nome: nomeBonito(m ? m[4] : base), data: m ? `${m[3]}/${m[2]}/${m[1]}` : "", pecas, ordem };
}

function lerNodos(raiz: string, dir: string, agenda: ReturnType<typeof mapaAgenda>, nivel = 0): Nodo[] {
  const nodos: Nodo[] = [];
  for (const nome of subpastas(dir)) {
    const abs = path.join(dir, nome);
    if (ehProjeto(abs)) nodos.push(lerProjeto(raiz, abs, agenda));
    else if (nivel < 4) nodos.push({ tipo: "pasta", rel: relDe(raiz, abs), nome: nomeBonito(nome), filhos: lerNodos(raiz, abs, agenda, nivel + 1) });
  }
  // pastas em ordem de nome (Temporada 01, 02…); projetos do mais novo pro mais antigo, a não ser episódios (em ordem)
  return nodos.sort((a, b) => {
    if (a.tipo !== b.tipo) return a.tipo === "pasta" ? -1 : 1;
    if (a.tipo === "projeto" && b.tipo === "projeto" && !/episodio-/.test(a.rel)) return b.ordem - a.ordem;
    return a.rel.localeCompare(b.rel, "pt-BR", { numeric: true });
  });
}

export const projetosDe = (nodos: Nodo[]): ProjetoConta[] => nodos.flatMap((n) => (n.tipo === "projeto" ? [n] : projetosDe(n.filhos)));

function contar(nodos: Nodo[]): Contagem {
  const c: Contagem = { fazendo: 0, pronto: 0, agendado: 0, postado: 0 };
  for (const p of projetosDe(nodos)) {
    if (!p.pecas.length) c.fazendo++;
    for (const x of p.pecas) c[x.status]++;
  }
  return c;
}

export function listarContas(): Conta[] {
  const raiz = lerConfig().pastaSocialMidia;
  const base = path.join(raiz, PASTA_CONTAS);
  const agenda = mapaAgenda();
  const contas: Conta[] = [];
  for (const id of subpastas(base)) {
    const dir = path.join(base, id);
    const info = lerJson<Partial<Conta>>(path.join(dir, "conta.json")) ?? {};
    const filhos = lerNodos(raiz, dir, agenda);
    contas.push({
      id,
      nome: String(info.nome || nomeBonito(id.replace(/^_/, ""))),
      usuario: String(info.usuario ?? "").replace(/^@/, ""),
      descricao: String(info.descricao ?? ""),
      cor: COR.test(String(info.cor)) ? String(info.cor) : "#d97757",
      ordem: Number(info.ordem) || 50,
      tipo: String(info.tipo ?? ""),
      filhos,
      contagem: contar(filhos),
    });
  }
  return contas.sort((a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome, "pt-BR"));
}

// conta nova: cria a pasta e o conta.json (nunca sobrescreve uma que já existe)
export function criarConta(n: NovaConta): { ok: true; id: string } | { ok: false; erros: string[] } {
  const erros: string[] = [];
  const nome = String(n.nome ?? "").trim().slice(0, 60);
  const id = slug(nome);
  const usuario = String(n.usuario ?? "").trim().replace(/^@/, "").slice(0, 30);
  const cor = String(n.cor || "#d97757");
  if (!nome || !id) erros.push("Dê um nome pra conta");
  if (usuario && !/^[\w.]+$/.test(usuario)) erros.push("O @ só aceita letras, números, ponto e _");
  if (!COR.test(cor)) erros.push("Cor inválida");
  const base = path.join(lerConfig().pastaSocialMidia, PASTA_CONTAS);
  const dir = path.join(base, id);
  if (id && fs.existsSync(dir)) erros.push("Já existe uma conta com esse nome");
  if (erros.length) return { ok: false, erros };
  const ordem = Math.max(0, ...listarContas().filter((c) => c.ordem < 99).map((c) => c.ordem)) + 1;
  fs.mkdirSync(dir, { recursive: true });
  const conta = { nome, usuario, descricao: String(n.descricao ?? "").trim().slice(0, 200), cor, ordem };
  fs.writeFileSync(path.join(dir, "conta.json"), JSON.stringify(conta, null, 1) + "\n", "utf-8");
  return { ok: true, id };
}
