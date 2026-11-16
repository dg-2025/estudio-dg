// Configuração do app (pasta do Social-Midia), guardada em <userData>/config.json.
import { app } from "electron";
import fs from "node:fs";
import path from "node:path";

export type Config = { pastaSocialMidia: string };

const PADRAO: Config = { pastaSocialMidia: "C:\\Users\\DG\\Documents\\Social-Midia" };
const arquivo = () => path.join(app.getPath("userData"), "config.json");

export function lerConfig(): Config {
  try {
    return { ...PADRAO, ...JSON.parse(fs.readFileSync(arquivo(), "utf-8")) };
  } catch {
    return { ...PADRAO };
  }
}

export function salvarConfig(c: Partial<Config>): Config {
  const nova = { ...lerConfig(), ...c };
  fs.mkdirSync(path.dirname(arquivo()), { recursive: true });
  fs.writeFileSync(arquivo(), JSON.stringify(nova, null, 2), "utf-8");
  return nova;
}

export const pastaExiste = (p: string) => {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
};
