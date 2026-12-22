# aitorlozano.com

Personal site of [Aitor Lozano](https://aitorlozano.com) — developer, game maker, and teacher based in the Canary Islands. 15 years building games, software, and interactive experiences, now focused on AI systems, with notes, slides, and two browser tools (a V60 pour-over calculator and a game-feel demake) published under `/writing/`.

Built with [Eleventy](https://www.11ty.dev/) on [Bun](https://bun.sh/), based on the [Elva](https://github.com/scottsweb/elva) starter — via the [`elva-plugin`](https://www.npmjs.com/package/elva-plugin) package rather than vendored starter code. Deployed to GitHub Pages at [aitorlozano.com](https://aitorlozano.com).

## Stack

| Piece | Version / notes |
|---|---|
| Package manager / runtime | Bun `1.4.4` (`packageManager` + `engines` in `package.json`) |
| Static site generator | `@11ty/eleventy` `4.0.0-alpha.13` (pinned exactly) |
| Theme engine | `elva-plugin` `^1.0.4` (virtual templates, filters, image/CSS/JS handling) |
| Frontend | Alpine.js + `@alpinejs/intersect`, local `themes/default` theme |
| Tests | Vitest (`bun run test`), site check (`bun run test:site`) |
| Hosting | GitHub Pages, custom domain in `CNAME` |

This is an English-only site: `en` is the sole, default locale (`content/_data/locales.json`, locale `en-gb`).

## Features

- Dark / light mode, skip link, ARIA hints
- Optimised, minified HTML/CSS/JS; responsive images with lazy loading and modern formats (avif, webp) via the plugin
- RSS (Atom) feed with XSLT styling, JSON Feed, blogroll feed
- Sitemap, `robots.txt` (discourages AI bots), `humans.txt`, web app manifest
- Syntax highlighting, simplified embeds (YouTube, Vimeo, etc.), draft support
- Interactive post tools: posts with `tool: v60` or `tool: gamefeel` embed a browser tool; posts with `slides:` embed external slide decks
- Content manageable with [Front Matter CMS](https://frontmatter.codes/) in VS Code (config in `.frontmatter/`, see `.vscode/extensions.json`)

## Project structure

```
.eleventy.js               Thin config: registers elva-plugin, layout aliases,
                           passthrough copies, a local `unique` filter
content/
  en/
    pages/                 index (home), about, writing (notes index), 404
    posts/                 17 posts → /writing/<slug>/ (posts.11tydata.js)
    tags.njk               /tag/<tag>/ pages
  _data/
    settings.json          Author, manifest, theme, toc, template + plugin lists
    locales.json           Single `en` locale (must have one `"default": true`)
    types.json             `posts` (feed, prefix `writing`) and `pages` (no feed)
    translations/en.json   UI strings, incl. readingTime.count plurals
    blogroll.json, googlefonts.js
  assets/img|files|svg
  .well-known/               neatstats endpoint
elva/templates/            Local overrides of plugin templates (see below)
themes/default/            The site theme: _layouts, _includes, css, js
scripts/check-site.js      Post-build output assertions (`bun run test:site`)
.github/workflows/         checks, deploy, security-audit, elva-release
docs/plans/                Design/redesign planning notes
```

### Local template overrides — do not delete casually

`elva/templates/` holds project overrides that the plugin's template resolver prefers over its bundled templates:

- `feed.xml.njk` / `feed.json.njk` — use `post.page.lang` instead of the plugin's `post.lang`, which renders empty on collection items (feed entries would lose `xml:lang="en"`).
- `manifest.njk` — pipes `settings.manifest.categories` through `unique`, because Eleventy merges `content/_data/settings.json` with the plugin's global `settings` data and duplicates arrays. The `unique` filter is registered in `.eleventy.js`.

Re-check both against upstream before dropping them on a plugin upgrade.

## Getting started

Requires Bun `>= 1.4.4`.

```sh
git clone https://github.com/aikelb/aikelb.github.io.git
cd aikelb.github.io
bun install
```

| Command | What it does |
|---|---|
| `bun run dev` | Dev server with watch + incremental rebuilds at `http://localhost:8080` |
| `bun run start` | Clean build and serve |
| `bun run build` | Clean + build to `dist/` |
| `URL=https://aitorlozano.com bun run build:prod` | Production build (`NODE_ENV=production`) |
| `bun run build:stage` | Staging build (`NODE_ENV=staging`) |
| `bun run clean` | Remove `dist/` |
| `bun run debug` / `bun run benchmark` | Eleventy debug / benchmark logging |
| `bun run test` | Vitest unit tests (currently the V60 recipe tests in `themes/default/js/`) |
| `URL=https://aitorlozano.com bun run test:site` | Verify built output (metadata, feeds, sitemap, 404 redirect) |

Use the same `URL` for the build and `test:site` — both default to `http://localhost:8080` locally, and the check asserts canonical/feed URLs match it.

## Content

- **Pages** (`content/en/pages/`): `index.md` (home layout), `about.md`, `writing.md` (notes index), `404.md`. Permalinks default to `/<slug>/`; set `seo.slug` in front matter to override.
- **Posts** (`content/en/posts/`): permalinks are `/writing/<slug>/` (from `seo.slug` or the file name). Add `tool: v60|gamefeel` for an interactive tool embed, or `slides: <url>` for an embedded deck.
- **Tags**: any non-underscore tag gets a `/tag/<tag>/` page.
- **Settings**: site-wide config (author profiles, manifest colours/categories, `theme`, `toc`, enabled `templates` — currently `robots`, `sitemap`, `manifest`, `blogroll`, `feed` — and enabled `plugins`) lives in `content/_data/settings.json`. Photon CDN support exists via the plugin's `cdnify` filter but is off (`"cdn": false`).
- **Front Matter CMS** (optional): open the folder in VS Code/VSCodium with the Front Matter extension; preview host is `http://localhost:8080`.

Security overrides pinned in `package.json` (`css-what`, `parse5`, `semver`, `handlebars`, `undici`, `ws`) keep `bun audit` clean — `css-what@8.1.0` is still needed by the plugin's cheerio chain.

## CI & deployment

| Workflow | Trigger | What it runs |
|---|---|---|
| `checks.yml` | Pull requests, manual | `bun install --frozen-lockfile` → `bun run test` → `bun run build:prod` → `bun run test:site` |
| `deploy.yml` | Push to `main`, manual | Same checks + image cache, then publishes `dist/` to GitHub Pages |
| `security-audit.yml` | Daily 09:00 UTC, dependency PRs, manual | `bun audit` |
| `elva-release.yml` | Monthly (1st, 10:00 UTC), manual | Records the latest upstream Elva release in the run summary only — it never changes the site |
| Dependabot | Weekly | Bun updates (non-major, grouped) and GitHub Actions |

To deploy: push to `main`. There is no staging deploy — `build:stage` is for local/staging builds only.

## Updating Elva

Bump `elva-plugin` (and the pinned Eleventy alpha, if needed) in `package.json`, run `bun install`, then verify before merging:

```sh
bun audit
bun install --frozen-lockfile
bun run test
URL=https://aitorlozano.com bun run build:prod
URL=https://aitorlozano.com bun run test:site
```

Also smoke-test `bun run dev`, and diff the built feeds/manifest against the previous output — the local overrides in `elva/templates/` exist because of upstream template bugs (see above).

## Credits

Based on [Elva](https://github.com/scottsweb/elva) by [Scott Evans](https://scott.ee), consumed as `elva-plugin`. Site content, theme, and design are Aitor Lozano's.
