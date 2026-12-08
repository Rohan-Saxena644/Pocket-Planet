# Pocket Planet — Devpost draft

**A little world. A little time. A million possibilities.**

Repair rivers, grow habitats, and turn a tiny island into a postcard your subreddit can add to its shared archipelago.

## Inspiration

I wanted a daily puzzle where the reward is something you made. A tiny island is small enough to understand at a glance, but a dry river and a disconnected woodland give it room for surprises. One repaired channel can water a whole bank. A single meadow can turn two quiet patches into butterfly habitat. The daily format gives everyone the same starting point and makes it interesting to compare what they restored.

## What it does

Pocket Planet is a daily ecosystem puzzle for Reddit Interactive Posts. At midnight UTC, everyone gets the same island, restoration goals, and move budget. Repair a channel to water the land beside it, then grow the woodland and meadows that attract wildlife. Each turn tells you what changed, and you can preview and undo moves while experimenting. A finished island becomes a downloadable illustrated postcard with a replay of your restoration.

Signed-in players can resume the current puzzle, collect verified islands, and build a daily streak. After solving, they can choose to add their island to the subreddit’s Community Archipelago. The weekly collection shows how many islands the subreddit has shared and lets players compare different approaches to the same starting board. The final layout and replay stay hidden until you solve the same daily puzzle yourself. Share result gives you a short summary that keeps your actual moves a surprise.

## How we built it

The game uses Devvit Web, React, Vite, TypeScript, Three.js, and React Three Fiber. The miniature islands and postcards use original procedural geometry and illustrations. The 3D scene renders on demand and has a low-detail setting. The keyboard-accessible field map uses the same game state, and motion follows the device preference.

A shared TypeScript engine resolves water along connected channels, then updates moisture and habitat. The server replays submitted moves to verify a result. Devvit Redis stores progress, results, and compact action histories for the archipelago. Every puzzle in the 15-island rotation has a validated solution.

## Challenges we ran into

We needed predictable tile selection on an irregular floating island. We separated the surfaces used for selection from the trees, rocks, and other decorative meshes. In local playtesting, a successfully repaired channel immediately showed an invalid placement because the inspector was still targeting it. The inspector now clears the target and tells the player what changed, such as spring water reaching the channel.

Concurrent saves and share retries created another constraint. The game stores one verified result and one optional contribution per account and date. Local tests exercised collisions between those requests. The final in-Reddit check remains pending.

## Accomplishments we’re proud of

Watching water move through a repaired channel and wake the flowers downstream makes a turn feel consequential. The same engine powers the island, the field map, and every replay. The 15 validated puzzles vary the problems players solve, from a single well-placed shower to routing springs around stone and linking woodland habitats. In the archipelago, a finished island can become both a community postcard and a solution worth comparing.

## What we learned

A handful of rules made better puzzles once we could show their consequences directly. A move that advances two objectives does more for the game than a more elaborate environmental model. Making the game replayable from a short action list also gave us a straightforward way to recover progress, test puzzles, and verify results.

## What’s next

New seasonal islands, more habitat shapes, and a way for Reddit communities to suggest future puzzles.

## Technologies used

Reddit Devvit Web and Redis, TypeScript, React, Three.js, React Three Fiber, Hono, Vite, Vitest, fast-check, and the Web Audio API.

## Testing instructions

1. Open the linked Reddit game post and choose **Open the island**.
2. Play the UTC daily challenge or choose **Practice** and **The Forgotten Spring** for a guided Rain-and-Plant introduction.
3. On the daily island, select a tool and a patch, review the placement preview, and confirm. Complete the visible objectives within the move budget.
4. After a signed-in daily win, choose **Add to archipelago** and confirm. **Compare today’s solutions** shows contributions on your solved daily island. **Reveal replay** opens the selected contribution after its spoiler notice.
5. **My islands** reopens your verified restorations. **Share result** offers the Reddit share sheet and a copyable, spoiler-free summary. The **Field map** remains available for keyboard play.

## Suggested gallery

- The unrestored daily island inside its Reddit post, with the objectives in frame.
- A connected channel watering a neighboring patch during an actual turn.
- The verified result and its illustrated postcard.
- The real archipelago after consenting players contribute. Use the actual empty state if no contributions are available.

## Submission inventory

| Field          | Status                                                                                                                                                                      |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App listing    | Uploaded as `pocketplanet-rs@0.0.1`. Confirm judge access. [Pocket Planet on Reddit for Developers](https://developers.reddit.com/apps/pocketplanet-rs)                     |
| Test subreddit | Private test community with Devvit Admin Helper 0.0.6 installed. [r/PocketPlanetRStest](https://www.reddit.com/r/PocketPlanetRStest/)                                       |
| Playable post  | Opened by the owner in desktop Firefox. [Pocket Planet Interactive Post](https://www.reddit.com/r/PocketPlanetRStest/comments/1yfau7p/pocket_planet_restore_todays_island/) |
| Public source  | Public repository confirmed in GitHub. [Pocket Planet on GitHub](https://github.com/Rohan-Saxena644/Pocket-Planet)                                                          |
| Optional video | 55-second silent 1080p demo from live Reddit footage, linked in the Devpost submission.                                                                                     |

The owner confirmed that the Devpost entry was submitted. See the [release checklist](RELEASE.md) for availability checks during judging.
