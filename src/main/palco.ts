// Palco ao vivo dos efeitos (E-04/S13, RF-30): liga o servidor do palco do motor (reels-vlog/palco, Vite em 127.0.0.1:4317)
// usando o próprio Electron como Node (ELECTRON_RUN_AS_NODE), então funciona também no app instalado, sem Node no PATH.
// Se o Daniel já tiver ligado com `npm run palco`, só aproveita. Desliga junto com o app.
import { type ChildProcess, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { net } from "electron";
import { lerConfig } from "./config";

export const PALCO_URL = "http://127.0.0.1:4317";
export type StatusPalco = { ok: true; url: string } | { ok: false; motivo: string };

let filho: ChildProcess | null = null;
let ligando: Promise<StatusPalco> | null = null;

async function responde(ms = 800): Promise<boolean> {
  try {
    const r = await net.fetch(`${PALCO_URL}/`, { signal: AbortSignal.timeout(ms) });
    return r.ok;
  } catch {
    return false;
  }
}

async function ligar(): Promise<StatusPalco> {
  if (await responde()) return { ok: true, url: PALCO_URL };
  const motor = path.join(lerConfig().pastaSocialMidia, "reels-vlog");
  const vite = path.join(motor, "node_modules", "vite", "bin", "vite.js");
  if (!fs.existsSync(path.join(motor, "palco", "vite.config.ts"))) return { ok: false, motivo: "O motor ainda não tem o palco (reels-vlog/palco)." };
  if (!fs.existsSync(vite)) return { ok: false, motivo: "Falta instalar as dependências do motor (npm install no reels-vlog)." };

  filho = spawn(process.execPath, [vite, "--config", "palco/vite.config.ts"], {
    cwd: motor,
    env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" },
    stdio: "ignore",
    windowsHide: true,
  });
  filho.on("exit", () => (filho = null));

  for (let i = 0; i < 60; i++) {
    if (!filho) return { ok: false, motivo: "O servidor do palco fechou ao ligar." };
    if (await responde()) return { ok: true, url: PALCO_URL };
    await new Promise((r) => setTimeout(r, 500));
  }
  return { ok: false, motivo: "O palco demorou demais para ligar." };
}

export function ligarPalco(): Promise<StatusPalco> {
  if (!ligando) ligando = ligar().finally(() => (ligando = null));
  return ligando;
}

export function desligarPalco() {
  filho?.kill();
  filho = null;
}
