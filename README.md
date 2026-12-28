# Site VC Imports + painel /admin

- `public/`: site (index.html, script.js, style.css, config.js, imagens/) e o painel em `public/admin/`.
- `src/worker.js`: servidor (Cloudflare Workers). Guarda catálogo e fotos novas no KV `VC`.
- O site lê o catálogo de `/api/catalogo`. Se não houver catálogo salvo pelo painel, usa `config.js`.

## Como está publicado
O Worker `vc-imports-site` busca os arquivos de `public/` direto deste repositório (branch main) e guarda em cache. Mudou um arquivo e deu push: o site atualiza em até 2 minutos (fotos em até 1 dia). Catálogo e fotos novas do painel ficam no KV.

## Publicar com wrangler (alternativa) (Cloudflare, plano gratuito)
1. KV `VC` já criado (id em `wrangler.jsonc`).
2. `npx wrangler deploy` (ou ligar o repositório no Cloudflare: Workers & Pages > Criar > Importar repositório).
3. Senha inicial: `npx wrangler secret put ADMIN_SENHA`. Depois troque pelo painel, aba Senha.
4. Domínio: Workers > vc-imports-site > Configurações > Domínios > adicionar vcimports.com.br.

## Testar no computador
`npm install` e depois `npx wrangler dev` (senha de teste em `.dev.vars`: `ADMIN_SENHA=...`).
