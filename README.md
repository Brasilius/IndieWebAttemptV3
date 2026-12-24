# IndieWebAttemptV3

<<<<<<< HEAD
Personal IndieWeb site at `nielslarsen.dev` built with SvelteKit 2, Svelte 5, mdsvex, and Bits UI.

## Stack

- Framework: SvelteKit 2 + Svelte 5 (runes)
- UI primitives: Bits UI (`Dialog`, `Tabs`)
- Content: mdsvex (`.md` posts and projects)
- Styling: Custom CSS tokens in `src/app.css` (5 themes, Pixel / Clean `Libron` font modes)
- Fonts: `@fontsource/departure-mono`, `DotGothic16`, `Dela Gothic One`, `Bricolage Grotesk`, local `Libron`
- Media & extras: `pdfjs-dist` (resume viewer), `@vercel/analytics`, `@vercel/speed-insights`
=======
A personal IndieWeb site built with [SvelteKit](https://kit.svelte.dev), [mdsvex](https://mdsvex.pngwn.io), and [Bits UI](https://bits-ui.com).

High-density JP portal bento layout, 5 palettes (day, night, and 3 colorblind-safe modes), Pixel and Clean (`Libron`) font modes, markdown-based posts and projects, and microformats2 markup (`h-card`, `h-entry`).

## Stack

- **Framework**: SvelteKit 2 + Svelte 5 (runes)
- **UI Primitives**: Bits UI (`Dialog`, `Tabs`)
- **Markdown**: mdsvex (`.md` files compile to Svelte components)
- **Styling**: Custom CSS tokens in `src/app.css`
- **Fonts**: Bundled `Departure Mono` (`@fontsource/departure-mono`) + `DotGothic16` + `Dela Gothic One` + `Bricolage Grotesk`, with local `Libron` for Clean Font Mode
- **Analytics**: Vercel Web Analytics + Speed Insights (`@vercel/analytics`, `@vercel/speed-insights`)
- **PDF rendering**: `pdfjs-dist` (resume page)
>>>>>>> 4c09d204d6dbf74d3aabb18d56c31fabaab4cd26

## Routes

<<<<<<< HEAD
| Route | Purpose |
|-------|---------|
| `/` | Portal home (tabbed feed, clickable launch hero, Aftonbladet + g1 wire, FX ticker, OU Sooners CFB, launch manifest, ISS tracker, solar Kp & moon, star finder, Stockholm/Sao Paulo/El Segundo weather, SR P3, SE/BR calendar, Spotify rotation, `/now`, games hub) |
| `/api/world` | Cached server proxy for SE + BR, OU CFB, and astronomy feeds (Aftonbladet, g1, SMHI, Open-Meteo, AwesomeAPI, Sveriges Radio, Svenska Dagar, BrasilAPI, ESPN, WhereTheISS, Launch Library 2, NOAA SWPC) |
| `/blog`, `/blog/[slug]` | Writing index and 3-column reading view with auto TOC |
| `/projects`, `/projects/[slug]` | Project archive and 3-column build log view |
| `/games` | Games hub (Steam recently-played rotator, opinions) + legacy D2 Wordle |
| `/about` | Bio and microformats2 `h-card` |
| `/now` | Current status snapshot |
| `/resume` | Inline PDF viewer and download |
| `/search` | Full-text search across posts and projects (`?q=`) |
=======
| Route | Description |
|-------|-------------|
| `/` | Home portal: tabbed feed, launch video hero, active projects, dot-matrix star finder, Spotify rotation, /now, and games hub |
| `/blog` | Post index with tag filter |
| `/blog/[slug]` | 3-column reading view with dynamic TOC, Cool Stuff I Did, related logs, and sticker board |
| `/projects` | Projects index with tag filter |
| `/projects/[slug]` | 3-column project log view |
| `/games` | Games hub (Steam recently-played rotator, opinions) + legacy D2 Wordle minigame |
| `/about` | About + h-card |
| `/now` | /now snapshot + star finder + rotation |
| `/resume` | Inline PDF viewer and download |
| `/search` | Full-text search across posts and projects (`?q=` supported) |
>>>>>>> 4c09d204d6dbf74d3aabb18d56c31fabaab4cd26

## Content

<<<<<<< HEAD
- Posts: add `.md` files in `src/posts/` (`title`, `date`, `description`, `tags`, `published`)
- Projects: add `.md` files in `src/projects/` (`title`, `date`, `description`, `tags`, `image`, `imageAlt`, `link`)
- D2 Wordle pool: edit `src/lib/games/weapons.ts`
=======
The legacy D2 Wordle arsenal is curated in `src/lib/games/weapons.ts` and bundled with the client. Playing makes no requests to the Destiny API and requires no API key. Complete weapon names are normalized to A-Z (ignoring spaces, punctuation, and accents) and capped at eight letters. Rounds and stats are saved in browser `localStorage`.
>>>>>>> 4c09d204d6dbf74d3aabb18d56c31fabaab4cd26

## Commands

```sh
npm install
npm run dev
npm run check
<<<<<<< HEAD
npm run test:game
=======
```

## OG Image

The static OG image (`static/og-image.png`) is generated via ImageMagick:

```sh
npm run generate-og
```

## Build & Deploy

```sh
>>>>>>> 4c09d204d6dbf74d3aabb18d56c31fabaab4cd26
npm run build
```

<<<<<<< HEAD
Deploy via `@sveltejs/adapter-auto` (Vercel) or the included `Dockerfile`.
=======
The project uses `@sveltejs/adapter-auto` and deploys on Vercel.

## Docker

```sh
docker build -t indieweb .
docker run -p 3000:3000 indieweb
```
>>>>>>> 4c09d204d6dbf74d3aabb18d56c31fabaab4cd26
