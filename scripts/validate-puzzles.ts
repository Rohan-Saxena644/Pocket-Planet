import { strict as assert } from 'node:assert';
import { MAX_MOISTURE, apply, start } from '../src/shared/engine/rules.ts';
import { puzzleCatalog } from '../src/shared/puzzles/catalog.ts';
import { witnesses } from './puzzle-witnesses.ts';

assert.equal(
  new Set(puzzleCatalog.map(({ id }) => id)).size,
  puzzleCatalog.length,
  'Puzzle IDs must be unique',
);
assert.deepEqual(
  Object.keys(witnesses).sort(),
  puzzleCatalog.map(({ id }) => id).sort(),
  'Every island needs a witness',
);

for (const puzzle of puzzleCatalog) {
  const ids = new Set(puzzle.tiles.map(({ id }) => id));
  assert.equal(
    ids.size,
    puzzle.tiles.length,
    `${puzzle.id}: duplicate tile IDs`,
  );
  for (const { id, x, z, moisture } of puzzle.tiles) {
    assert.ok(
      Number.isInteger(x) &&
        Number.isInteger(z) &&
        x >= 0 &&
        z >= 0 &&
        x < 5 &&
        z < 5 &&
        id === `${x},${z}`,
      `${puzzle.id}: invalid tile coordinates`,
    );
    assert.ok(
      Number.isInteger(moisture) && moisture >= 0 && moisture <= MAX_MOISTURE,
      `${puzzle.id}: invalid moisture`,
    );
  }
  if (puzzle.ruleset === 2) {
    assert.ok(
      puzzle.par > 0 && puzzle.par <= puzzle.moves,
      `${puzzle.id}: invalid par`,
    );
    for (const objective of puzzle.objectives) {
      if ('tileIds' in objective) {
        assert.ok(
          objective.tileIds.length > 0 &&
            new Set(objective.tileIds).size === objective.tileIds.length,
          `${puzzle.id}: missing or duplicate objective tiles`,
        );
        const terrain = objective.id === 'water' ? 'basin' : 'meadow';
        assert.ok(
          objective.tileIds.every((id) =>
            puzzle.tiles.some(
              (tile) => tile.id === id && tile.terrain === terrain,
            ),
          ),
          `${puzzle.id}: invalid ${terrain} objective tile`,
        );
      }
    }
  }

  let game = start(puzzle);
  assert.equal(
    game.status,
    'playing',
    `${puzzle.id}: already complete at the start`,
  );
  for (const action of witnesses[puzzle.id]) {
    const result = apply(game, action);
    assert.ok(
      result.ok,
      `${puzzle.id}: ${action.tool} at ${action.tileId} failed: ${result.ok ? '' : result.reason}`,
    );
    game = result.state;
  }
  assert.equal(
    game.status,
    'won',
    `${puzzle.id}: witness did not restore the island`,
  );
  assert.equal(
    game.grade,
    'Perfect Harmony',
    `${puzzle.id}: witness exceeded par`,
  );
  console.log(`${puzzle.title} — ${game.history.length}/${puzzle.moves} moves`);
}

console.log(`Validated ${puzzleCatalog.length} islands.`);
