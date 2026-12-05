import type { Action, Tool } from '../src/shared/engine/rules.ts';

function moves(...steps: readonly (readonly [Tool, string])[]): Action[] {
  return steps.map(([tool, tileId]) => ({ tool, tileId }));
}

export const witnesses: Readonly<Record<string, readonly Action[]>> = {
  'forgotten-spring': moves(
    ['rain', '1,2'],
    ['rain', '2,1'],
    ['plant', '2,1'],
    ['plant', '2,2'],
  ),
  'willow-run': moves(['river', '1,1'], ['meadow', '2,0']),
  mossbridge: moves(
    ['rain', '1,1'],
    ['plant', '1,1'],
    ['plant', '1,2'],
    ['meadow', '0,1'],
  ),
  'foxglove-bank': moves(
    ['rain', '1,1'],
    ['plant', '2,0'],
    ['plant', '2,1'],
    ['plant', '3,0'],
  ),
  'honey-crossing': moves(
    ['river', '1,1'],
    ['meadow', '3,1'],
    ['meadow', '3,0'],
  ),
  'nectar-hollow': moves(['rain', '2,0'], ['meadow', '1,0'], ['rain', '3,4']),
  'thimble-lake': moves(
    ['river', '0,2'],
    ['river', '1,2'],
    ['river', '2,2'],
    ['river', '2,1'],
    ['meadow', '3,0'],
  ),
  'alder-steps': moves(
    ['plant', '2,0'],
    ['plant', '3,0'],
    ['plant', '3,1'],
    ['meadow', '4,1'],
  ),
  'clay-veil': moves(['river', '3,1'], ['rain', '4,1']),
  'meadow-morning': moves(
    ['plant', '2,0'],
    ['plant', '3,0'],
    ['meadow', '2,1'],
    ['rain', '2,2'],
  ),
  'fern-switchback': moves(
    ['river', '1,1'],
    ['river', '2,1'],
    ['river', '2,2'],
    ['plant', '2,0'],
    ['plant', '3,0'],
    ['plant', '3,1'],
  ),
  'two-springs': moves(
    ['river', '1,1'],
    ['river', '1,2'],
    ['plant', '1,4'],
    ['plant', '2,4'],
    ['plant', '3,4'],
  ),
  'last-lake': moves(
    ['river', '2,1'],
    ['river', '3,1'],
    ['river', '3,2'],
    ['plant', '1,0'],
    ['plant', '2,0'],
    ['plant', '3,0'],
    ['plant', '4,0'],
  ),
  'briar-refuge': moves(
    ['river', '1,1'],
    ['river', '2,1'],
    ['plant', '2,4'],
    ['plant', '3,4'],
    ['plant', '2,3'],
    ['meadow', '1,3'],
  ),
  'golden-estuary': moves(
    ['river', '1,1'],
    ['river', '3,1'],
    ['rain', '2,3'],
    ['plant', '2,3'],
    ['plant', '2,4'],
    ['plant', '3,4'],
    ['meadow', '4,3'],
  ),
};
