# Pocket Planet

**A little world. A little time. A million possibilities.**

Pocket Planet is a small ecosystem puzzle for Reddit. The Phase 1 island, **The Forgotten Spring**, gives you five moves to wake two wildflower beds and connect four woodland tiles.

## How to play

1. Choose **Rain** or **Plant**, then select a patch.
2. Read the preview and confirm the move. Rain moistens the target and neighboring soil that shares an edge. Trees need moist bare soil or grassland.
3. Finish both objectives before you run out of moves. Use **Undo** or **Restart** to experiment. A rabbit appears when the woodland becomes large enough.
4. Use **Field map** for keyboard play or a lightweight 2D view. The game also falls back to the map if the 3D renderer fails. It honors your device's reduced-motion setting.

## Local development

Requires Node.js 24 or newer and npm.

```sh
npm install
npm run dev:local
npm run lint
npm run type-check
npm test
npm run build
```

The first successful installation generates the dependency lockfile. Unit tests contain two valid four-move routes through the introductory puzzle. See [project status](docs/PROJECT_STATUS.md) for the checks actually run and current limitations.

## Reddit playtest

Use a normal network-enabled terminal. Sign in through Reddit's browser flow and check the active account. For the first upload, the app slug in `devvit.json` must be available to that account. If Devvit reports a conflict, change it and keep the product title in the UI.

```sh
npm run login
npx devvit whoami
npm run build
npx devvit upload
npm run dev
```

The CLI prints the playtest subreddit URL. To use an existing authorized test subreddit with fewer than 200 subscribers that you moderate, run `npm run dev -- SUBREDDIT`. In the test subreddit, open the moderator menu and select **Create a Pocket Planet playtest post**. Open the post and choose **Open the island**. Check 3D loading, tap selection, the Rain/Plant sequence, and the Field map on desktop and a physical mobile device. Use upload and playtest through the competition. [Official Reddit playtest instructions](https://developers.reddit.com/docs/guides/tools/playtest) · [Devvit CLI](https://developers.reddit.com/docs/guides/tools/devvit_cli)

## Source and license

TypeScript, React, Three.js, React Three Fiber, Vite, Hono and Reddit Devvit Web. Island geometry and interface icons are original. Pocket Planet code is MIT licensed. The adapted Devvit starter setup is covered by the notice in [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES).
