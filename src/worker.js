/* =========================================================
   VC Imports: servidor do site e do painel /admin
   - Arquivos do site: pasta public/ deste repositório no GitHub
   - Catálogo e fotos novas: KV (binding VC)
   - Senha inicial: secret ADMIN_SENHA. Depois de trocada no painel,
     vale o hash guardado no KV.
   ========================================================= */

const SESSAO_HORAS = 24 * 7;
const MAX_FOTO = 6 * 1024 * 1024;
const TIPOS_FOTO = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

// Arquivos do site: vêm da pasta public/ do repositório no GitHub (com cache na Cloudflare).
// Em teste local com "wrangler dev", vêm da própria pasta public/ (binding ASSETS).
// "cfg:ref_site" no KV guarda o commit publicado; sem ele, usa a branch main.
const ORIGEM = "https://raw.githubusercontent.com/brunoclauriano-cmd/vc-imports-site/";
const TIPOS = {
  html: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8",
  json: "application/json", txt: "text/plain; charset=utf-8", png: "image/png", jpg: "image/jpeg",
  jpeg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml", ico: "image/x-icon", xml: "application/xml",
  mp4: "video/mp4"
};
async function arquivo(req, env, p) {
  if (env.ASSETS) return env.ASSETS.fetch(req);
  let caminho = p.endsWith("/") ? p + "index.html" : p;
  if (caminho.includes("..")) return new Response("Não encontrado", { status: 404 });
  const ext = (caminho.split(".").pop() || "").toLowerCase();
  if (!TIPOS[ext]) {
    // endereço sem extensão: tenta como pasta
    return Response.redirect(new URL(p + "/", req.url).toString(), 301);
  }
  const midia = /^(png|jpe?g|webp|svg|ico|mp4)$/.test(ext);
  const ref = (await env.VC.get("cfg:ref_site", { cacheTtl: 60 })) || "main";
  const fixo = ref !== "main";
  const faixa = req.headers.get("Range");
  const r = await fetch(ORIGEM + ref + "/public" + caminho, {
    headers: faixa ? { Range: faixa } : {},
    cf: { cacheEverything: true, cacheTtl: fixo ? 86400 : (midia ? 86400 : 120) }
  });
  if (!r.ok) {
    return new Response("<!doctype html><meta charset=utf-8><title>Página não encontrada</title><p style='font-family:sans-serif'>Página não encontrada. <a href='/'>Voltar ao site</a></p>",
      { status: 404, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
  const h = new Headers({
    "Content-Type": TIPOS[ext],
    "Cache-Control": midia ? "public, max-age=86400" : "public, max-age=60",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes"
  });
  ["Content-Range", "Content-Length"].forEach(k => { if (r.headers.get(k)) h.set(k, r.headers.get(k)); });
  return new Response(r.body, { status: r.status, headers: h });
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const p = url.pathname;
    try {
      if (p === "/api/catalogo" && req.method === "GET") return catalogoPublico(env);
      if (p === "/api/login" && req.method === "POST") return login(req, env);
      if (p === "/api/logout" && req.method === "POST") return sair();
      if (p.startsWith("/fotos/") && req.method === "GET") return foto(p.slice(7), env);
      if (p.startsWith("/api/")) {
        if (!(await logado(req, env))) return json({ erro: "Faça login de novo." }, 401);
        if (req.method !== "GET" && req.headers.get("X-VC-Admin") !== "1") return json({ erro: "Pedido recusado." }, 403);
        if (p === "/api/sessao" && req.method === "GET") return json({ ok: true });
        if (p === "/api/admin/catalogo" && req.method === "GET") return catalogoAdmin(env);
        if (p === "/api/admin/catalogo" && req.method === "PUT") return salvarCatalogo(req, env);
        if (p === "/api/admin/foto" && req.method === "POST") return enviarFoto(req, env);
        if (p === "/api/admin/senha" && req.method === "POST") return trocarSenha(req, env);
        return json({ erro: "Não encontrado." }, 404);
      }
      if (p === "/admin") return Response.redirect(url.origin + "/admin/", 301);
      const resp = await arquivo(req, env, p);
      if (p.startsWith("/admin/")) {
        const r = new Response(resp.body, resp);
        r.headers.set("Cache-Control", "no-store");
        r.headers.set("X-Robots-Tag", "noindex");
        return r;
      }
      return resp;
    } catch (e) {
      console.error(e);
      return json({ erro: "Erro no servidor. Tente de novo." }, 500);
    }
  }
};

// ---------- utilidades ----------
function json(dados, status = 200, extra = {}) {
  return new Response(JSON.stringify(dados), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extra }
  });
}
const enc = new TextEncoder();
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
function iguais(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// ---------- sessão (cookie assinado com HMAC) ----------
async function chaveSessao(env) {
  let k = await env.VC.get("cfg:chave_sessao");
  if (!k) {
    k = hex(crypto.getRandomValues(new Uint8Array(32)));
    await env.VC.put("cfg:chave_sessao", k);
  }
  return crypto.subtle.importKey("raw", enc.encode(k), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}
async function assinar(texto, env) {
  return b64url(await crypto.subtle.sign("HMAC", await chaveSessao(env), enc.encode(texto)));
}
function cookie(req, nome) {
  const m = (req.headers.get("Cookie") || "").match(new RegExp("(?:^|;\\s*)" + nome + "=([^;]+)"));
  return m ? m[1] : null;
}
async function logado(req, env) {
  const c = cookie(req, "vc_sessao");
  if (!c) return false;
  const [exp, versao, sig] = c.split(".");
  if (!exp || !sig || Date.now() > Number(exp)) return false;
  const versaoAtual = (await env.VC.get("cfg:versao_senha")) || "0";
  if (versao !== versaoAtual) return false;
  return iguais(sig, await assinar(exp + "." + versao, env));
}

// ---------- senha (PBKDF2) ----------
async function hashSenha(senha, saltHex) {
  const salt = saltHex ? Uint8Array.from(saltHex.match(/../g).map(h => parseInt(h, 16))) : crypto.getRandomValues(new Uint8Array(16));
  const base = await crypto.subtle.importKey("raw", enc.encode(senha), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, base, 256);
  return hex(salt) + ":" + hex(bits);
}
async function senhaConfere(senha, env) {
  const guardado = await env.VC.get("cfg:senha_hash");
  if (guardado) {
    const [salt, h] = guardado.split(":");
    const teste = (await hashSenha(senha, salt)).split(":")[1];
    return iguais(teste, h);
  }
  if (!env.ADMIN_SENHA) return false;
  const a = hex(await crypto.subtle.digest("SHA-256", enc.encode(senha)));
  const b = hex(await crypto.subtle.digest("SHA-256", enc.encode(env.ADMIN_SENHA)));
  return iguais(a, b);
}

async function login(req, env) {
  const ip = req.headers.get("CF-Connecting-IP") || "local";
  const chaveTent = "tent:" + ip;
  const tent = Number(await env.VC.get(chaveTent)) || 0;
  if (tent >= 8) return json({ erro: "Muitas tentativas. Espere 15 minutos e tente de novo." }, 429);
  let corpo = {};
  try { corpo = await req.json(); } catch (_) {}
  const senha = String(corpo.senha || "");
  if (!senha || !(await senhaConfere(senha, env))) {
    await env.VC.put(chaveTent, String(tent + 1), { expirationTtl: 900 });
    await new Promise(r => setTimeout(r, 600));
    return json({ erro: "Senha incorreta." }, 401);
  }
  if (tent) await env.VC.delete(chaveTent);
  const exp = String(Date.now() + SESSAO_HORAS * 3600 * 1000);
  const versao = (await env.VC.get("cfg:versao_senha")) || "0";
  const valor = exp + "." + versao + "." + (await assinar(exp + "." + versao, env));
  return json({ ok: true }, 200, {
    "Set-Cookie": "vc_sessao=" + valor + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" + (SESSAO_HORAS * 3600)
  });
}
function sair() {
  return json({ ok: true }, 200, { "Set-Cookie": "vc_sessao=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0" });
}
async function trocarSenha(req, env) {
  const { atual, nova } = await req.json();
  if (!(await senhaConfere(String(atual || ""), env))) return json({ erro: "A senha atual não confere." }, 400);
  if (String(nova || "").length < 8) return json({ erro: "A nova senha precisa ter pelo menos 8 caracteres." }, 400);
  await env.VC.put("cfg:senha_hash", await hashSenha(String(nova)));
  const versao = String((Number(await env.VC.get("cfg:versao_senha")) || 0) + 1);
  await env.VC.put("cfg:versao_senha", versao);
  // Gera um cookie novo para quem trocou (os outros aparelhos saem).
  const exp = String(Date.now() + SESSAO_HORAS * 3600 * 1000);
  const valor = exp + "." + versao + "." + (await assinar(exp + "." + versao, env));
  return json({ ok: true }, 200, {
    "Set-Cookie": "vc_sessao=" + valor + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" + (SESSAO_HORAS * 3600)
  });
}

// ---------- catálogo ----------
async function catalogoPublico(env) {
  const txt = await env.VC.get("catalogo");
  if (!txt) return json({ catalogo: null }, 200, { "Cache-Control": "public, max-age=30" });
  const cat = JSON.parse(txt);
  cat.motos = (cat.motos || []).filter(m => m.ativo !== false);
  return json({ catalogo: cat }, 200, { "Cache-Control": "public, max-age=30" });
}
async function catalogoAdmin(env) {
  const txt = await env.VC.get("catalogo");
  return json({ catalogo: txt ? JSON.parse(txt) : null });
}

const s = (v, max = 200) => String(v == null ? "" : v).trim().slice(0, max);
function limparMoto(m) {
  const imagens = (Array.isArray(m.imagens) ? m.imagens : [])
    .map(x => s(x, 300))
    .filter(x => /^(imagens\/[\w.-]+|\/fotos\/[\w-]+\.(jpg|png|webp))$/.test(x))
    .slice(0, 12);
  return {
    nome: s(m.nome, 80), modelo: s(m.modelo, 80), categoria: s(m.categoria, 40),
    motor: s(m.motor, 60), autonomia: s(m.autonomia, 60), velocidade: s(m.velocidade, 60),
    preco: s(m.preco, 40),
    imagens,
    destaques: (Array.isArray(m.destaques) ? m.destaques : []).map(d => s(d, 160)).filter(Boolean).slice(0, 30),
    vitrine: !!m.vitrine,
    ativo: m.ativo !== false
  };
}
async function salvarCatalogo(req, env) {
  const corpo = await req.json();
  if (!corpo || !Array.isArray(corpo.motos)) return json({ erro: "Catálogo inválido." }, 400);
  if (corpo.motos.length > 300) return json({ erro: "Motos demais." }, 400);
  const motos = corpo.motos.map(limparMoto).filter(m => m.nome);
  const l = corpo.loja || {};
  const loja = {
    whatsapp: s(l.whatsapp, 20).replace(/\D/g, ""),
    instagram: s(l.instagram, 60).replace(/^@/, ""),
    endereco: s(l.endereco, 200),
    horario: s(l.horario, 120)
  };
  const novo = { loja, motos, atualizado: new Date().toISOString() };

  // Fotos enviadas pelo painel que saíram do catálogo são apagadas.
  const antigoTxt = await env.VC.get("catalogo");
  if (antigoTxt) {
    const usadas = new Set(motos.flatMap(m => m.imagens));
    const antigas = (JSON.parse(antigoTxt).motos || []).flatMap(m => m.imagens || []);
    const sobras = [...new Set(antigas)].filter(f => f.startsWith("/fotos/") && !usadas.has(f));
    await Promise.all(sobras.map(f => env.VC.delete("foto:" + f.slice(7))));
  }
  await env.VC.put("catalogo", JSON.stringify(novo));
  return json({ ok: true, catalogo: novo });
}

// ---------- fotos ----------
async function enviarFoto(req, env) {
  const tipo = (req.headers.get("Content-Type") || "").split(";")[0].trim();
  const ext = TIPOS_FOTO[tipo];
  if (!ext) return json({ erro: "Envie uma foto JPG, PNG ou WEBP." }, 400);
  const dados = await req.arrayBuffer();
  if (!dados.byteLength) return json({ erro: "Foto vazia." }, 400);
  if (dados.byteLength > MAX_FOTO) return json({ erro: "Foto grande demais (máximo 6 MB)." }, 400);
  const id = crypto.randomUUID() + "." + ext;
  await env.VC.put("foto:" + id, dados, { metadata: { tipo } });
  return json({ ok: true, url: "/fotos/" + id });
}
async function foto(id, env) {
  if (!/^[\w-]+\.(jpg|png|webp)$/.test(id)) return new Response("Não encontrada", { status: 404 });
  const { value, metadata } = await env.VC.getWithMetadata("foto:" + id, { type: "arrayBuffer", cacheTtl: 86400 });
  if (!value) return new Response("Não encontrada", { status: 404 });
  return new Response(value, {
    headers: {
      "Content-Type": (metadata && metadata.tipo) || "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable"
    }
  });
}
