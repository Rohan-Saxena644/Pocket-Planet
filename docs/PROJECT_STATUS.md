# Project status

**Phase 7 release candidate ready for live verification.** Freeze feature work. The production build, Reddit installation, and official judging links remain unverified in this workspace.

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
- `npm install` failed with `ENOTFOUND registry.npmjs.org`. The full SDK type check and production build stopped at missing dependencies, and `npm run dev` could not find the Devvit CLI. The lockfile, live Redis, Reddit webview, Three.js rendering, physical-device performance and judge access still need a live check.
- The 59-second demo export script passed its shell contract using test doubles. The real export, YouTube thumbnail and Devpost gallery still need live Reddit footage, FFmpeg, and a playback check.
- Phase 6 is recoverable at `ebde767` via the Phase 6 bundle. Workspace Git metadata is read-only in this session.

## Joint playtest

Use the [deployment checklist](RELEASE.md) for the final build, private upload and pinned installation. Verify two signed-in accounts, touch and keyboard input, actual Redis behavior, native sharing, fallback, and the final app listing, subreddit and playable post links. Record the optional demo after the verification run.
