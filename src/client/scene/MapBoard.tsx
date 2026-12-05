import type { KeyboardEvent } from 'react';
import { MEADOW_MOISTURE, isSoil } from '../../shared/engine/rules.ts';
import type { Game, Terrain, Tile } from '../../shared/engine/rules.ts';
import { Icon } from '../icons.tsx';
import type { IslandProps } from './types.ts';

const terrainIcons = {
  grass: 'grass',
  dry: 'dry',
  forest: 'tree',
  meadow: 'flower',
  water: 'water',
  rock: 'rock',
  bed: 'channel',
  river: 'channel',
  basin: 'basin',
} as const;
export const terrainNames: Record<Terrain, string> = {
  grass: 'Grassland',
  dry: 'Bare soil',
  forest: 'Woodland',
  meadow: 'Wildflower bed',
  water: 'Spring water',
  rock: 'Rock',
  bed: 'Dry channel bed',
  river: 'Restored channel',
  basin: 'Dry basin',
};
export const moistureNames = ['Parched', 'Dry', 'Moist', 'Soaked'];

export function tileCoordinate(tile: Tile) {
  return `${String.fromCharCode(65 + tile.z)}${tile.x + 1}`;
}

export function tileLabel(tile: Tile, game?: Game) {
  const flowing = game?.connectedWater.includes(tile.id);
  const label =
    flowing && tile.terrain === 'basin'
      ? 'Filled basin'
      : flowing && tile.terrain === 'river'
        ? 'Flowing river'
        : terrainNames[tile.terrain];
  return `${tileCoordinate(tile)} · ${label}`;
}

const direction = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
} as const;

function moveFocus(event: KeyboardEvent<HTMLButtonElement>, tile: Tile) {
  const step = direction[event.key as keyof typeof direction];
  if (!step) return;
  event.preventDefault();
  const [dx, dz] = step;
  const board = event.currentTarget.parentElement;
  for (
    let x = tile.x + dx, z = tile.z + dz;
    x >= 0 && z >= 0 && x < 5 && z < 5;
    x += dx, z += dz
  ) {
    const target = board?.querySelector<HTMLButtonElement>(
      `[data-tile="${x},${z}"]`,
    );
    if (target) {
      target.focus();
      return;
    }
  }
}

export default function MapBoard({
  game,
  selected,
  suggested,
  marked,
  preview,
  effect,
  reducedMotion,
  onSelect,
}: IslandProps) {
  return (
    <div
      className="map-board"
      aria-label="Island field map"
      aria-description="Use arrow keys to move between patches. Press Enter to select."
      role="group"
    >
      {game.tiles.map((tile) => {
        const blooming =
          tile.terrain === 'meadow' && tile.moisture >= MEADOW_MOISTURE;
        const flowing = game.connectedWater.includes(tile.id);
        const reaction =
          !reducedMotion && effect?.changed.includes(tile.id)
            ? effect
            : undefined;
        const isTarget = marked.includes(tile.id);
        const rabbit = game.rabbit === tile.id;
        const butterfly = game.pollinators.includes(tile.id);
        const icon = rabbit
          ? 'rabbit'
          : butterfly
            ? 'butterfly'
            : flowing
              ? 'water'
              : terrainIcons[tile.terrain];
        return (
          <button
            key={tile.id}
            type="button"
            data-tile={tile.id}
            onKeyDown={(event) => moveFocus(event, tile)}
            className={`map-tile terrain-${tile.terrain}${blooming ? ' in-bloom' : ''}${flowing ? ' flowing' : ''}${tile.moisture >= 2 ? ' moist' : ''}${suggested === tile.id ? ' suggested' : ''}${preview.includes(tile.id) ? ' preview' : ''}`}
            style={{ gridColumn: tile.x + 1, gridRow: tile.z + 1 }}
            onClick={() => onSelect?.(tile.id)}
            disabled={!onSelect}
            aria-label={`${tileLabel(tile, game)}${isTarget ? ', objective tile' : ''}${blooming ? ', blooming' : ''}${isSoil(tile) ? `, ${moistureNames[tile.moisture].toLowerCase()}` : ''}${rabbit ? ', rabbit shelter' : ''}${butterfly ? ', butterfly habitat' : ''}`}
            aria-pressed={selected === tile.id}
          >
            <Icon name={icon} size={24} />
            {reaction && (
              <span
                key={reaction.id}
                className={`patch-reaction reaction-${reaction.tool}`}
                aria-hidden="true"
              />
            )}
            {isTarget && <span className="map-target" aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}
