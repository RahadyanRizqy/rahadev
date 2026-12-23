# mywebsite

Portfolio website rebuilt with **React 19 + Vite + Tailwind CSS v4 + GSAP**, with a built-in zero-dependency Node.js CMS.

## Quick start

```powershell
npm install
npm run build
npm start          # http://localhost:3000/  (admin at /admin/)
```

Development (Vite HMR, proxies API/assets to CMS on port 3000):

```powershell
npm start          # terminal 1: CMS API
npm run dev        # terminal 2: http://localhost:5173/
```

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Vite dev server with HMR |
| `npm run build` | Build the site bundle into `dist/` |
| `npm start` / `npm run cms` | Run the Node server (site + admin + API) |

## Configuration

Copy `.env.example` to `.env` and adjust. See [PRD.md](./PRD.md) for the full specification.

| Variable | Default | Description |
| --- | --- | --- |
| `CMS_HOST` | `0.0.0.0` | Bind address |
| `CMS_PORT` | `3000` | Port |
| `ADMIN_USER` / `ADMIN_PASS` | empty | Admin credentials (empty = open local mode) |
| `ADMIN_CMS` | `true` | `false` disables `/admin`, `/login`, `/api/*` |
| `SITE_URL` | empty | Optional canonical/OG override |

## How it works

- `data/content.json` is the single source of truth. The site fetches `/content.json` at runtime; saving in the CMS takes effect immediately without a rebuild.
- The admin panel (`/admin/`) edits the same JSON, with backups, uploads, archive (`hidden: true`) and a live preview rendered by the same React components.
- `assets/` is served directly so uploaded images are available instantly.
- Static files are served from `dist/`; `data/`, `cms/`, `src/` and `.env` are never exposed.

## Deploy

```powershell
npm ci
npm run build
npm start
```

Run behind a reverse proxy with HTTPS and set `ADMIN_USER` / `ADMIN_PASS`. Back up `data/`.

### Cloudflare Pages (static)

- Build command: `npm run build`
- Output directory: `dist`

`npm run build` copies `data/content.json` and `assets/` into `dist/`, so the static site works without the Node CMS. Edit content locally with `npm start` (CMS/admin on port 3000), then commit `data/content.json` and `assets/` and push. The CMS, `/admin`, `/login` and `/api/*` only run locally (`npm start`), never on Pages.
