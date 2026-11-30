# Physics Sims

Browser-based physics practice sims. Static HTML, no dependencies.

- `site/` – landing page (served at `/`)
- `sims/<name>/<name>.html` – each sim (served at `/<name>/`)
- `bash build.sh` – builds everything into `dist/`

## Cloudflare Pages

- Build command: `bash build.sh`
- Build output directory: `dist`

## Adding a sim

1. Add `sims/<name>/<name>.html`.
2. Add a button for it in `site/index.html`.
