# Project status

**Phase 7 release candidate uploaded as `pocketplanet-rs@0.0.1`.** Feature work is frozen. The app was installed in a manually created private test community. The owner opened the Reddit post and showed the 3D island in desktop Firefox. The owner’s installation listing confirms both Pocket Planet 0.0.1 and Devvit Admin Helper 0.0.6 in the private test community. The owner confirmed submission on Devpost. Public access to the Reddit post and persistence across reopening were not independently verified. [App listing](https://developers.reddit.com/apps/pocketplanet-rs) · [Test subreddit](https://www.reddit.com/r/PocketPlanetRStest/) · [Playable post](https://www.reddit.com/r/PocketPlanetRStest/comments/1yfau7p/pocket_planet_restore_todays_island/)

## Delivered

- Successful moves report their environmental outcome next to the selected tool. Undo and restart also clear the tile selection, leaving a fresh placement preview for the next patch.
- The [judge audit](RELEASE_AUDIT.md) records the Phase 6 baseline, local before-and-after screenshots, and a verified puzzle for each of the nine UTC dates that overlap judging.
- Mobile objectives appear before the board. The main actions precede the longer field guide, and invalid placements have a distinct, readable explanation.
- Completed islands can be downloaded as illustrated SVG postcards. The archipelago reports genuine day and week contribution totals from its existing index. Sharing remains opt-in and replay access stays spoiler-gated.
- Requests time out with a retry path. A daily refresh keeps the active mode and committed practice moves. Butterfly arrivals have a brief animation. Published puzzles and rulesets remain reproducible.
- The [audit](RELEASE_AUDIT.md), [Devpost draft](DEVPOST.md), [deployment checklist](RELEASE.md), and [59-second demo plan](../demo/storyboard.md) cover the final playtest and submission.

## Verified

- Lint, formatting, scoped TypeScript for the tests and validator, and **46 tests** passed using cached tooling. The puzzle validator checked all **15** islands.
- Local Firefox ran the 2D game at 390px and 1160px with an in-memory service adapter. It checked first-move feedback, mobile goal order, keyboard navigation, standalone SVG generation, totals from test contributions, spoiler access, and a simulated UTC rollover that preserved practice progress. The 390px check also passed with reduced motion enabled.
- The owner’s terminal installed dependencies, passed lint, formatting, both TypeScript checks, all 46 tests, the 15-puzzle validator and the production build, then pushed the lockfile as `ed4cbd1`. Vite reported a chunk-size warning. The owner’s desktop Firefox screenshot confirms the expanded Reddit webview and initial Three.js render. Live Redis writes, touch on a physical device, and judge access still need a live check.
- The owner’s desktop screenshot shows a verified Honey Crossing daily win in three of five moves, two pollinator meadows, and a one-day streak. The owner’s December 8 UTC recordings also show Fern Switchback, its verified restoration, and the real contributed island in the subreddit archipelago. Reopen the post to confirm persistence.
- The owner’s two live Reddit recordings were cut into a 55-second 1920 × 1080 WebM with burned-in English subtitles and no audio track. GStreamer discovered and decoded the full export. The video, thumbnail, and two screenshots are in the local ignored directory `demo/output/`. The owner uploaded the demo to YouTube and added the link to the Devpost submission. Signed-out playback was not independently verified.
- Phase 6 is recoverable at `ebde767` via the Phase 6 bundle. Workspace Git metadata is read-only in this session.

## Release handoff

Keep the installed release and playable post available through judging. If the subreddit becomes public, verify the post from a signed-out browser. The [release checklist](RELEASE.md) records the remaining independent-account and device checks.
