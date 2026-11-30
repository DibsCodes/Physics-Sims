# Physics Sims

Browser-based physics practice sims. Static HTML, no dependencies.

- `site/` – landing page (served at `/`)
- `sims/<name>/<name>.html` – each sim (served at `/<name>/`)
- `bash build.sh` – builds everything into `dist/`

## Cloudflare (Workers, Connect to Git)

- Build command: `bash build.sh`
- Deploy command: `npx wrangler deploy` (reads `wrangler.jsonc`, which serves `dist/` as static assets)

## Adding a sim

1. Add `sims/<name>/<name>.html`.
2. Add a button for it in `site/index.html`.
