// Empacota o app em dist/: processo principal, preload e tela (com CSS e fontes).
import { build } from "esbuild";
import fs from "node:fs";

const dev = process.argv.includes("--dev");
fs.rmSync("dist", { recursive: true, force: true });
const comum = { bundle: true, sourcemap: dev, minify: !dev, logLevel: "warning" };

await Promise.all([
  build({ ...comum, entryPoints: ["src/main/main.ts"], outfile: "dist/main.js", platform: "node", format: "cjs", external: ["electron", "@lydell/node-pty"] }),
  build({ ...comum, entryPoints: ["src/preload/preload.ts"], outfile: "dist/preload.js", platform: "node", format: "cjs", external: ["electron"] }),
  build({ ...comum, entryPoints: ["src/renderer/app.ts"], outdir: "dist/renderer", platform: "browser", format: "iife", loader: { ".woff2": "file", ".woff": "file" }, assetNames: "fontes/[name]-[hash]" }),
]);
fs.copyFileSync("src/renderer/index.html", "dist/renderer/index.html");
console.log("build ok");
