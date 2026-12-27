# IndieWebAttemptV3

Personal IndieWeb portfolio at `nielslarsen.dev`.

## Stack

- **Framework**: SvelteKit 2, Svelte 5 (runes), TypeScript, Vite 7
- **UI & Content**: Bits UI (`Dialog`, `Tabs`), mdsvex (`.md` posts and projects), `pdfjs-dist` (inline HiDPI PDF viewer)
- **Styling**: Custom CSS variables in `src/app.css` with 5 themes (Day, Night, 3 colorblind-safe palettes), Pixel and Clean (`Libron`) font modes, and a theme-tinted tiled kei truck SVG mask (`static/patterns/kei-truck.svg`)
- **Fonts**: `@fontsource/departure-mono`, `DotGothic16`, `Dela Gothic One`, `Bricolage Grotesk`, local `Libron`
- **Modes**: First-visit pixel-art intro (`IntroGate.svelte`) and `localStorage`-cached Normal / Recruiter Mode (`src/lib/mode.svelte.ts`) with pre-paint `data-mode` / `data-theme` hydration in `src/app.html`
- **IndieWeb & Telemetry**: Microformats2 (`h-card`), `/sitemap.xml`, `@vercel/analytics`, `@vercel/speed-insights`

## Routes

| Route | Purpose |
|-------|---------|
| `/` | Normal Mode portal (tabbed feed, launch video hero, active projects, world widgets, `/now`, games hub) or condensed Recruiter Mode (projects, inline resume, crucial links). Supports `?mode=normal\|recruiter` and `?intro=1`. |
| `/projects`, `/projects/[slug]` | Project index with tag filtering and 3-column build log view |
| `/blog`, `/blog/[slug]` | Blog index and 3-column reading view with auto TOC |
| `/resume` | Standalone inline `resume.pdf` viewer and download |
| `/games` | Steam rotation, game notes, and offline D2 Wordle (`localStorage` stats) |
| `/now` | Current status log |
| `/about` | Bio and `h-card` |
| `/search` | Full-text search across posts and projects (`?q=`) |
| `/api/world` | Server proxy aggregating SE/BR news, FX, weather, LA AQI, Sveriges Radio, holidays, OU football, ISS, launch manifest, and NOAA space weather (skipped in Recruiter Mode) |
| `/sitemap.xml` | Generated XML sitemap |

## Content

- **Posts**: `src/posts/*.md` (`title`, `date`, `description`, `tags`, `published`)
- **Projects**: `src/projects/*.md` (`title`, `date`, `description`, `tags`, `image`, `imageAlt`, `link`)
- **Resume**: `static/resume.pdf`
- **D2 Wordle pool**: `src/lib/games/weapons.ts`

## Commands

```sh
npm install
npm run dev          # Start Vite dev server
npm run check        # SvelteKit sync + svelte-check
npm run test:game    # Run D2 Wordle unit tests
npm run generate-og  # Regenerate static/og-image.png (requires ImageMagick)
npm run build        # Production build
npm run preview      # Preview production build
```

## Deploy

Configured with `@sveltejs/adapter-auto` for Vercel, with a multi-stage `Dockerfile` included for container deploys:

```sh
docker build -t indieweb .
docker run -p 3000:3000 indieweb
```
