# Pocket Planet

Pocket Planet is an original daily ecosystem puzzle for Reddit Interactive Posts. A handcrafted floating island is the game board. Players restore it with a small move budget, and can then share verified islands in a community archipelago.

- Complete only the phase the user explicitly authorized. Phases 1–7 are authorized. Read [project status](docs/PROJECT_STATUS.md) before continuing.
- Prioritize understandable, enjoyable play, visual identity, daily variety, real Reddit-native interactions and then engineering complexity.
- Keep the engine pure TypeScript and deterministic. Three.js, React, browser time and animation never decide action legality, ecology or winning. Use bounded integer state and a versioned ruleset. Validate each released puzzle with a reproducible witness outside production responses.
- Daily identity comes from server UTC. Preserve the published calendar and ruleset mappings. Replay bounded action sequences on the server and compute all competitive results there. Use trusted Reddit identity. Make submissions and contributions idempotent.
- Preserve Devvit Web build and playtest conventions. Consult current official documentation and installed SDK types before changing platform code. Use React 19 with Fiber 9. Keep the renderer lightweight and preserve the keyboard-accessible 2D board.
- Use original procedural art, mobile-friendly hit areas, reduced-motion support and clear action previews. Use the same rules across renderers.
- Avoid external infrastructure, paid services, system installs and unrelated changes. Ask only for account, permission, service or unavoidable manual testing blockers. Never request credentials in chat.
- Create no public posts, communities, comments, app-review requests or YouTube uploads without explicit authorization. Use documented private playtesting. Record only verification actually performed.
- Check lint, types, tests, the puzzle validator and build where available. Update [status](docs/PROJECT_STATUS.md) with exact blockers before stopping. Commit authorized project work when Git access permits.

## Roadmap

1. One complete island, Rain and Plant, 3D and accessible map, Devvit playtest.
2. Add river connectivity, meadow tools, richer habitats, deterministic replays, practice and curated daily puzzles with reproducible validation.
3. Add UTC daily selection, Redis results and streaks, personal collection, verified shares and community archipelago. Schedule only as needed.
4. Refine art, onboarding, restoration effects, optional sound and measured mobile performance.
5. Verify the uploaded app and playable post, prepare Devpost and public repo materials, and produce a verified 50–59 second silent subtitled demo from actual gameplay. Preserve the private playtest workflow through the competition.

6. Improve competitive polish and release reliability. Defer live playtest, recording, and submission to the joint session.
7. Audit the judge experience, verify judging-week content, and fix confirmed release issues. Freeze features while completing live Reddit verification and submission materials.

See [game design](docs/GAME_DESIGN.md), [architecture](docs/ARCHITECTURE.md) and [art direction](docs/ART_DIRECTION.md).
