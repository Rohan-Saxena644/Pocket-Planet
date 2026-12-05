import { MEADOW_MOISTURE } from './engine/rules.ts';
import type { Game, Terrain } from './engine/rules.ts';

const tileCode: Record<Terrain, string> = {
  grass: 'g',
  dry: 'd',
  forest: 'f',
  meadow: 'm',
  water: 'w',
  rock: 'r',
  bed: 'c',
  river: 'c',
  basin: 'b',
};

export function postcardCells(game: Game): string {
  const cells = Array<string>(25).fill('.');
  for (const tile of game.tiles) {
    const code = game.connectedWater.includes(tile.id)
      ? 'w'
      : tile.terrain === 'meadow' && tile.moisture >= MEADOW_MOISTURE
        ? 'a'
        : tileCode[tile.terrain];
    cells[tile.z * 5 + tile.x] = code;
  }
  return cells.join('');
}
