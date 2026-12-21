# IndieWebAttemptV3

Personal IndieWeb site at `nielslarsen.dev` built with SvelteKit 2, Svelte 5, mdsvex, and Bits UI.

## Stack

- Framework: SvelteKit 2 + Svelte 5 (runes)
- UI primitives: Bits UI (`Dialog`, `Tabs`)
- Content: mdsvex (`.md` posts and projects)
- Styling: Custom CSS tokens in `src/app.css` (5 themes, Pixel / Clean `Libron` font modes)
- Fonts: `@fontsource/departure-mono`, `DotGothic16`, `Dela Gothic One`, `Bricolage Grotesk`, local `Libron`
- Media & extras: `pdfjs-dist` (resume viewer), `@vercel/analytics`, `@vercel/speed-insights`

## Routes

| Route | Purpose |
|-------|---------|
| `/` | Portal home (tabbed feed, launch video hero, active projects, dot-matrix star finder, Spotify rotation, `/now`, games hub) |
| `/blog`, `/blog/[slug]` | Writing index and 3-column reading view with auto TOC |
| `/projects`, `/projects/[slug]` | Project archive and 3-column build log view |
| `/games` | Games hub (Steam recently-played rotator, opinions) + legacy D2 Wordle |
| `/about` | Bio and microformats2 `h-card` |
| `/now` | Current status snapshot |
| `/resume` | Inline PDF viewer and download |
| `/search` | Full-text search across posts and projects (`?q=`) |

## Content

- Posts: add `.md` files in `src/posts/` (`title`, `date`, `description`, `tags`, `published`)
- Projects: add `.md` files in `src/projects/` (`title`, `date`, `description`, `tags`, `image`, `imageAlt`, `link`)
- D2 Wordle pool: edit `src/lib/games/weapons.ts`

## Commands

```sh
npm install
npm run dev
npm run check
npm run test:game
npm run build
```

Deploy via `@sveltejs/adapter-auto` (Vercel) or the included `Dockerfile`.
