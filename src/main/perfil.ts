// Perfil (RF-130 a RF-133): dados do perfil do Instagram para a prévia da grade, em <Social-Midia>/agenda/perfil.json
// (o Claude também edita). Começa com o que o Daniel mostrou no print de 16/11/2026.
import fs from "node:fs";
import path from "node:path";
import { resolverDentro } from "./arquivos";
import { lerConfig } from "./config";

export type Perfil = { usuario: string; nome: string; bio: string; link: string; avatar: string; seguidores: number; seguindo: number };

const PADRAO: Perfil = {
  usuario: "_dg__7",
  nome: "Daniel",
  bio: "SP ⇄ MA\nEngenharia de Software | Elétrica\n\"Nada como um dia após o outro dia..\"",
  link: "daniel-gomes.vercel.app",
  avatar: "reels-vlog/public/posts/fotos/daniel-2-rosto.jpg",
  seguidores: 908,
  seguindo: 638,
};

const arquivo = () => path.join(lerConfig().pastaSocialMidia, "agenda", "perfil.json");

export function lerPerfil(): Perfil {
  try {
    return { ...PADRAO, ...JSON.parse(fs.readFileSync(arquivo(), "utf-8")) };
  } catch {
    return { ...PADRAO };
  }
}

export function salvarPerfil(p: Partial<Perfil>): { ok: true; perfil: Perfil } | { ok: false; erros: string[] } {
  const novo = { ...lerPerfil(), ...p };
  const erros: string[] = [];
  novo.usuario = String(novo.usuario).replace(/^@/, "").trim();
  if (!/^[a-z0-9._]{1,30}$/i.test(novo.usuario)) erros.push("usuário do Instagram inválido (letras, números, ponto e _)");
  if (String(novo.nome).length > 64) erros.push("nome passa de 64 caracteres");
  if (String(novo.bio).length > 150) erros.push("bio passa de 150 caracteres (limite do Instagram)");
  if (novo.avatar && !resolverDentro(novo.avatar)) erros.push("foto de perfil fora do Social-Midia");
  novo.seguidores = Math.max(0, Math.round(Number(novo.seguidores) || 0));
  novo.seguindo = Math.max(0, Math.round(Number(novo.seguindo) || 0));
  if (erros.length) return { ok: false, erros };
  fs.mkdirSync(path.dirname(arquivo()), { recursive: true });
  fs.writeFileSync(arquivo(), JSON.stringify(novo, null, 2) + "\n", "utf-8");
  return { ok: true, perfil: novo };
}
