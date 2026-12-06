# Release candidate audit

Phase 7 started from Phase 6 commit `ebde767`, preserved in `pocket-planet-phase-6.bundle`. The release candidate passed the local checks below. Its production build and Reddit installation are still gated on installing the SDK. Freeze features and resolve live release failures before submitting.

## First visit through completion

| Judge step             | Observation                                                                                                                                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open the post          | Reviewed the inline cover and **Open the island** entry. Verify the real expand action and loading state in Reddit.                                                                                                           |
| Find the goal          | At 390px the local game showed the goals and move budget before the board. The field guide gave a concrete first step on Willow Run. Verify the ten-second comprehension target with a first-time player on a phone.          |
| Make a meaningful move | Preview shows terrain, legality, and advancing goals. In Willow Run the first repaired channel fills the basin and wets neighboring soil. Phase 7 keeps the outcome beside the tool and waits for a new patch selection.      |
| Discover strategy      | Honey Crossing rewards watering in the right order. Fern Switchback supports distinct water routes. The practice tutorial demonstrates how one Rain action can reach edge neighbors.                                          |
| Restore and revisit    | The local browser showed the restored island, postcard download, replay, and the collection. Two isolated test identities exercised the archipelago empty state, a single counted contribution per player, and spoiler locks. |
| Return tomorrow        | Today's island changes at midnight UTC. Streak and save/resume behavior passed service tests. Confirm persistence across a live day boundary.                                                                                 |

## Priorities

| Priority | Finding                                                                                           | Disposition                                                                                                                                                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| P0       | Production SDK install, build, uploaded version, and judge-accessible Reddit post are unverified. | `npm install` failed resolving `registry.npmjs.org`; `@devvit/start` and the CLI were unavailable. Follow [the release checklist](RELEASE.md) from a connected terminal, retain the lockfile, and verify the pinned installation.    |
| P1       | A successful placement could immediately show a red warning about the tile just changed.          | Fixed. Commit, undo, and restart clear the targeted patch. While playing, the inspector shows the last outcome until a patch is selected. Local Firefox checked the water outcome and disabled repeat placement at 390px and 1160px. |
| P2       | The first reveal, 3D touch selection, and effects need device observation.                        | Preserve the current scene until live testing gives evidence for a change. Check both detail settings, context failure, and reduced motion. Record observations on the tested device.                                                |
| P3       | More biomes, environmental modifiers, and post-rotation content.                                  | Defer until after judging. The current cycle covers the full judging window with distinct validated boards.                                                                                                                          |

### First river move, before and after

Both captures show the same successful move in the local 2D field map. The before capture was produced from the Phase 6 baseline.

| Phase 6                                                                                               | Phase 7                                                                                             |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| ![The basin fills but the inspector shows a red placement warning](images/local-placement-before.png) | ![The basin fills and the inspector reports spring water flowing](images/local-placement-after.png) |

### Judging schedule

Judging starts on December 9 at 00:00 PST and ends on December 16 at 18:00 PST. That is December 9 at 08:00 UTC through December 17 at 02:00 UTC. Each UTC date below has a separate validated solution within budget. The catalog and rules stay fixed. [Official timing](https://redditgameofday2026.devpost.com/rules)

| UTC date in December | Island         | Validated moves / budget |
| -------------------- | -------------- | ------------------------ |
| 9                    | Foxglove Bank  | 4 / 6                    |
| 10                   | Nectar Hollow  | 3 / 5                    |
| 11                   | Thimble Lake   | 5 / 7                    |
| 12                   | Alder Steps    | 4 / 6                    |
| 13                   | Clay Veil      | 2 / 4                    |
| 14                   | Meadow Morning | 4 / 6                    |
| 15                   | Two Springs    | 5 / 7                    |
| 16                   | The Last Lake  | 7 / 8                    |
| 17                   | Briar Refuge   | 6 / 8                    |

## Phase 6 competitive review

Reviewed the application, both renderers, simulation and puzzle catalog, server routes and Redis adapter, tests, deployment configuration, and release materials against the four official criteria. [Official judging criteria](https://redditgameofday2026.devpost.com/rules)

| Criterion               | Audit finding and change                                                                                                                                                                                                                                                           | Remaining live check                                                                                            |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Delightful UX           | The mobile board previously pushed objectives and the move budget below the fold. They now come before the board, with the selected tool and its confirmation ahead of the longer field guide. Invalid placements have a distinct text treatment and still explain how to recover. | Ask a fresh player to point out the goal and make a first move on a physical phone.                             |
| Polish                  | Completed islands were illustrated but could not leave the game as postcards. Download now generates a standalone SVG from the actual final board. Butterfly arrivals receive a short animation scoped to the changed habitat. Stalled requests now time out so players can retry. | Check SVG download and native sharing inside Reddit, and check 3D selection, reduced motion and fallback.       |
| Reddit-native community | The archipelago listed individual postcards without showing how much the group had restored. It now reports the total number shared in the selected day or week using the same index as the cards. Contribution remains opt-in and one per verified player per date.               | Confirm two genuine contributions from two accounts, a single count per account, and the same-day spoiler gate. |
| Daily Content           | All 15 dated puzzles have verified solutions. Honey Crossing has a moisture-dependent action order and Fern Switchback supports distinct water routes. Refreshing the daily challenge now preserves in-session practice progress and the selected mode.                            | Run a live UTC rollover with a signed-in account and confirm today’s result and streak after reload.            |

The published puzzle definitions and order are frozen. Existing variation comes from terrain, targets, budgets, water paths and available tools. Environmental modifiers would require new rules and fresh balancing, so this release keeps the existing ecosystem. The camera remains fixed and orthographic to keep touch selection predictable.

## Release risks

The submitted score is reconstructed server-side. The tested transaction adapter rejects stale progress and prevents duplicate wins and contributions. Actual Devvit Redis behavior, SDK compatibility, the installed post, and mobile GPU performance still require a live check. The full SDK build cannot run until npm access is restored. The Firefox harness covers the 2D experience with a local service adapter. See [project status](PROJECT_STATUS.md) and the [release checklist](RELEASE.md).
