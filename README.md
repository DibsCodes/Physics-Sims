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

## Results codes

Each sim ends with one code (for example `PM-XXXXX-XXXXX-XXXXX` or `RC-XXXXX-XXXXX-XXXXX`) that carries the whole result: level, score, date, chart-helper uses and minutes, plus a checksum. A teacher pastes it into the checker on the landing page (or on any sim's start screen) to see the result.

The encoder/decoder lives in `site/codes.js`, between the `<results-code>` markers. The same block is pasted into every sim, and `build.sh` stops with an error if a copy differs. Projectile Motion runs that skip ahead from the start screen use their own prefixes (`PH-` started at level 6, `PA-` started at level 9), so the checker shows where the run began. A new sim adds its own entry to `CODE_FORMATS` (a new two-letter prefix and salt), and that change goes into every copy.
