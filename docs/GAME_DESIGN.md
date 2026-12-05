# Game design

**A little world. A little time. A million possibilities.** Pocket Planet is a two-to-five-minute restoration puzzle. Use a small set of tools to turn a damaged floating island into a living diorama.

## Ruleset 2

- Patches connect along shared edges. Diagonals do not carry water or connect habitats. Soil moisture is a bounded integer from zero to three.
- **Rain** adds two moisture to the chosen soil patch and one to edge-adjacent soil. Rain that changes nothing is invalid.
- **Plant** turns grass or bare soil with at least two moisture into woodland and consumes one moisture. Healthy woodland has at least one moisture.
- **River** opens a marked dry channel. Distance to a spring does not affect whether the channel can be dug. Until a continuous open route reaches a spring it stays dry. An open channel or basin can carry water along the route. Filled water patches bring neighboring soil to at least two moisture, resolving after each move and at the start.
- **Meadow** sows wildflowers on grass or bare soil with at least two moisture. Existing seedbeds bloom at the same threshold.
- A blooming meadow that touches healthy woodland or another blooming meadow supports butterflies. Each qualifying patch counts toward the pollinator objective. Four connected healthy woodland tiles provide rabbit shelter. A wildlife objective counts the two habitat types, rather than individual animals.
- Previews use the actual transition. Valid committed moves cost one. Undo removes the last entry from history and restart reconstructs the initial island. Win by completing all goals, including on the last move. A replay reconstructs the initial island and every committed step.
- **Perfect Harmony** is a win at or under the island's par. **Flourishing** is a win above par with a move to spare. **Restored** is a win on the last move. Par is a curated target verified by a witness, rather than a claim of optimality.

Resolution order is tool effect, water connectivity and irrigation, woodland/blooms/habitats, objectives and grade, then environmental events and changed IDs. Updates use complete board snapshots at each stage. Nothing decays per turn or uses real-time weather.

## Island collection

**Willow Run** opens the daily rotation and introduces River and Meadow. **Practice** includes 15 curated islands across channel routing, woodland corridors, pollinator pairs, rain efficiency and mixed habitat objectives. Each board has two or three goals and a stored witness that meets its budget. Switching modes or practice islands preserves separate runs while the app is open. Signed-in daily runs are also saved in Devvit Redis.

**The Forgotten Spring** preserves ruleset 1. It gives five moves to water two adjacent wildflower beds and build four connected trees using Rain and Plant. Its freshwater is decorative for this tutorial. Rain C2, Rain B3, Plant B3, Plant C3 is a verified four-move solution.

## Daily and community

Server UTC selects the island every day from a frozen 15-day rotation. A signed-in player’s first verified win becomes their daily result. Ranking uses moves among successful players, with equal moves sharing a place. Consecutive verified UTC days grow a streak. Guests can play during the open session, and practice has its own separate history.

Players can share once per verified day. The archipelago groups those contributions by Monday-start UTC weeks and shows a spoiler-free silhouette until the viewer earns a verified win on the same date. Players can compare today’s solutions directly from a win. Personal islands are reconstructed from verified histories. An explicit confirmation precedes revealing a shared action sequence.
