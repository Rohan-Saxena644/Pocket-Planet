# Architecture

Pocket Planet adapts the official Devvit React starter's Vite plugin, Hono server, manifest and inline-to-expanded post flow. The inline `splash.html` opens `game.html` through the client SDK. The expanded client retrieves one canonical puzzle from `GET /api/init`. The only write-capable route is the moderator post action, which invokes Reddit post creation on click. There is no install trigger. The app has no persistence in Phase 1. [Official Devvit React starter](https://github.com/reddit/devvit-template-react)

- `src/shared/engine/rules.ts` owns the ruleset, bounded moisture, previews, objectives, action application and replay. Commit transitions clone changed tiles and append actions. Undo replays the history prefix.
- `src/shared/puzzles/forgotten-spring.ts` defines the sole curated board. The witness lives in `tests/` and is outside the client and server entry points.
- `src/client/Restoration.tsx` owns session state and controls. The viewport lazily loads the Fiber scene, with a manual map toggle and automatic fallback on renderer errors or context loss. Both boards share the tile-selection callback and rules.
- `src/client/scene/IslandScene.tsx` uses shared prop geometry and materials, separate pickable land surfaces, and an orthographic demand-rendered canvas. Meshes and animations read game state only.
- `npm run dev:local` opens the standalone expanded game with the same curated data for iteration. `npm run dev` uses the authenticated Devvit playtest. The normal production build uses the official plugin and manifest output paths.

When daily competition is authorized, preserve ruleset 1 and use the same replay function behind bounded, validated server requests.
