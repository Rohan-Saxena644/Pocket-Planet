# Pocket Planet

**A little world. A little time. A million possibilities.**

Pocket Planet is a daily Reddit puzzle where a few moves bring a tiny ecosystem back to life and your restored island can join your subreddit’s archipelago.

Everyone receives the same miniature island each UTC day. **Practice** offers 15 islands, beginning with the Rain and Plant tutorial, **The Forgotten Spring**.

## Preview

| Opening cover                                                                                     | Restored island                                                                                            |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| ![Pocket Planet opening cover with an illustrated floating island](docs/images/local-opening.png) | ![Willow Run restored in the 2D field map with its completion postcard](docs/images/local-restoration.png) |

Screenshots from a local browser. The playable Reddit post and app listing are pending verification.

## How to play

1. Choose a tool available on the island, select a patch, and read the preview before committing. The inspector then describes what changed.
2. Use **Rain** to moisten a patch and its edge neighbors, **Plant** to extend the woodland, **River** to reconnect marked dry channels, and **Meadow** to sow wildflowers on moist soil.
3. Finish the objectives before the move budget runs out. Experiment with **Undo** and **Restart**. After restoring an island, replay your moves or download its illustrated SVG postcard.
4. Use **Field map** for a lightweight 2D view. Use the arrow keys to move between patches and Enter to select. The game switches to the map if WebGL fails.
5. Open **Game settings** to replay the tutorial, enable sound, or switch 3D detail. Motion follows your device preference. Sound starts muted.

Water flows through edge-connected channels and keeps the neighboring soil moist. Butterflies visit blooming meadows that touch a healthy forest or another blooming meadow. A rabbit appears when four healthy woodland tiles connect.

## Daily and community

The 15-island schedule rolls over at midnight UTC. Signed-in Reddit players can resume the current puzzle, build a streak, and revisit verified restorations in **My islands**. Daily place is based on moves used among successful players. Equal move counts share a place, and your first verified win locks the result for that day.

After a daily win, choose **Add to archipelago** to share your restored island anonymously with the subreddit. See how many islands the subreddit has shared in the weekly collection, or choose **Compare today’s solutions**. A miniature and replay unlock once you have a verified win on that date, and opening the replay requires an explicit spoiler confirmation. **Share result** opens Reddit’s share sheet and provides copyable text with no placements. Guest play and practice stay in the current session.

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

The first successful installation generates the lockfile. The local game opens Willow Run and the practice library. The validator replays every island’s stored solution. Tests cover the simulation, UTC rollover, validation, concurrent submissions and contribution permissions against an in-memory store. See [project status](docs/PROJECT_STATUS.md) for the checks actually run and current limitations.

## Reddit playtest

Use a normal network-enabled terminal. Sign in through Reddit's browser flow and check the active account. For the first upload, the app slug in `devvit.json` must be available to that account. If Devvit reports a conflict, change it and keep the product title in the UI.

```sh
npm run login
npx devvit whoami
npm run build
npx devvit upload
npm run dev
```

The CLI prints the playtest subreddit URL. To use an existing authorized test subreddit with fewer than 200 subscribers that you moderate, run `npm run dev -- SUBREDDIT`. In the test subreddit, open the moderator menu and select **Create a Pocket Planet playtest post**. Open the post and choose **Open the island**. Verify the full path in the test subreddit.

1. Open the same post in two signed-in Reddit sessions and confirm both display the same UTC island.
2. Commit a move, reopen the game, and check progress. Solve the island and confirm the verified result, streak, and personal collection entry.
3. Add the island to the archipelago. In the other session, check that the replay is locked, then solve the same daily island and inspect the contributor’s replay.
4. Check sharing, touch selection, reduced motion, mute and both 3D detail settings on desktop and a physical mobile device. Check the automatic Field map fallback with WebGL disabled.

Use upload and playtest through the competition. [Official Reddit playtest instructions](https://developers.reddit.com/docs/guides/tools/playtest) · [Devvit CLI](https://developers.reddit.com/docs/guides/tools/devvit_cli)

## Release

The [release checklist](docs/RELEASE.md) covers the pinned Devvit installation, independent-account access check, and required judging links. The [Devpost draft](docs/DEVPOST.md) and [59-second silent demo workflow](demo/recording-guide.md) are in this repository. The configured source remote is [Pocket Planet on GitHub](https://github.com/Rohan-Saxena644/Pocket-Planet). See the [final audit](docs/RELEASE_AUDIT.md) for current test coverage and live checks.

## Source and license

TypeScript, React, Three.js, React Three Fiber, Vite, Hono and Reddit Devvit Web. Island geometry, interface icons, illustrated postcards and synthesized sound cues are original. Pocket Planet code is MIT licensed. The adapted Devvit starter setup is covered by the notice in [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES).
