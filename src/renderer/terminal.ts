// Painel do terminal: xterm.js ligado ao PowerShell/Claude do processo principal (RF-02, RF-04, RF-05).
import { FitAddon } from "@xterm/addon-fit";
import { Terminal } from "@xterm/xterm";
import "./util"; // tipos de window.estudio

const css = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();

export type PainelTerminal = { escreverTexto: (t: string) => void; escreverCaminho: (caminho: string) => void; focar: () => void; reiniciar: () => Promise<void>; ajustar: () => void };

export function montarTerminal(el: HTMLElement, estado: HTMLElement, avisar: (t: string) => void): PainelTerminal {
  const term = new Terminal({
    fontFamily: css("--mono"),
    fontSize: 13.5,
    lineHeight: 1.25,
    cursorBlink: true,
    cursorStyle: "bar",
    allowProposedApi: true,
    scrollback: 8000,
    theme: {
      background: css("--painel"),
      foreground: css("--texto"),
      cursor: css("--acento"),
      cursorAccent: css("--painel"),
      selectionBackground: "rgba(217,119,87,.32)",
      black: "#2b2926", red: "#e0735c", green: "#8fbf8a", yellow: "#e2b65b", blue: "#7fa7d9", magenta: "#c890c9", cyan: "#79b8b0", white: "#d9d3c7",
      brightBlack: "#6f6a60", brightRed: "#f08a72", brightGreen: "#a8d4a2", brightYellow: "#f0ca76", brightBlue: "#9cbfe8", brightMagenta: "#dcaadc", brightCyan: "#95cfc7", brightWhite: "#f3eee4",
    },
  });
  const fit = new FitAddon();
  term.loadAddon(fit);
  term.open(el);

  const api = window.estudio.terminal;
  term.onData((d) => api.escrever(d));
  api.aoReceber((d) => term.write(d));
  api.aoSair(() => {
    estado.classList.add("parado");
    term.write("\r\n\x1b[2m(sessão encerrada — clique em Reiniciar)\x1b[0m\r\n");
  });

  // Ctrl+C copia quando há seleção; senão vai pro terminal como interrupção
  term.attachCustomKeyEventHandler((e) => {
    if (e.type === "keydown" && e.ctrlKey && e.key.toLowerCase() === "c" && term.hasSelection()) {
      navigator.clipboard.writeText(term.getSelection());
      term.clearSelection();
      return false;
    }
    return true;
  });

  // imagem colada vira anexo; texto colado segue normal
  el.addEventListener(
    "paste",
    async (e) => {
      const itens = Array.from(e.clipboardData?.items ?? []).filter((i) => i.kind === "file" && i.type.startsWith("image/"));
      if (!itens.length) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      for (const it of itens) {
        const f = it.getAsFile();
        if (!f) continue;
        const caminho = await window.estudio.anexo.bytes(new Uint8Array(await f.arrayBuffer()), f.type);
        painel.escreverCaminho(caminho);
      }
      avisar("Imagem colada na conversa");
    },
    true,
  );

  const ajustar = () => {
    try {
      fit.fit();
      api.redimensionar(term.cols, term.rows);
    } catch {
      /* painel fechado */
    }
  };
  new ResizeObserver(() => requestAnimationFrame(ajustar)).observe(el);

  const iniciar = async () => {
    term.reset();
    fit.fit();
    estado.classList.remove("parado");
    const r = await api.iniciar(term.cols, term.rows);
    if (!r.existe) avisar("Pasta do Social-Midia não encontrada");
    term.focus();
  };

  const painel: PainelTerminal = {
    escreverTexto: (t) => {
      api.escrever(t);
      term.focus();
    },
    escreverCaminho: (caminho) => {
      api.escrever(`"${caminho}" `);
      term.focus();
    },
    focar: () => term.focus(),
    reiniciar: iniciar,
    ajustar,
  };
  document.fonts.ready.then(iniciar);
  return painel;
}
