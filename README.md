# leo's site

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

## Pages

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

## Weapon minigame

The legacy D2 Wordle arsenal is curated in `src/lib/games/weapons.ts` and bundled with the client. Playing makes no requests to the Destiny API and requires no API key. Complete weapon names are normalized to A-Z (ignoring spaces, punctuation, and accents) and capped at eight letters. Rounds and stats are saved in browser `localStorage`.

Run the game logic checks with `npm run test:game`.

## Adding a post

Drop a `.md` file into `src/posts/` with this frontmatter:

```yaml
---
title: My Post Title
date: '2026-04-10'
description: One-line summary shown in cards and meta tags.
tags: [tag1, tag2]
published: true
---

Post content here...
```

Set `published: false` to keep a draft out of all listings.

## Adding a project

Drop a `.md` file into `src/projects/` with this frontmatter:

```yaml
---
title: My Project
description: One-line summary.
tags: [tag1, tag2]
image: filename.jpg        # optional, must be in src/lib/assets/
imageAlt: Alt text
link: https://example.com  # optional
date: '2026-04-10'
---

Project details here...
```

Images referenced by filename are picked up from `src/lib/assets/` automatically.

## Development

```sh
npm install
npm run dev
```

Type-check:

```sh
npm run check
```

## OG Image

The static OG image (`static/og-image.png`) is generated via ImageMagick:

```sh
npm run generate-og
```

## Build & Deploy

```sh
npm run build
npm run preview
```

The project uses `@sveltejs/adapter-auto` and deploys on Vercel.

## Docker

```sh
docker build -t indieweb .
docker run -p 3000:3000 indieweb
```
