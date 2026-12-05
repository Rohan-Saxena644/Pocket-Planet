# Project status

**Phase 5 partially completed.** The release materials and demo workflow are ready for the live Reddit run. The upload, judge-accessible post, and video are pending.

## Delivered

- Pocket Planet implements the 15-puzzle UTC rotation, the deterministic ecosystem, resumable progress, and server-verified results and replays. The game also has ranked daily results, streaks, personal islands, and the opt-in Community Archipelago.
- The README includes two labeled local screenshots. The [Devpost draft](DEVPOST.md) and [release checklist](RELEASE.md) describe the game, deployment and access steps, and assets still to collect.
- The [demo package](../demo/storyboard.md) includes a six-shot storyboard, English subtitles, a recording guide, and an export script that verifies a 55-second 1080p silent MP4.

## Verified on December 5, 2026

- Lint, formatting, scoped TypeScript, all 42 tests, and witnesses for all 15 puzzles passed with cached tools. Previous Firefox checks exercised the 2D game at 390px and 1160px, including reduced motion, sharing and replay, with a local in-memory store.
- The demo script passed shell syntax, caption alignment and a shell harness for argument handling and missing, short, duplicate-output, and audio-contaminated export cases. The harness used command substitutes. FFmpeg and ffprobe are absent, and there is no final MP4 or captured Reddit footage.
- npm registry lookup failed with `ENOTFOUND`. The CLI was unavailable and the full SDK type check and build stopped at missing dependencies. The lockfile, Reddit upload, live Redis, 3D and device verification are pending.
- Local `main` and `origin/main` match the Phase 4 commit. Direct GitHub verification is blocked by DNS. The sandbox mounted `.git` read-only, so the Phase 5 commits are available in `pocket-planet-phase-5.bundle`.

## Release blockers

1. Complete npm installation and the Devvit browser sign-in and upload in a network-enabled terminal. Install the exact uploaded version in the authorized test subreddit and verify the actual listing, subreddit and playable post URLs. See the [release checklist](RELEASE.md).
2. Confirm judging access and run the two-account test and physical-device checks. The submission closes **December 8 at 6:00 PM PST / December 9 at 7:30 AM IST**. [Official hackathon rules](https://redditgameofday2026.devpost.com/rules)
3. Record the optional demo from the installed post. The [recording guide](../demo/recording-guide.md) covers footage and FFmpeg setup. Video hosting and Devpost submission remain account actions for the project owner.
