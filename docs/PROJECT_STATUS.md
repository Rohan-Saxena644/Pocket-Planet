# Project status

**Phase 2 gameplay implemented.** The full production build, dependency lockfile and Reddit/3D verification remain blocked by npm registry access. Phase 1's underlying Devvit playtest is still open.

## Implemented

- Ruleset 2 adds River and Meadow, spring connectivity, irrigated banks, blooming meadows, rabbit and butterfly habitats, objective previews and three restoration grades.
- The library contains 15 curated islands. Willow Run is fixed as the featured island and The Forgotten Spring remains the ruleset 1 tutorial. Practice retains separate in-session runs. Completed runs support manual and timed replay.
- Phase 2 stops at the curated library. Server UTC rotation, Reddit identity, persistence, submissions and community views are Phase 3 work.

## Verified on December 5, 2026

- Node.js 26.13.1, npm 11.20.0. Lint and formatting passed with locally available tooling. The scoped TypeScript check passed for the engine, library, validation scripts, tests and map.
- All 28 Vitest tests passed, including 240 seeded property cases for legal/illegal actions, undo and deterministic replay. The validator replayed winning witnesses for all 15 islands within budget and par.
- Headless Firefox passed an isolated 2D browser harness at 390px and 1160px. It exercised refusal of an invalid placement, River and Meadow previews, a win, manual replay in both directions, undo, restart, practice switching and separate featured/practice state. The harness exercised actual React components with the 3D route excluded from its build.
- `npm install` failed at `registry.npmjs.org` with `ENOTFOUND`. The full type check and build could not resolve Devvit, Hono and Three.js/Fiber. `npm run dev` stopped at `devvit: not found`. The 3D renderer, touch on physical hardware and Reddit hosting remain unverified.
- The sandbox still exposes an empty, read-only `.git`. The implementation commits are recoverable from `pocket-planet-phase-2.bundle`.

## Close the verification gaps

1. Run `npm install` from a network-enabled terminal to write the lockfile, then run the full checks in the [README](../README.md).
2. Sign in with Reddit, upload and start a private playtest. Open the interactive post and check the full game on desktop and physical mobile. Record the actual post URL, version and results.

## Next phase

Phase 3 awaits explicit authorization. Add server-authoritative UTC rotation, Redis-backed progress, server-verified submissions, streaks and the community archipelago.
