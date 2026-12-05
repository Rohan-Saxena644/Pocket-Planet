# Game design

**A little world. A little time. A million possibilities.** A two-to-five-minute daily puzzle in which players turn a damaged floating island into a living diorama. Daily rotation and community features belong to later phases.

## The Forgotten Spring

The tutorial island is a 5 × 5 footprint with four missing corners. There are five moves. Wake the two named wildflower beds and build a single connected woodland of four tiles. A short field guide reacts to objective progress and can be toggled. On success the restored island stays visible, with its rabbit habitat and moves used.

- Each spot shares edges with up to four neighbors. Diagonals never count.
- Rain adds two moisture at the target and one to each adjacent soil tile, capped at three. Water and rock neither accept Rain as targets nor gain soil moisture. A shower that changes nothing is invalid.
- Plant turns grass or bare soil with at least two moisture into woodland and consumes one moisture there. Plants stay healthy at one or more moisture. There is no passive decay in this slice.
- Both seedbeds bloom at two moisture. The woodland goal uses the largest edge-connected component of healthy forest. It attracts one rabbit to the first tile of the qualifying component.
- A preview evaluates the same transition as commit. Valid moves cost one, invalid moves cost nothing, and undo removes the last action from the canonical history. Restart returns to the curated initial board.
- Complete both goals to win, even on the final move. With zero moves and an unmet goal the run ends. Undo and restart remain available.

Developer witness in the tests uses zero-based `x,z` IDs. Rain `1,2`, Rain `2,1`, Plant `2,1`, Plant `2,2`. The field map labels the same spots C2, B3, B3 and C3. The final planting can also happen at A4. The first shower reaches both beds, and the second moistens an edge-linked route south from the existing grove.
