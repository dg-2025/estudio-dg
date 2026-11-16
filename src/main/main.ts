// Processo principal: janela, terminal, anexos e configuração. O renderer só fala com isto pelo preload (RNF-01).
import { app, BrowserWindow, dialog, ipcMain, shell } from "electron";
import fs from "node:fs";
import path from "node:path";
import { anexarArquivo, salvarBytes } from "./anexos";
import { lerConfig, pastaExiste, salvarConfig } from "./config";
import { abrirTerminal, type Sessao } from "./terminal";

let janela: BrowserWindow | null = null;
// teste do colar imagem (CT-04): cola um PNG gerado num canvas no terminal, como um Ctrl+V de print
const TESTE_COLAR = `(async () => {
  const c = document.createElement("canvas"); c.width = 64; c.height = 64;
  const g = c.getContext("2d"); g.fillStyle = "#d97757"; g.fillRect(0, 0, 64, 64);
  const blob = await new Promise((r) => c.toBlob(r, "image/png"));
  const dt = new DataTransfer(); dt.items.add(new File([blob], "print.png", { type: "image/png" }));
  document.querySelector("#terminal textarea").dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }));
})()`;
let sessao: Sessao | null = null;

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
    },
  });
  janela.loadFile(path.join(__dirname, "renderer", "index.html"));
  // conferência visual: ESTUDIO_PRINT=<arquivo.png> tira um print da janela depois de carregar e fecha
  const print = process.env.ESTUDIO_PRINT;
  if (print) {
    janela.webContents.once("did-finish-load", () =>
      setTimeout(async () => {
        if (process.env.ESTUDIO_TESTE_COLAR) await janela!.webContents.executeJavaScript(TESTE_COLAR);
        await new Promise((r) => setTimeout(r, 1500));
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
}

const enviar = (canal: string, ...dados: unknown[]) => janela?.webContents.send(canal, ...dados);

// ---- terminal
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
  return { ...c, existe: pastaExiste(c.pastaSocialMidia) };
});
ipcMain.handle("pasta:abrir", (_e, rel: string) => shell.openPath(path.join(lerConfig().pastaSocialMidia, rel)));

app.whenReady().then(criarJanela);
app.on("window-all-closed", () => app.quit());
