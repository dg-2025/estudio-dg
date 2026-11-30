// Processo principal: janela, terminal, anexos, galeria, presets e configuração.
// A tela só fala com isto pelo preload (RNF-01).
import { app, BrowserWindow, dialog, ipcMain, shell } from "electron";
import fs from "node:fs";
import path from "node:path";
import { lerAgenda, type Post, removerPost, salvarPost, vigiarAgenda } from "./agenda";
import { anexarArquivo, salvarBytes } from "./anexos";
import { registrarEsquema, resolverDentro, tratarProtocolo } from "./arquivos";
import { lerConfig, pastaExiste, salvarConfig } from "./config";
import { listarBiblioteca } from "./biblioteca";
import { adicionarFotos, converterHeicPendentes } from "./importar";
import { listarGaleria, vigiarProjetos } from "./galeria";
import { baixar, buscar, type Resultado, temChave } from "./pixabay";
import { statusServicos } from "./servicos";
import { conta, iniciarRodada, publicar } from "./meta";
import { lerPerfil, type Perfil, salvarPerfil } from "./perfil";
import { desligarPalco, ligarPalco } from "./palco";
import { listarEfeitos, listarPresets, listarPresetsVideo } from "./presets";
import { ehVideo, listarCortes, palpiteEpisodio } from "./cortes";
import { criarConta, listarContas, type NovaConta } from "./contas";
import { abrirTerminal, type Sessao } from "./terminal";

let janela: BrowserWindow | null = null;
let sessao: Sessao | null = null;
let pararVigia: () => void = () => {};
let pararVigiaAgenda: () => void = () => {};

// teste do colar imagem (CT-04): cola um PNG gerado num canvas no terminal, como um Ctrl+V de print
const TESTE_COLAR = `(async () => {
  const c = document.createElement("canvas"); c.width = 64; c.height = 64;
  const g = c.getContext("2d"); g.fillStyle = "#d97757"; g.fillRect(0, 0, 64, 64);
  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const dt = new DataTransfer(); dt.items.add(new File([blob], "print.png", { type: "image/png" }));
  document.querySelector("#terminal textarea").dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
})()`;

registrarEsquema();
// o nome do app tem acento ("Estúdio") e vai no User-Agent; cabeçalho HTTP só aceita ASCII
app.userAgentFallback = app.userAgentFallback.normalize("NFD").replace(/[^\x20-\x7E]/g, "");

function criarJanela() {
  janela = new BrowserWindow({
    width: 1480,
    height: 920,
    minWidth: 1000,
    minHeight: 640,
    backgroundColor: "#1C1B19",
    titleBarStyle: "hidden",
    titleBarOverlay: { color: "#1C1B19", symbolColor: "#CFC8BA", height: 44 },
    icon: path.join(__dirname, "..", "build", "icone.png"),
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false, // o preload usa webUtils para ler o caminho do arquivo arrastado
      backgroundThrottling: !process.env.ESTUDIO_PRINT, // nos prints automáticos a janela fica atrás e não pode parar de pintar
    },
  });
  janela.loadFile(path.join(__dirname, "renderer", "index.html"));
  // conferência visual: ESTUDIO_PRINT=<arquivo.png> tira um print da janela depois de carregar e fecha;
  // ESTUDIO_JS roda um trecho na tela antes do print (abrir uma tela, clicar num item)
  const print = process.env.ESTUDIO_PRINT;
  if (print) {
    janela.webContents.on("console-message", (_e, _nivel, msg) => console.log(`[tela] ${msg}`));
    janela.webContents.once("did-finish-load", () =>
      setTimeout(async () => {
        if (process.env.ESTUDIO_TESTE_COLAR) await janela!.webContents.executeJavaScript(TESTE_COLAR);
        if (process.env.ESTUDIO_JS) await janela!.webContents.executeJavaScript(process.env.ESTUDIO_JS);
        await new Promise((r) => setTimeout(r, Number(process.env.ESTUDIO_PRINT_DEPOIS ?? 2500)));
        const img = await janela!.webContents.capturePage();
        fs.writeFileSync(print, img.toPNG());
        app.quit();
      }, Number(process.env.ESTUDIO_PRINT_ESPERA ?? 9000)),
    );
  }
  // link externo abre no navegador, nunca dentro do app
  janela.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
  janela.webContents.on("will-navigate", (e) => e.preventDefault());
  janela.on("closed", () => {
    sessao?.encerrar();
    sessao = null;
    janela = null;
  });
  vigiar();
}

const enviar = (canal: string, ...dados: unknown[]) => janela?.webContents.send(canal, ...dados);
// o Windows avisa até leitura de arquivo (miniaturas): só avisa a tela se a galeria mudou de verdade
const assinatura = () =>
  JSON.stringify([
    listarGaleria().map((p) => p.itens.map((i) => `${i.id}:${Math.round(i.data)}`)),
    listarContas().map((c) => [c.id, c.nome, c.usuario, c.cor, c.descricao, c.contagem]),
    listarCortes().map((e) => `${e.pasta}:${e.etapa}`),
  ]);
let ultimaAssinatura = "";
const vigiar = () => {
  pararVigia();
  ultimaAssinatura = assinatura();
  pararVigia = vigiarProjetos(() => {
    const a = assinatura();
    if (a === ultimaAssinatura) return;
    ultimaAssinatura = a;
    enviar("galeria:mudou");
  });
  pararVigiaAgenda();
  pararVigiaAgenda = vigiarAgenda(() => enviar("agenda:mudou"));
};

// ---- terminal (RF-02, RF-05)
ipcMain.handle("terminal:iniciar", (_e, cols: number, linhas: number) => {
  sessao?.encerrar();
  const { pastaSocialMidia } = lerConfig();
  sessao = abrirTerminal(pastaSocialMidia, cols, linhas, (d) => enviar("terminal:dados", d), (codigo) => enviar("terminal:saiu", codigo));
  return { pasta: pastaSocialMidia, existe: pastaExiste(pastaSocialMidia) };
});
ipcMain.on("terminal:escrever", (_e, d: string) => sessao?.escrever(d));
ipcMain.on("terminal:redimensionar", (_e, c: number, l: number) => sessao?.redimensionar(c, l));

// ---- anexos (RF-03, RF-04)
ipcMain.handle("anexo:bytes", (_e, bytes: Uint8Array, tipo: string) => salvarBytes(lerConfig().pastaSocialMidia, bytes, tipo));
ipcMain.handle("anexo:arquivo", (_e, origem: string) => anexarArquivo(lerConfig().pastaSocialMidia, origem));

// ---- galeria, presets e efeitos (RF-20 a RF-29)
ipcMain.handle("galeria:listar", () => listarGaleria());
ipcMain.handle("presets:listar", () => listarPresets(listarGaleria()));
ipcMain.handle("efeitos:listar", () => listarEfeitos());
ipcMain.handle("presets:video", () => listarPresetsVideo());
ipcMain.handle("palco:ligar", () => ligarPalco());
ipcMain.handle("arquivo:mostrar", (_e, rel: string) => {
  const abs = resolverDentro(rel);
  if (abs) shell.showItemInFolder(abs);
});
ipcMain.handle("arquivo:absoluto", (_e, rel: string) => resolverDentro(rel));

// ---- contas (RF-150 a RF-156)
ipcMain.handle("contas:listar", () => listarContas());
ipcMain.handle("contas:criar", (_e, n: NovaConta) => {
  const r = criarConta({ nome: String(n?.nome ?? ""), usuario: String(n?.usuario ?? ""), descricao: String(n?.descricao ?? ""), cor: String(n?.cor ?? "") });
  if (r.ok) {
    ultimaAssinatura = assinatura();
    enviar("galeria:mudou");
  }
  return r;
});

// ---- filmes e séries (RF-140 a RF-144)
ipcMain.handle("cortes:listar", () => listarCortes());
ipcMain.handle("cortes:palpite", (_e, caminho: string) => (ehVideo(String(caminho)) ? { caminho: String(caminho), ...palpiteEpisodio(String(caminho)) } : null));
ipcMain.handle("cortes:escolher", async () => {
  if (!janela) return null;
  const r = await dialog.showOpenDialog(janela, { title: "Episódio para cortar", properties: ["openFile"], filters: [{ name: "Vídeos", extensions: ["mp4", "mkv", "avi", "mov", "m4v", "webm"] }] });
  const c = r.canceled ? null : r.filePaths[0];
  return c && ehVideo(c) ? { caminho: c, ...palpiteEpisodio(c) } : null;
});

// ---- biblioteca, banco do Pixabay e serviços (RF-40 a RF-44)
ipcMain.handle("biblioteca:listar", () => listarBiblioteca());
// adicionar fotos do Daniel (RF-122, RF-123)
ipcMain.handle("galeria:escolherEAdicionar", async () => {
  if (!janela) return null;
  const r = await dialog.showOpenDialog(janela, { title: "Adicionar às suas fotos", properties: ["openFile", "multiSelections"], filters: [{ name: "Fotos e vídeos", extensions: ["jpg", "jpeg", "png", "webp", "heic", "heif", "gif", "mp4", "mov"] }] });
  return r.canceled ? null : adicionarFotos(r.filePaths);
});
ipcMain.handle("galeria:adicionar", (_e, caminhos: string[]) => adicionarFotos((caminhos ?? []).map(String)));
ipcMain.handle("galeria:converterHeic", () => converterHeicPendentes());
ipcMain.handle("pixabay:temChave", () => temChave());
ipcMain.handle("pixabay:buscar", (_e, termo: string, tipo: "foto" | "video", pagina: number) => buscar(String(termo).slice(0, 100), tipo === "video" ? "video" : "foto", Number(pagina) || 1));
ipcMain.handle("pixabay:baixar", (_e, r: Resultado, termo: string) => baixar(r, String(termo).slice(0, 100)));
ipcMain.handle("servicos:status", () => statusServicos());

// ---- agenda (RF-60 a RF-65)
ipcMain.handle("agenda:ler", () => lerAgenda());
ipcMain.handle("agenda:salvar", (_e, p: Post) => salvarPost(p));
ipcMain.handle("agenda:remover", (_e, id: string) => removerPost(String(id)));

// ---- perfil (RF-130 a RF-133)
ipcMain.handle("perfil:ler", () => lerPerfil());
ipcMain.handle("perfil:salvar", (_e, p: Partial<Perfil>) => salvarPerfil(p));

// ---- publicação na Meta (RF-80 a RF-85)
ipcMain.handle("meta:conta", () => conta());
ipcMain.handle("meta:publicar", (_e, id: string) => publicar(String(id)));
ipcMain.handle("meta:automatica", () => lerConfig().publicacaoAutomatica);
ipcMain.handle("meta:definirAutomatica", (_e, v: boolean) => salvarConfig({ publicacaoAutomatica: Boolean(v) }).publicacaoAutomatica);

// ---- configuração (RF-06)
ipcMain.handle("config:ler", () => {
  const c = lerConfig();
  return { ...c, existe: pastaExiste(c.pastaSocialMidia) };
});
ipcMain.handle("config:escolherPasta", async () => {
  if (!janela) return null;
  const r = await dialog.showOpenDialog(janela, { title: "Pasta do Social-Midia", properties: ["openDirectory"], defaultPath: lerConfig().pastaSocialMidia });
  if (r.canceled || !r.filePaths[0]) return null;
  const c = salvarConfig({ pastaSocialMidia: r.filePaths[0] });
  vigiar();
  return { ...c, existe: pastaExiste(c.pastaSocialMidia) };
});

app.whenReady().then(() => {
  tratarProtocolo();
  criarJanela();
  iniciarRodada(() => lerConfig().publicacaoAutomatica, (t) => enviar("aviso", t));
});
app.on("window-all-closed", () => app.quit());
app.on("will-quit", () => desligarPalco());
