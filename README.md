# MeoPortfolious

An interactive 2D portfolio built with Phaser, React and Laravel, featuring a pixel-art town, Shopify checkout integration and real-time order updates.

**Live demo:** https://meoportfolious-game.pages.dev/

## Preview

A 30-second walk through the town, My House and the About panel:

https://github.com/user-attachments/assets/4393aaac-372e-49af-9c49-cbebf34835f3

| Repository | What it holds |
|---|---|
| [meoportfolious-game](https://github.com/Gilson96/meoportfolious-game) (this repo) | The game and UI: React, TypeScript and Phaser 3 |
| [meoportfolious-backend](https://github.com/Gilson96/meoportfolious-backend) | Laravel API, webhooks and real-time broadcasting |
| [meoportfolious-assets](https://github.com/Gilson96/meoportfolious-assets) | Sprites, atlases, map layouts and the arcade mini-games |

## How it works

1. Game Session: When the game loads for the first time, it requests an anonymous game session from the Laravel API. The session includes a starter outfit and credit balance. Its ID is stored in sessionStorage to maintain the visitor's game state.
2. Explore the Town: Visitors can walk around the town and interact with buildings. Approaching a building and pressing the interaction key opens an information panel describing the shop, the technologies used to build it, and an option to enter its interior (a separate Phaser scene).
3. Shop and Checkout: Inside a shop, visitors can approach the self-checkout and open a popup window that redirects them to the Shopify storefront. The game session ID is passed along to associate the checkout with the visitor's game session.
4. Order Processing and Real-Time Updates: Once an order is completed, Shopify sends a webhook to the Laravel backend. The backend verifies the request, processes and stores the order in the database, and broadcasts the order details through WebSockets. The game receives the event and updates the game's state in real time.

## Challenges

- **Connecting purchases to players:** Checkout happens on Shopify, outside the game. The game session ID is passed with the checkout. When Shopify sends the order webhook, the backend checks its signature before processing it.
- **Preventing duplicate orders:** Shopify can send the same webhook more than once. Each order has a unique `external_order_id`, so duplicates are skipped and players aren't rewarded twice.
- **Preventing unauthorised purchases:** Players could initially fake purchases or spend credits at the same time. I added purchase tokens, session locking and database transactions to prevent this. Shop sessions also expire after one hour.
- **Fixing outdated assets:** After a deployment, browsers could load old game files and crash the game. I added a build ID to asset URLs so each deployment loads the latest files.
- **Handling errors and mobile controls:** Failed requests or stuck checkouts could leave players unable to move. I added loading and error messages, working close buttons, a skip option for order checks, and mobile controls.
- **Learning Phaser:** Getting familiar with Phaser and implementing game mechanics, such as making the pet follow the player and freezing movement during checkout, was one of the biggest challenges.

## Features

- Top-down town and shop interiors built with Phaser 3 and Matter physics, with collisions, animated scenery and key prompts.
- Buyable outfits and pets that follow the player.
- Credit balance that updates live from the server.
- Arcade mini-games (Snake, Tic-tac-toe, Memory) opened in an overlay.

## How it was built

This is an AI-assisted project. I designed the architecture across three repositories and used AI to help with parts of the implementation and pixel-art generation.

I was responsible for the overall design, technical decisions, integration between the different components, and testing how everything works together. The backend has a Pest test suite of 112 tests, including webhook signature checks.

The world was made with:

| Tool | Role |
|---|---|
| [PixelLab](https://www.pixellab.ai) | Characters, buildings, pets and scenery were generated one by one with this AI pixel art tool |
| [Tiled](https://www.mapeditor.org) | The town layout and maps |
| [Phaser](https://phaser.io) | The game world: movement, collisions and animations |

## Tech stack

| Area | Tools |
|---|---|
| UI and game | React 19, TypeScript, Phaser 3 with `phaser-matter-collision-plugin` |
| Styling | Tailwind CSS 4, Lucide icons |
| State and data | Zustand (persisted sessions), TanStack Query, Axios |
| Real time | Laravel Echo with Reverb (`@laravel/echo-react`) |
| Commerce | Shopify Storefront API client |
| Tooling | Vite, ESLint, Prettier |
| Hosting | Cloudflare Pages (front end), Laravel Cloud (API), GitHub Pages (assets) |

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

## Project structure

```
src/
  App.tsx                       React shell: panels, HUD, loading, overlays
  main.tsx                      Entry point
  index.css                     Tailwind and global styles
  components/
    dataTypes.ts                Shared TypeScript types
    MainScene/                  Phaser scenes: the town and the shop interiors
      MainScene.ts                The town: loads assets, builds the world
      ShopScene.ts                Shop interiors
      SmoothPixelPipeline.ts      Pixel-art rendering pipeline
      sceneUtils.ts               Asset URLs and scene helpers
    Entities/                   Player, pet, shops and speech bubbles
    Hooks/                      Game config, session store, API queries, Echo, joystick
    House/                      About, shop info, arcade overlay, credits HUD and the virtual joystick
    Loading/                    Loading screen
public/                         Static files served as-is (og-image.png)
assets/, config/, layout/,
locales/, sections/,
snippets/, templates/           Shopify theme files for the demo store
```

## Author

Gilson de Almeida, Software Engineer based in UK.
[LinkedIn](https://www.linkedin.com/in/gilson-de-almeida)
