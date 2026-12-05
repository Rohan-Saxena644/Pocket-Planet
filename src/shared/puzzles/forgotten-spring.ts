import type { TutorialPuzzle, Terrain, Tile } from '../engine/rules.ts';

const map = ['.FFG.', 'WWDDG', 'WMDDG', 'GMRDG', '.RGG.'];
const terrain: Record<string, { terrain: Terrain; moisture: number }> = {
  F: { terrain: 'forest', moisture: 2 },
  G: { terrain: 'grass', moisture: 2 },
  W: { terrain: 'water', moisture: 3 },
  D: { terrain: 'dry', moisture: 1 },
  M: { terrain: 'meadow', moisture: 1 },
  R: { terrain: 'rock', moisture: 0 },
};

export const forgottenSpring: TutorialPuzzle = {
  id: 'forgotten-spring',
  title: 'The Forgotten Spring',
  ruleset: 1,
  moves: 5,
  seedbeds: ['1,2', '1,3'],
  woodlandTarget: 4,
  tiles: map.flatMap((row, z) =>
    [...row].flatMap((cell, x): Tile[] => {
      const ground = terrain[cell];
      return ground ? [{ id: `${x},${z}`, x, z, ...ground }] : [];
    }),
  ),
};
