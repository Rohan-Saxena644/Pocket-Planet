# Project status

**Phase 6 implementation ready for joint playtest.** The release audit and final submission materials are checked in. The deployed app and official judging links remain unverified in this workspace.

## Delivered

- Mobile objectives appear before the board. The main actions precede the longer field guide, and invalid placements have a distinct, readable explanation.
- Completed islands can be downloaded as illustrated SVG postcards. The archipelago reports genuine day and week contribution totals from its existing index. Sharing remains opt-in and replay access stays spoiler-gated.
- Requests time out with a retry path. A daily refresh keeps the active mode and committed practice moves. Butterfly arrivals have a brief animation. Published puzzles and rulesets remain reproducible.
- The [audit](RELEASE_AUDIT.md), [Devpost draft](DEVPOST.md), [deployment checklist](RELEASE.md), and [59-second demo plan](../demo/storyboard.md) cover the final playtest and submission.

## Verified

- Lint, formatting, scoped TypeScript and **45 tests** passed. The puzzle validator checked all **15** published islands. New regression coverage includes stalled requests, cancellation, API conflict messages, and contribution inventory across repeated writes and pages.
- Local Firefox ran the 2D game at 390px and 1160px with a local service adapter. It checked mobile goal order, standalone SVG generation, real totals from test contributions, spoiler access, and a simulated UTC rollover that preserved practice progress.
- npm lookup returned `ENOTFOUND` for `registry.npmjs.org`. The full SDK type check and production build stopped at missing dependencies, and `devvit` was unavailable. The lockfile, live Redis, Reddit webview, Three.js rendering, physical-device performance and judge access still need a live check.
- The 59-second subtitle track and export contract were checked locally. FFmpeg and actual Reddit footage remain pending for the final MP4.
- The workspace’s Git metadata remains read-only in the assistant session. Phase 5 and Phase 6 commits are preserved in the Phase 6 bundle.

## Joint playtest

Use the [deployment checklist](RELEASE.md) for the final build, private upload and pinned installation. Verify two signed-in accounts, touch and keyboard input, actual Redis behavior, native sharing, fallback, and the final app listing, subreddit and playable post links. Record the optional demo after the verification run.
