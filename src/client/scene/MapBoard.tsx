import { MEADOW_MOISTURE } from '../../shared/engine/rules.ts';
import type { Terrain, Tile } from '../../shared/engine/rules.ts';
import { Icon } from '../icons.tsx';
import type { IslandProps } from './types.ts';

const terrainIcons = {
  grass: 'grass',
  dry: 'dry',
  forest: 'tree',
  meadow: 'flower',
  water: 'water',
  rock: 'rock',
} as const;
export const terrainNames: Record<Terrain, string> = {
  grass: 'Grassland',
  dry: 'Bare soil',
  forest: 'Woodland',
  meadow: 'Wildflower bed',
  water: 'Spring water',
  rock: 'Rock',
};
export const moistureNames = ['Parched', 'Dry', 'Moist', 'Soaked'];

export function tileLabel(tile: Tile) {
  return `${String.fromCharCode(65 + tile.z)}${tile.x + 1} · ${terrainNames[tile.terrain]}`;
}

export default function MapBoard({
  game,
  selected,
  suggested,
  preview,
  onSelect,
}: IslandProps) {
  return (
    <div className="map-board" aria-label="Island field map" role="group">
      {game.tiles.map((tile) => {
        const blooming =
          tile.terrain === 'meadow' && tile.moisture >= MEADOW_MOISTURE;
        return (
          <button
            key={tile.id}
            type="button"
            className={`map-tile terrain-${tile.terrain}${blooming ? ' in-bloom' : ''}${tile.moisture >= 2 ? ' moist' : ''}${suggested === tile.id ? ' suggested' : ''}${preview.includes(tile.id) ? ' preview' : ''}`}
            style={{ gridColumn: tile.x + 1, gridRow: tile.z + 1 }}
            onClick={() => onSelect(tile.id)}
            aria-label={`${tileLabel(tile)}${blooming ? ', blooming' : ''}, ${moistureNames[tile.moisture].toLowerCase()}${game.rabbit === tile.id ? ', rabbit shelter' : ''}`}
            aria-pressed={selected === tile.id}
          >
            <Icon
              name={
                game.rabbit === tile.id ? 'rabbit' : terrainIcons[tile.terrain]
              }
              size={24}
            />
          </button>
        );
      })}
    </div>
  );
}
