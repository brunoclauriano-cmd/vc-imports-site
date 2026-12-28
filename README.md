# Site VC Imports + painel /admin

- `public/`: site (index.html, script.js, style.css, config.js, imagens/) e o painel em `public/admin/`.
- `src/worker.js`: servidor (Cloudflare Workers). Guarda catálogo e fotos novas no KV `VC`.
- O site lê o catálogo de `/api/catalogo`. Se não houver catálogo salvo pelo painel, usa `config.js`.

## Publicar (Cloudflare, plano gratuito)
1. Criar o KV: `npx wrangler kv namespace create VC` e colocar o id em `wrangler.jsonc`.
2. `npx wrangler deploy` (ou ligar o repositório no Cloudflare: Workers & Pages > Criar > Importar repositório).
3. Senha inicial: `npx wrangler secret put ADMIN_SENHA`. Depois troque pelo painel, aba Senha.
4. Domínio: Workers > vc-imports-site > Configurações > Domínios > adicionar vcimports.com.br.

## Testar no computador
`npm install` e depois `npx wrangler dev` (senha de teste em `.dev.vars`: `ADMIN_SENHA=...`).
