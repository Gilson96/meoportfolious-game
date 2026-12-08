# MeoPortfolious

An interactive 2D portfolio. Instead of scrolling a page, visitors walk a small pixel-art town, enter shops, buy items from real online stores and see their character change instantly.

**Live demo:** https://meoportfolious-game.pages.dev/

| Repository | What it holds |
|---|---|
| [meoportfolious-game](https://github.com/Gilson96/meoportfolious-game) (this repo) | The game and UI: React, TypeScript and Phaser 3 |
| [meoportfolious-backend](https://github.com/Gilson96/meoportfolious-backend) | Laravel API, webhooks and real-time broadcasting |
| [meoportfolious-assets](https://github.com/Gilson96/meoportfolious-assets) | Sprites, atlases, map layouts and the arcade mini-games |

## How it works

1. On first load the game asks the API for an anonymous **game session** (starter outfit and a credit balance) and stores its id in `sessionStorage`.
2. Walking up to a building and pressing the prompt key opens the matching **panel** or enters the shop interior (a second Phaser scene).
3. Opening a shop creates a **shop session** and starts a checkout against the store's real storefront.
4. When the store reports the order, the backend verifies the webhook, records the purchase and **broadcasts** it over WebSockets (Laravel Reverb).
5. The game is subscribed to the session's channel, so the new outfit, pet or credit balance appears on screen without a refresh.

```
Browser (React + Phaser)  --/api-->  Laravel API  <--webhooks--  Shopify and other stores
          ^                              |
          +------ Reverb WebSocket ------+
```

## Features

- Top-down town and shop interiors built with Phaser 3 and Matter physics, with collisions, y-sorted furniture, animated scenery and key prompts.
- An "About me" panel, a contact form and info boards rendered as React panels on top of the canvas. All of their text comes from the backend API, and the "About the game" cards load their logos from the assets repo.
- Buyable outfits and pets that follow the player.
- Credit balance that updates live from the server.
- Arcade mini-games (Snake, Tic-tac-toe, Memory) opened in an overlay.
- Loading screen with progress, and error handling for rejected or expired sessions.

## How the world was made

| Tool | Role |
|---|---|
| [PixelLab](https://www.pixellab.ai) | Characters, buildings, pets and scenery were generated one by one with this AI pixel art tool |
| [Tiled](https://www.mapeditor.org) | The town layout and maps |
| [Phaser](https://phaser.io) | The game world: movement, collisions and animations |

React hosts the Phaser game and owns the app state and browser sessions. The Laravel backend stores the shop catalogue and the game and shop sessions, verifies Shopify order webhooks, processes them in a queued job and pushes the purchase to the game over Reverb.

## How it was built

This project is AI-assisted. I designed the architecture across the three repositories using AI to write part of the code and the art.

## Tech stack

| Area | Tools |
|---|---|
| UI and game | React 19, TypeScript, Phaser 3 with `phaser-matter-collision-plugin` |
| Styling | Tailwind CSS 4, Lucide icons |
| State and data | Zustand (persisted sessions), TanStack Query, Axios |
| Real time | Laravel Echo with Reverb (`@laravel/echo-react`) |
| Commerce | Shopify Storefront API client |
| Tooling | Vite, ESLint, Prettier |
| Hosting | Cloudflare Pages, with a Pages Function that proxies `/api/*` to the backend |

## Getting started

Requirements: Node.js 22 or newer, and the [backend](https://github.com/Gilson96/meoportfolious-backend) running or reachable.

```bash
npm install
npm run dev
```

The dev server runs on http://localhost:5175. Requests to `/api` are proxied to the backend set in `vite.config.ts`, so no CORS setup is needed.

### Content

No copy is hardcoded in the frontend. The About panel (intro, "About the game" sections and skills) comes from `GET /api/about-me`, seeded in the backend by `AboutMeSeeder`. Card and skill images load from the assets repo: `UI/about-game/{icon}.png` and `UI/skills/{icon}.svg`. To change the text, edit the seeder and re-run it. To change an image, add it to the assets repo.

### Environment variables

Create a `.env` file (never commit it). Vite exposes only variables starting with `VITE_`, and all of these are public by design.

| Variable | Purpose |
|---|---|
| `VITE_ASSETS_URL` | Base URL of the assets repo, for example `https://gilson96.github.io/meoportfolious-assets` |
| `VITE_API_URL` | API base URL (leave unset to use the `/api` proxy) |
| `VITE_REVERB_APP_KEY`, `VITE_REVERB_HOST`, `VITE_REVERB_PORT`, `VITE_REVERB_SCHEME` | Public Reverb client settings for the WebSocket connection |
| `VITE_SHOPIFY_STORE_DOMAIN` | Domain of the Shopify demo store |

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check, then build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run the TypeScript compiler without emitting |
| `npm run format` | Format with Prettier |

## Project structure

```
src/
  App.tsx                     React shell: panels, HUD, loading, overlays
  components/
    MainScene/                Phaser scenes: the town and the shop interiors
    Entities/                 Player, pet, shops and resources
    Hooks/                    Game config, session store, API queries, Echo
    House/                    About (including the About the game cards), contact and credits panels
    Loading/                  Loading screen
functions/api/                Cloudflare Pages Function (API proxy)
docs/                         Design guides and Shopify store notes
sections/, templates/, ...    Shopify theme files for the demo store
```

## Deployment

The site is deployed on Cloudflare Pages. `functions/api/[[path]].ts` proxies `/api/*` to the backend, so the browser only talks to one origin. A `netlify.toml` with the same proxy rule is kept as an alternative host.

## Author

Gilson de Almeida, Software Engineer based in UK.
[LinkedIn](https://www.linkedin.com/in/gilson-de-almeida) | [GitHub](https://github.com/Gilson96)
