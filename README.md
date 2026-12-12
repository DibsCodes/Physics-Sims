# Physics Sims

Browser-based physics practice sims. Static HTML, no dependencies.

- `site/` – landing page (served at `/`)
- `sims/<name>/<name>.html` – each sim (served at `/<name>/`)
- `bash build.sh` – builds everything into `dist/`

## Cloudflare (Workers, Connect to Git)

- Deploy command: `npx wrangler deploy`. It reads `wrangler.jsonc`, which runs `bash build.sh` first (its `build` step) and then serves `dist/` as static assets.
- Build command: can be left empty (setting it to `bash build.sh` also works; the build just runs twice).

## Adding a sim

1. Add `sims/<name>/<name>.html`.
2. Add a button for it in `site/index.html`.
