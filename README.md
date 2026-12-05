# Pocket Planet

**A little world. A little time. A million possibilities.**

Pocket Planet is a small ecosystem puzzle for Reddit. In the featured island, **Willow Run**, you have four moves to reconnect a basin to its spring and create a butterfly habitat. **Practice** opens a collection of 15 islands, beginning with the Rain and Plant tutorial, **The Forgotten Spring**.

## How to play

1. Choose a tool available on the island, select a patch, and read the preview before committing.
2. Use **Rain** to moisten a patch and its edge neighbors, **Plant** to extend the woodland, **River** to reconnect marked dry channels, and **Meadow** to sow wildflowers on moist soil.
3. Finish the objectives before the move budget runs out. Experiment with **Undo** and **Restart**. After restoring an island, you can replay your own moves.
4. Use **Field map** for keyboard play or a lightweight 2D view. The game falls back to the map if 3D fails and honors reduced motion.

Water flows through edge-connected channels and keeps the neighboring soil moist. Butterflies visit blooming meadows that touch a healthy forest or another blooming meadow. A rabbit appears when four healthy woodland tiles connect.

The featured island is fixed in this release. Practice and featured progress are held separately during the open session.

## Local development

Requires Node.js 24 or newer and npm.

```sh
npm install
npm run dev:local
npm run lint
npm run type-check
npm test
npm run validate:puzzles
npm run build
```

The first successful installation generates the dependency lockfile. The validator replays a stored solution for every island. Unit tests cover replay, ecology, restoration grades and randomized action sequences. See [project status](docs/PROJECT_STATUS.md) for the checks actually run and current limitations.

## Reddit playtest

Use a normal network-enabled terminal. Sign in through Reddit's browser flow and check the active account. For the first upload, the app slug in `devvit.json` must be available to that account. If Devvit reports a conflict, change it and keep the product title in the UI.

```sh
npm run login
npx devvit whoami
npm run build
npx devvit upload
npm run dev
```

The CLI prints the playtest subreddit URL. To use an existing authorized test subreddit with fewer than 200 subscribers that you moderate, run `npm run dev -- SUBREDDIT`. In the test subreddit, open the moderator menu and select **Create a Pocket Planet playtest post**. Open the post and choose **Open the island**. Check 3D loading, tap selection, the River/Meadow sequence, and the Field map on desktop and a physical mobile device. Use upload and playtest through the competition. [Official Reddit playtest instructions](https://developers.reddit.com/docs/guides/tools/playtest) · [Devvit CLI](https://developers.reddit.com/docs/guides/tools/devvit_cli)

## Source and license

TypeScript, React, Three.js, React Three Fiber, Vite, Hono and Reddit Devvit Web. Island geometry and interface icons are original. Pocket Planet code is MIT licensed. The adapted Devvit starter setup is covered by the notice in [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES).
