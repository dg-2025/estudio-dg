// Ponte entre a tela e o Node: só estas funções existem do lado da tela (RNF-01).
import { contextBridge, ipcRenderer, webUtils } from "electron";
import type { Agenda, Post } from "../main/agenda";
import type { Item, Projeto } from "../main/galeria";
import type { Secao } from "../main/biblioteca";
import type { ResultadoImportar } from "../main/importar";
import type { Resultado } from "../main/pixabay";
import type { Perfil } from "../main/perfil";
import type { StatusPalco } from "../main/palco";
import type { Efeito, Preset, PresetVideo } from "../main/presets";
import type { Status } from "../main/servicos";
import type { EpisodioCorte } from "../main/cortes";
import type { Conta, Nodo, NovaConta, Peca, ProjetoConta, StatusPeca } from "../main/contas";

export type { Conta, Nodo, NovaConta, Peca, ProjetoConta, StatusPeca, EpisodioCorte, Agenda, Efeito, PresetVideo, StatusPalco, Item, Perfil, Post, Preset, Projeto, Resultado, Secao, Status };

export type PalpiteEpisodio = { caminho: string; serie: string; temporada: number; episodio: number };
export type InfoPasta = { pastaSocialMidia: string; existe: boolean };

const api = {
  terminal: {
    iniciar: (cols: number, linhas: number) => ipcRenderer.invoke("terminal:iniciar", cols, linhas) as Promise<{ pasta: string; existe: boolean }>,
    escrever: (d: string) => ipcRenderer.send("terminal:escrever", d),
    redimensionar: (c: number, l: number) => ipcRenderer.send("terminal:redimensionar", c, l),
    aoReceber: (fn: (d: string) => void) => {
      const h = (_e: unknown, d: string) => fn(d);
      ipcRenderer.on("terminal:dados", h);
      return () => ipcRenderer.removeListener("terminal:dados", h);
    },
    aoSair: (fn: (codigo: number) => void) => {
      const h = (_e: unknown, c: number) => fn(c);
      ipcRenderer.on("terminal:saiu", h);
      return () => ipcRenderer.removeListener("terminal:saiu", h);
    },
  },
  anexo: {
    bytes: (bytes: Uint8Array, tipo: string) => ipcRenderer.invoke("anexo:bytes", bytes, tipo) as Promise<string>,
    arquivo: (f: File) => ipcRenderer.invoke("anexo:arquivo", webUtils.getPathForFile(f)) as Promise<string>,
  },
  config: {
    ler: () => ipcRenderer.invoke("config:ler") as Promise<InfoPasta>,
    escolherPasta: () => ipcRenderer.invoke("config:escolherPasta") as Promise<InfoPasta | null>,
  },
  galeria: {
    listar: () => ipcRenderer.invoke("galeria:listar") as Promise<Projeto[]>,
    escolherEAdicionar: () => ipcRenderer.invoke("galeria:escolherEAdicionar") as Promise<ResultadoImportar | null>,
    adicionarArquivos: (fs: File[]) => ipcRenderer.invoke("galeria:adicionar", fs.map((f) => webUtils.getPathForFile(f))) as Promise<ResultadoImportar>,
    converterHeic: () => ipcRenderer.invoke("galeria:converterHeic") as Promise<{ convertidas: number; erros: string[] }>,
    aoMudar: (fn: () => void) => {
      const h = () => fn();
      ipcRenderer.on("galeria:mudou", h);
      return () => ipcRenderer.removeListener("galeria:mudou", h);
    },
  },
  contas: {
    listar: () => ipcRenderer.invoke("contas:listar") as Promise<Conta[]>,
    criar: (n: NovaConta) => ipcRenderer.invoke("contas:criar", n) as Promise<{ ok: true; id: string } | { ok: false; erros: string[] }>,
  },
  presets: { listar: () => ipcRenderer.invoke("presets:listar") as Promise<Preset[]> },
  efeitos: { listar: () => ipcRenderer.invoke("efeitos:listar") as Promise<Efeito[]> },
  presetsVideo: { listar: () => ipcRenderer.invoke("presets:video") as Promise<PresetVideo[]> },
  palco: { ligar: () => ipcRenderer.invoke("palco:ligar") as Promise<StatusPalco> },
  cortes: {
    listar: () => ipcRenderer.invoke("cortes:listar") as Promise<EpisodioCorte[]>,
    palpite: (f: File) => ipcRenderer.invoke("cortes:palpite", webUtils.getPathForFile(f)) as Promise<PalpiteEpisodio | null>,
    escolher: () => ipcRenderer.invoke("cortes:escolher") as Promise<PalpiteEpisodio | null>,
  },
  biblioteca: { listar: () => ipcRenderer.invoke("biblioteca:listar") as Promise<Secao[]> },
  pixabay: {
    temChave: () => ipcRenderer.invoke("pixabay:temChave") as Promise<boolean>,
    buscar: (termo: string, tipo: "foto" | "video", pagina = 1) => ipcRenderer.invoke("pixabay:buscar", termo, tipo, pagina) as Promise<{ total: number; itens: Resultado[]; erro?: string }>,
    baixar: (r: Resultado, termo: string) => ipcRenderer.invoke("pixabay:baixar", r, termo) as Promise<{ rel: string } | { erro: string }>,
  },
  agenda: {
    ler: () => ipcRenderer.invoke("agenda:ler") as Promise<Agenda>,
    salvar: (p: Post) => ipcRenderer.invoke("agenda:salvar", p) as Promise<{ ok: true; post: Post } | { ok: false; erros: string[] }>,
    remover: (id: string) => ipcRenderer.invoke("agenda:remover", id) as Promise<void>,
    aoMudar: (fn: () => void) => {
      const h = () => fn();
      ipcRenderer.on("agenda:mudou", h);
      return () => ipcRenderer.removeListener("agenda:mudou", h);
    },
  },
  perfil: {
    ler: () => ipcRenderer.invoke("perfil:ler") as Promise<Perfil>,
    salvar: (p: Partial<Perfil>) => ipcRenderer.invoke("perfil:salvar", p) as Promise<{ ok: true; perfil: Perfil } | { ok: false; erros: string[] }>,
  },
  meta: {
    conta: () => ipcRenderer.invoke("meta:conta") as Promise<{ ok: true; usuario: string; foto?: string; seguidores?: number } | { ok: false; erro: string; faltando: string[] }>,
    publicar: (id: string) => ipcRenderer.invoke("meta:publicar", id) as Promise<{ ok: boolean; erro?: string; link?: string }>,
    automatica: () => ipcRenderer.invoke("meta:automatica") as Promise<boolean>,
    definirAutomatica: (v: boolean) => ipcRenderer.invoke("meta:definirAutomatica", v) as Promise<boolean>,
  },
  aoAviso: (fn: (t: string) => void) => {
    const h = (_e: unknown, t: string) => fn(t);
    ipcRenderer.on("aviso", h);
    return () => ipcRenderer.removeListener("aviso", h);
  },
  servicos: { status: () => ipcRenderer.invoke("servicos:status") as Promise<Status[]> },
  arquivo: {
    mostrar: (rel: string) => ipcRenderer.invoke("arquivo:mostrar", rel) as Promise<void>,
    absoluto: (rel: string) => ipcRenderer.invoke("arquivo:absoluto", rel) as Promise<string | null>,
  },
};

contextBridge.exposeInMainWorld("estudio", api);
export type ApiEstudio = typeof api;
