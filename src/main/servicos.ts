// Status dos serviços locais que o Claude usa (RF-44): Voicebox (voz) em 127.0.0.1:17493.
import { net } from "electron";

export type Status = { nome: string; ligado: boolean; endereco: string };

async function responde(url: string, ms = 1500): Promise<boolean> {
  try {
    const r = await net.fetch(url, { signal: AbortSignal.timeout(ms) });
    return r.status > 0;
  } catch {
    return false;
  }
}

export async function statusServicos(): Promise<Status[]> {
  const voicebox = "http://127.0.0.1:17493";
  return [{ nome: "Voicebox", ligado: await responde(voicebox), endereco: voicebox }];
}
