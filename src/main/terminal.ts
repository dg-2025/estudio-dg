// Terminal de verdade (PowerShell via node-pty) que já entra no Claude Code na pasta do Social-Midia.
import os from "node:os";
import * as pty from "@lydell/node-pty";
import { pastaExiste } from "./config";

// variáveis de uma sessão do Claude Code que abriu o app não podem vazar para a sessão do terminal
function ambienteLimpo(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(process.env)) if (v !== undefined && !/^CLAUDE_?CODE|^CLAUDECODE$/.test(k)) env[k] = v;
  return { ...env, COLORTERM: "truecolor", TERM_PROGRAM: "estudio-dg" };
}

export type Sessao = { escrever: (d: string) => void; redimensionar: (c: number, l: number) => void; encerrar: () => void };

export function abrirTerminal(pasta: string, cols: number, linhas: number, aoReceber: (d: string) => void, aoSair: (codigo: number) => void): Sessao {
  const ok = pastaExiste(pasta);
  const cwd = ok ? pasta : os.homedir();
  const comando = ok ? "claude" : `Write-Host 'Pasta do Social-Midia nao encontrada: ${pasta.replace(/'/g, "''")}' -ForegroundColor Yellow`;
  const proc = pty.spawn("powershell.exe", ["-NoLogo", "-NoExit", "-Command", comando], {
    name: "xterm-256color",
    cols,
    rows: linhas,
    cwd,
    env: ambienteLimpo(),
    useConpty: true,
  });
  proc.onData(aoReceber);
  proc.onExit(({ exitCode }) => aoSair(exitCode));
  return {
    escrever: (d) => proc.write(d),
    redimensionar: (c, l) => {
      try {
        proc.resize(Math.max(c, 10), Math.max(l, 4));
      } catch {
        /* processo já saiu */
      }
    },
    encerrar: () => {
      try {
        proc.kill();
      } catch {
        /* já encerrado */
      }
    },
  };
}
