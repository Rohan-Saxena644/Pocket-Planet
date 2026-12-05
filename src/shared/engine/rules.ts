export const RULESET = 1;
export const MAX_MOISTURE = 3;
export const PLANT_MOISTURE = 2;
export const MEADOW_MOISTURE = 2;

export type Terrain = 'grass' | 'dry' | 'forest' | 'meadow' | 'water' | 'rock';
export type Tool = 'rain' | 'plant';

export interface Tile {
  readonly id: string;
  readonly x: number;
  readonly z: number;
  readonly terrain: Terrain;
  readonly moisture: number;
}

export interface Action {
  readonly tool: Tool;
  readonly tileId: string;
}

export interface Puzzle {
  readonly id: string;
  readonly title: string;
  readonly ruleset: typeof RULESET;
  readonly moves: number;
  readonly tiles: readonly Tile[];
  readonly seedbeds: readonly string[];
  readonly woodlandTarget: number;
}

export interface Game {
  readonly puzzle: Puzzle;
  readonly tiles: readonly Tile[];
  readonly history: readonly Action[];
  readonly remaining: number;
  readonly goals: readonly Goal[];
  readonly rabbit: string | undefined;
  readonly status: 'playing' | 'won' | 'spent';
}

export interface Goal {
  readonly id: 'meadow' | 'woodland';
  readonly title: string;
  readonly value: number;
  readonly target: number;
}

export type IslandEvent =
  'rainfall' | 'tree-planted' | 'meadow-bloomed' | 'rabbit-arrived';

export type Result =
  | { readonly ok: false; readonly state: Game; readonly reason: string }
  | {
      readonly ok: true;
      readonly state: Game;
      readonly changed: readonly string[];
      readonly events: readonly IslandEvent[];
      readonly message: string;
    };

export function adjacent(first: Tile, second: Tile): boolean {
  return Math.abs(first.x - second.x) + Math.abs(first.z - second.z) === 1;
}

function largestWoodland(tiles: readonly Tile[]): Tile[] {
  const forests = tiles.filter(
    (tile) => tile.terrain === 'forest' && tile.moisture > 0,
  );
  const visited = new Set<string>();
  let largest: Tile[] = [];
  for (const forest of forests) {
    if (visited.has(forest.id)) continue;
    const grove = [forest];
    visited.add(forest.id);
    for (const tile of grove) {
      for (const neighbor of forests) {
        if (!visited.has(neighbor.id) && adjacent(tile, neighbor)) {
          visited.add(neighbor.id);
          grove.push(neighbor);
        }
      }
    }
    if (grove.length > largest.length) largest = grove;
  }
  return largest;
}

function evaluate(
  puzzle: Puzzle,
  tiles: readonly Tile[],
  history: readonly Action[],
): Game {
  const woodland = largestWoodland(tiles);
  const meadow = tiles.filter(
    (tile) =>
      puzzle.seedbeds.includes(tile.id) &&
      tile.terrain === 'meadow' &&
      tile.moisture >= MEADOW_MOISTURE,
  ).length;
  const goals: Goal[] = [
    {
      id: 'meadow',
      title: 'Wake the wildflowers',
      value: meadow,
      target: puzzle.seedbeds.length,
    },
    {
      id: 'woodland',
      title: 'Reconnect the woodland',
      value: woodland.length,
      target: puzzle.woodlandTarget,
    },
  ];
  const remaining = puzzle.moves - history.length;
  const complete = goals.every((goal) => goal.value >= goal.target);
  return {
    puzzle,
    tiles,
    history,
    remaining,
    goals,
    rabbit:
      woodland.length >= puzzle.woodlandTarget ? woodland[0]?.id : undefined,
    status: complete ? 'won' : remaining === 0 ? 'spent' : 'playing',
  };
}

export function start(puzzle: Puzzle): Game {
  return evaluate(puzzle, puzzle.tiles, []);
}

export function apply(state: Game, action: Action): Result {
  const reject = (reason: string): Result => ({ ok: false, state, reason });
  if (state.status === 'won')
    return reject('This island has already been restored.');
  if (state.status === 'spent')
    return reject('Out of moves. Undo a move or restart.');
  const target = state.tiles.find((tile) => tile.id === action.tileId);
  if (!target) return reject('Choose a tile on the island.');

  const changed: string[] = [];
  const events: IslandEvent[] = [];
  let tiles: readonly Tile[];
  let message: string;

  switch (action.tool) {
    case 'rain':
      if (target.terrain === 'water' || target.terrain === 'rock') {
        return reject('Rain needs a patch of soil to land on.');
      }
      tiles = state.tiles.map((tile) => {
        if (tile.terrain === 'water' || tile.terrain === 'rock') return tile;
        const gain = tile === target ? 2 : adjacent(tile, target) ? 1 : 0;
        const moisture = Math.min(MAX_MOISTURE, tile.moisture + gain);
        if (moisture === tile.moisture) return tile;
        changed.push(tile.id);
        if (
          tile.terrain === 'meadow' &&
          tile.moisture < MEADOW_MOISTURE &&
          moisture >= MEADOW_MOISTURE
        ) {
          events.push('meadow-bloomed');
        }
        return { ...tile, moisture };
      });
      if (!changed.length)
        return reject('This patch and its neighbors are already soaked.');
      events.unshift('rainfall');
      message = events.includes('meadow-bloomed')
        ? 'Wildflowers are opening along the spring.'
        : 'Rain soaked into the soil.';
      break;
    case 'plant':
      if (target.terrain !== 'dry' && target.terrain !== 'grass') {
        return reject('Trees can grow on bare soil or grassland.');
      }
      if (target.moisture < PLANT_MOISTURE)
        return reject('The soil is too dry. Try Rain first.');
      tiles = state.tiles.map((tile) =>
        tile === target
          ? { ...tile, terrain: 'forest', moisture: tile.moisture - 1 }
          : tile,
      );
      changed.push(target.id);
      events.push('tree-planted');
      message = 'A young tree took root.';
      break;
    default:
      return reject('Choose Rain or Plant.');
  }

  const next = evaluate(state.puzzle, tiles, [...state.history, { ...action }]);
  if (next.rabbit && !state.rabbit) {
    events.push('rabbit-arrived');
    message += ' A rabbit has found shelter.';
  }
  return { ok: true, state: next, changed, events, message };
}

export function replay(
  puzzle: Puzzle,
  actions: readonly Action[],
): Game | undefined {
  let state = start(puzzle);
  for (const action of actions) {
    const result = apply(state, action);
    if (!result.ok) return undefined;
    state = result.state;
  }
  return state;
}

export function undo(state: Game): Game {
  if (!state.history.length) return state;
  return (
    replay(state.puzzle, state.history.slice(0, -1)) ?? start(state.puzzle)
  );
}
