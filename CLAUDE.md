# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with this repository.

## Project Overview

Personal website/blog for **槑囿脑袋** built with **Astro 7 (`output: 'static'`) + React 19 (`@astrojs/react`) + Tailwind CSS v4** and deployed as a pure static site on **Cloudflare Pages** in a **Neobrutalism** design system (`neobrutalism.dev` components built on `@base-ui/react`).

- **Live site**: https://chentao0717.cn

## Architecture & Routes

### Pages & Routing (`src/pages/`)

- `/` ([src/pages/index.astro](src/pages/index.astro)) — Single-viewport desktop Bento homepage (`HomeBento`, `TerminalProfileCard`, `TravelFlipCard`, live collection card)
- `/posts` ([src/pages/posts/index.astro](src/pages/posts/index.astro)) — Blog archive (`PostsList` Cards layout with search, no language filter)
- `/posts/[postId]` ([src/pages/posts/[postId].astro](src/pages/posts/[postId].astro)) — Article reader (`PostDetailShell` with centered reading column, sticky right TOC sidebar, collapsible AI summary, `ShareCardDialog`, and prev/next navigation)
- `/projects` ([src/pages/projects.astro](src/pages/projects.astro)) — Grouped project cards parsed from `src/data/projects.yaml`
- `/collections` ([src/pages/collections.astro](src/pages/collections.astro)) — Movies, TV shows, and books grid (`收藏`) from `src/data/collections.yaml` with Blurhash placeholders, status filter, and rating sort
- `/photos` ([src/pages/photos.astro](src/pages/photos.astro)) — 4-column Polaroid-style Masonry gallery from `photos/` + `.json` sidecars with Neobrutalism lightbox dialog
- `/friends` ([src/pages/friends.astro](src/pages/friends.astro)) — Friend links from `src/data/friendships.yaml` (`/friendship` redirects to `/friends`)
- `/404` ([src/pages/404.astro](src/pages/404.astro)) — Custom 404 page
- `/rss.xml` ([src/pages/rss.xml.ts](src/pages/rss.xml.ts)) & `/sitemap-index.xml` — Static RSS feed (`@astrojs/rss`) and XML sitemap (`@astrojs/sitemap`)

### Content & Data Sources

- **Blog posts**: Stored in `content/posts/*.md` and loaded via Astro Content Layer `glob()` in `src/content.config.ts` (note: `content/diary.md` and `content/diaries/**` stay excluded/hidden).
- **Structured YAML/JSON data**:
  - `src/data/collections.yaml` & `src/data/collection-covers.json`
  - `src/data/friendships.yaml`
  - `src/data/footprints.yaml`
  - `src/data/projects.yaml`
  - `photos/*.{jpg,jpeg}` & `photos/*.json`

### Markdown Pipeline

Configured in `astro.config.mjs`:

- **Remark**: `remark-magic-links` (`src/plugins/remark-magic-links.ts`) expands `{CherryStudio}`, `{OpenCLI}`, `{scratch}`, `{BewlyBewly}`, etc. and strips legacy `<script setup>` / `<RecapPoster>` Vue tags
- **Rehype**: `rehype-typography` (`src/plugins/rehype-typography.ts`) applies Chinese spacing/punctuation normalization and adds `target="_blank" rel="noopener noreferrer"` on external links
- **Syntax Highlighting**: Shiki dual theme (`vitesse-light` / `vitesse-dark`) styled in `src/styles/prose.css` with interactive Copy buttons in `PostDetailShell`

### Cloudflare Pages Deployment

- Pure static build output directly into `dist/` (`.node-version` pins Node `24` to satisfy Astro 7's `>=22.23.4` requirement).
- `public/_redirects` handles `/friendship` -> `/friends` (301) and `public/_headers` sets immutable caching for `/_astro/*`.
- Do **not** use `node:fs` in `src/lib/*` data loaders or Astro pages during runtime/SSR islands; read local files with Vite `?raw` / `import.meta.glob` imports or Astro Content Layer `glob()`.

### Styling & Theme

- Design tokens and Neobrutalist surface/shadow/grid helpers live in `src/styles/globals.css`.
- Reusable UI primitives live in `src/components/ui/` (`badge`, `button`, `card`, `dialog`, `input`).
- Light/dark theme state persists in `localStorage` and toggles via View Transition radial animation in `src/logics/index.ts`.

## Development Commands

```bash
# Development server (generates postIds, runs on :3333)
pnpm dev

# Typecheck & Astro diagnostics
pnpm check

# Production build (output in dist/)
pnpm build

# Local static preview of built dist/
pnpm preview

# ESLint check
pnpm lint

# Content & asset helper scripts
pnpm post:ids   # Ensure every post has a unique numeric postId
pnpm summary     # Generate AI summaries for markdown posts
pnpm photos      # Compress photos/ and regenerate .json blurhash sidecars
pnpm covers      # Compress public/images/collections/ covers & sync collection-covers.json
pnpm og          # Generate 1200x630 static OG PNGs (/og/site.png & /og/posts/{id}.png)
```

## Private Content & Git Hooks

- Private markdown files (`content/private/`, `*.private.md`, or `private: true` frontmatter) are blocked from commits by `script/check-private.ts`.
- `simple-git-hooks` runs `generate-ai-summary.ts`, `check-private.ts`, and `pnpm lint-staged` (`eslint --fix`) before every commit.
