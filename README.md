# Pocket Planet

**A little world. A little time. A million possibilities.**

Pocket Planet is a daily 3D restoration puzzle for Reddit Interactive Posts. Reconnect a spring, grow a habitat, and turn a tiny island into an illustrated postcard. Every shared restoration becomes part of your subreddit’s Community Archipelago.

[Play on Reddit](https://www.reddit.com/r/PocketPlanetRStest/comments/1yfau7p/pocket_planet_restore_todays_island/) · [Devvit app listing](https://developers.reddit.com/apps/pocketplanet-rs) · [Test community](https://www.reddit.com/r/PocketPlanetRStest/)

The test community was set up as private with Devvit Admin Helper installed for judge access. While it remains private, ordinary visitors need moderator approval to open the game.

| Fern Switchback in 3D                                                                                   | Community Archipelago                                                                                 |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| ![A flowing channel and new woodland on the Fern Switchback island](docs/images/reddit-restoration.png) | ![Fern Switchback’s contributed postcard in the live archipelago](docs/images/reddit-archipelago.png) |

Both images are from the live Reddit playtest.

## How to play

1. Open the Reddit post and choose **Open the island**. Everyone starts with the same daily board, which rolls over at midnight UTC.
2. Pick a tool and select a patch. **Rain** moistens neighboring soil, **River** reconnects dry channels, **Plant** extends woodland, and **Meadow** creates wildflower habitat. Available tools vary by island.
3. Read the preview, then commit. Complete the visible objectives within the move budget. Use **Undo** and **Restart** to experiment.
4. Solve the island to replay your restoration or download its illustrated SVG postcard. Signed-in players can resume progress, build a streak, and revisit verified wins in **My islands**.

Start with **Practice → The Forgotten Spring** for the guided Rain and Plant tutorial. **Field map** switches to 2D with arrow-key navigation and Enter to select. The map also serves as the WebGL fallback. Sound starts muted, and motion follows your device preference.

## The Community Archipelago

After a verified daily win, choose **Add to archipelago** to share your island anonymously with the subreddit. The archipelago counts real contributions. Players unlock a contributed replay after solving the same island themselves. **Share result** provides a spoiler-free summary you can copy.

## How it works

- A deterministic TypeScript engine owns move legality, water connectivity, soil moisture, habitat, and winning. The client and server use the same engine.
- Devvit Web serves the Reddit post. React and React Three Fiber render the procedurally modeled island, and the 2D field map uses the same game state.
- The server replays submitted actions to verify results. Devvit Redis stores progress, verified runs, streaks, and one opt-in contribution per player and date.
- All 15 islands have reproducible solution witnesses. The schedule and ruleset versions keep past puzzles replayable.

## Develop locally

Requires Node.js 24 or newer and npm.

```sh
npm ci
npm run dev:local
```

The local preview opens Willow Run and the practice library. Use the Reddit installation for account features, verified daily results, and community data.

```sh
npm run lint
npm run format:check
npm run type-check
npm test
npm run validate:puzzles
npm run build
```

## Test on Reddit

Sign in with an account that owns the Devvit app and moderates the test subreddit. For local iteration, use the playtest command with a subreddit you moderate.

```sh
npm run login
npx devvit whoami
npm run dev -- YOUR_TEST_SUBREDDIT
```

In the subreddit header’s **⋯** menu, choose **Create a Pocket Planet playtest post**, then open the island. The [release checklist](docs/RELEASE.md) covers uploading and installing a specific version. See the [architecture](docs/ARCHITECTURE.md) and [project status](docs/PROJECT_STATUS.md) for implementation and verification details. [Official Reddit playtest guide](https://developers.reddit.com/docs/guides/tools/playtest)

## License

Pocket Planet is [MIT licensed](LICENSE). The procedural illustrations, geometry, icons, and synthesized game sounds were created for this project. See [third-party notices](THIRD_PARTY_NOTICES) for the adapted Devvit starter.
