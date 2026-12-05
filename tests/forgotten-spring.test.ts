import { describe, expect, it } from 'vitest';
import { apply, replay, start, undo } from '../src/shared/engine/rules.ts';
import type { Action, Game, Result } from '../src/shared/engine/rules.ts';
import { forgottenSpring } from '../src/shared/puzzles/forgotten-spring.ts';

const witness = [
  { tool: 'rain', tileId: '1,2' },
  { tool: 'rain', tileId: '2,1' },
  { tool: 'plant', tileId: '2,1' },
  { tool: 'plant', tileId: '2,2' },
] as const satisfies readonly Action[];

function commit(state: Game, action: Action): Extract<Result, { ok: true }> {
  const result = apply(state, action);
  if (!result.ok) throw new Error(result.reason);
  return result;
}

describe('The Forgotten Spring', () => {
  it('starts with two dry beds, two connected trees and five moves', () => {
    const game = start(forgottenSpring);
    expect(game.goals.map(({ value, target }) => [value, target])).toEqual([
      [0, 2],
      [2, 4],
    ]);
    expect(game.remaining).toBe(5);
    expect(game.rabbit).toBeUndefined();
    expect(game.status).toBe('playing');
  });

  it('waters the center and edge neighbors, leaving diagonals and water untouched', () => {
    const startState = start(forgottenSpring);
    const rain = commit(startState, witness[0]);
    expect(rain.changed).toEqual(['1,2', '2,2', '1,3']);
    expect(rain.events).toContain('meadow-bloomed');
    expect(rain.state.goals[0].value).toBe(2);
    expect(rain.state.tiles.find(({ id }) => id === '2,1')?.moisture).toBe(1);
    expect(rain.state.tiles.find(({ id }) => id === '0,2')).toBe(
      startState.tiles.find(({ id }) => id === '0,2'),
    );
    expect(startState.goals[0].value).toBe(0);
  });

  it('rejects Plant on dry soil, Rain on water or rock, and taps outside the island', () => {
    const game = start(forgottenSpring);
    for (const action of [
      { tool: 'plant', tileId: '2,1' },
      { tool: 'rain', tileId: '0,2' },
      { tool: 'rain', tileId: '2,3' },
      { tool: 'rain', tileId: '0,0' },
    ] satisfies Action[]) {
      const result = apply(game, action);
      expect(result.ok).toBe(false);
      expect(result.state).toBe(game);
      expect(result.state.remaining).toBe(5);
    }
  });

  it('consumes one moisture on planting and ignores diagonally separated woods', () => {
    const game = start(forgottenSpring);
    const result = commit(game, { tool: 'plant', tileId: '4,1' });
    expect(result.state.tiles.find(({ id }) => id === '4,1')).toMatchObject({
      terrain: 'forest',
      moisture: 1,
    });
    expect(result.state.goals[1].value).toBe(2);
  });

  it('restores the spring in four moves with a deterministic witness', () => {
    const restored = replay(forgottenSpring, witness);
    expect(restored).toMatchObject({
      status: 'won',
      remaining: 1,
      rabbit: '1,0',
      history: [...witness],
    });
    expect(restored?.goals.map(({ value }) => value)).toEqual([2, 4]);
    expect(replay(forgottenSpring, witness)).toEqual(restored);
    expect(replay(forgottenSpring, [...witness, witness[1]])).toBeUndefined();
    expect(
      replay(forgottenSpring, [
        ...witness.slice(0, 3),
        { tool: 'plant', tileId: '3,0' },
      ])?.status,
    ).toBe('won');
  });

  it('undoes to the previous canonical history and restart reconstructs the original island', () => {
    const initial = start(forgottenSpring);
    const first = commit(initial, witness[0]).state;
    expect(undo(first)).toEqual(initial);
    const restored = witness.reduce(
      (current, action) => commit(current, action).state,
      initial,
    );
    expect(undo(restored)).toEqual(
      replay(forgottenSpring, witness.slice(0, 3)),
    );
    expect(start(restored.puzzle)).toEqual(initial);
    expect(undo(initial)).toBe(initial);
  });

  it('caps moisture and stops play when the budget is exhausted', () => {
    const noForest = ['1,2', '1,2', '2,1', '3,3', '2,4'].map(
      (tileId): Action => ({ tool: 'rain', tileId }),
    );
    const spent = replay(forgottenSpring, noForest);
    expect(spent).toMatchObject({ remaining: 0, status: 'spent' });
    expect(
      spent?.tiles.every(({ moisture }) => moisture >= 0 && moisture <= 3),
    ).toBe(true);
    expect(replay(forgottenSpring, [...noForest, witness[0]])).toBeUndefined();
  });
});
