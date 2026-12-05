import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  MAX_MOISTURE,
  TOOLS,
  apply,
  replay,
  replaySteps,
  start,
  undo,
} from '../src/shared/engine/rules.ts';
import type { Action, Game, Result } from '../src/shared/engine/rules.ts';
import {
  ecosystemPuzzles,
  featuredPuzzle,
  puzzleCatalog,
} from '../src/shared/puzzles/catalog.ts';
import { witnesses } from '../scripts/puzzle-witnesses.ts';

function play(
  state: Game,
  tool: Action['tool'],
  tileId: string,
): Extract<Result, { ok: true }> {
  const result = apply(state, { tool, tileId });
  if (!result.ok) throw new Error(result.reason);
  return result;
}

describe('ecosystem rules', () => {
  it('lets disconnected channels be dug but wets no banks until they reach a source', () => {
    const puzzle = ecosystemPuzzles.find(({ id }) => id === 'thimble-lake')!;
    const dry = play(start(puzzle), 'river', '2,1');
    expect(dry.changed).toEqual(['2,1']);
    expect(dry.state.connectedWater).toEqual(['0,1']);
    expect(dry.state.goals[0].value).toBe(0);
    expect(dry.state.tiles.find(({ id }) => id === '4,1')?.moisture).toBe(1);
    const upstream = play(
      play(dry.state, 'river', '0,2').state,
      'river',
      '1,2',
    ).state;
    const connection = play(upstream, 'river', '2,2');
    expect(connection.events).toContain('water-flowed');
    expect(connection.changed).toEqual(
      expect.arrayContaining(['2,1', '3,1', '4,1']),
    );
    expect(connection.state.connectedWater).toContain('3,1');
    expect(connection.state.goals[0].value).toBe(1);
    expect(
      connection.state.tiles.find(({ id }) => id === '4,1')?.moisture,
    ).toBe(2);
    expect(undo(connection.state)).toEqual(upstream);
  });

  it('wet banks can enable Meadow and a connection between blooms counts both habitats', () => {
    const puzzle = ecosystemPuzzles.find(({ id }) => id === 'honey-crossing')!;
    const game = start(puzzle);
    const tooDry = apply(game, { tool: 'meadow', tileId: '3,1' });
    expect(tooDry.ok).toBe(false);
    expect(tooDry.state).toBe(game);
    const river = play(game, 'river', '1,1').state;
    const first = play(river, 'meadow', '3,1');
    expect(first.state.pollinators).toEqual(['3,1']);
    const second = play(first.state, 'meadow', '3,0');
    expect(second.state.status).toBe('won');
    expect(second.state.pollinators).toEqual(['3,0', '3,1']);
    expect(second.state.rabbit).toBeUndefined();
  });

  it('blocks unavailable tools and refuses to dig outside a marked bed', () => {
    const initial = start(featuredPuzzle);
    const unavailable = apply(initial, { tool: 'plant', tileId: '2,0' });
    expect(unavailable).toMatchObject({
      ok: false,
      state: initial,
      reason: expect.stringMatching(/unavailable/),
    });
    const wrongTerrain = apply(initial, { tool: 'river', tileId: '2,0' });
    expect(wrongTerrain).toMatchObject({
      ok: false,
      state: initial,
      reason: expect.stringMatching(/marked dry channel/),
    });
  });

  it('awards each documented restoration grade and permits winning on the final move', () => {
    const game = start(featuredPuzzle);
    const harmony = replay(featuredPuzzle, witnesses[featuredPuzzle.id]);
    expect(harmony).toMatchObject({
      status: 'won',
      grade: 'Perfect Harmony',
      remaining: 2,
    });
    const extra = play(game, 'rain', '4,3').state;
    const budget = play(extra, 'rain', '4,1').state;
    for (const [initial, grade, remaining] of [
      [extra, 'Flourishing', 1],
      [budget, 'Restored', 0],
    ] as const) {
      const river = play(initial, 'river', '1,1').state;
      const result = play(river, 'meadow', '2,0');
      expect(result.state).toMatchObject({ status: 'won', grade, remaining });
    }
  });

  it('has distinct valid water routes through Fern Switchback', () => {
    const island = ecosystemPuzzles.find(({ id }) => id === 'fern-switchback')!;
    const first = witnesses[island.id];
    const second = first.map((action) =>
      action.tileId === '2,1' ? { ...action, tileId: '1,2' } : action,
    );
    const a = replay(island, first);
    const b = replay(island, second);
    expect(a?.status).toBe('won');
    expect(b?.status).toBe('won');
    expect(b?.connectedWater).not.toEqual(a?.connectedWater);
  });

  it.each(puzzleCatalog)('replays every committed move on $title', (puzzle) => {
    const actions = witnesses[puzzle.id];
    const states = replaySteps(puzzle, actions)!;
    expect(states).toHaveLength(actions.length + 1);
    expect(states[0]).toEqual(start(puzzle));
    expect(states.at(-1)).toMatchObject({ status: 'won', history: actions });
    for (const [index, state] of states.entries()) {
      expect(state.history).toEqual(actions.slice(0, index));
      if (index) expect(undo(state)).toEqual(states[index - 1]);
    }
  });

  it('preserves invariants over arbitrary action sequences', () => {
    const action = fc.record({
      tool: fc.constantFrom(...TOOLS),
      tileId: fc
        .tuple(fc.integer({ min: -1, max: 5 }), fc.integer({ min: -1, max: 5 }))
        .map(([x, z]) => `${x},${z}`),
    });
    fc.assert(
      fc.property(
        fc.constantFrom(...puzzleCatalog),
        fc.array(action, { maxLength: 35 }),
        (puzzle, actions) => {
          let current = start(puzzle);
          for (const action of actions) {
            const result = apply(current, action);
            expect(apply(current, action)).toEqual(result);
            if (!result.ok) {
              expect(result.state).toBe(current);
              continue;
            }
            expect(result.state.remaining).toBe(current.remaining - 1);
            expect(undo(result.state)).toEqual(current);
            current = result.state;
            expect(current.remaining).toBeGreaterThanOrEqual(0);
            expect(current.tiles.map(({ id }) => id)).toEqual(
              puzzle.tiles.map(({ id }) => id),
            );
            for (const tile of current.tiles) {
              expect(
                Number.isInteger(tile.moisture) &&
                  tile.moisture >= 0 &&
                  tile.moisture <= MAX_MOISTURE,
              ).toBe(true);
              const initial = puzzle.tiles.find(({ id }) => id === tile.id)!;
              if (
                initial.terrain === 'rock' ||
                initial.terrain === 'water' ||
                initial.terrain === 'basin'
              ) {
                expect(tile).toEqual(initial);
              }
              if (tile.terrain === 'river') expect(initial.terrain).toBe('bed');
              if (tile.terrain === 'forest')
                expect(tile.moisture).toBeGreaterThan(0);
            }
          }
          expect(replay(puzzle, current.history)).toEqual(current);
        },
      ),
      { seed: 331, numRuns: 240 },
    );
  });
});
