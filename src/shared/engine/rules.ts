export const MAX_MOISTURE = 3;
export const PLANT_MOISTURE = 2;
export const MEADOW_MOISTURE = 2;
export const RULESET = 2;
export const TOOLS = ['rain', 'plant', 'river', 'meadow'] as const;

export type Terrain =
  | 'grass'
  | 'dry'
  | 'forest'
  | 'meadow'
  | 'water'
  | 'rock'
  | 'bed'
  | 'river'
  | 'basin';
export type Tool = (typeof TOOLS)[number];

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

interface PuzzleBase {
  readonly id: string;
  readonly title: string;
  readonly moves: number;
  readonly tiles: readonly Tile[];
}

export interface TutorialPuzzle extends PuzzleBase {
  readonly ruleset: 1;
  readonly seedbeds: readonly string[];
  readonly woodlandTarget: number;
}

export type Objective =
  | { readonly id: 'meadow'; readonly tileIds: readonly string[] }
  | { readonly id: 'water'; readonly tileIds: readonly string[] }
  | {
      readonly id: 'woodland' | 'pollinators' | 'wildlife';
      readonly target: number;
    };

export interface EcosystemPuzzle extends PuzzleBase {
  readonly ruleset: typeof RULESET;
  readonly par: number;
  readonly objectives: readonly Objective[];
  readonly tools: readonly Tool[];
  readonly guide: string;
}

export type Puzzle = TutorialPuzzle | EcosystemPuzzle;
export type Grade = 'Restored' | 'Flourishing' | 'Perfect Harmony';

export interface Game {
  readonly puzzle: Puzzle;
  readonly tiles: readonly Tile[];
  readonly history: readonly Action[];
  readonly remaining: number;
  readonly goals: readonly Goal[];
  readonly connectedWater: readonly string[];
  readonly pollinators: readonly string[];
  readonly rabbit: string | undefined;
  readonly status: 'playing' | 'won' | 'spent';
  readonly grade: Grade | undefined;
}

export interface Goal {
  readonly id: Objective['id'];
  readonly title: string;
  readonly value: number;
  readonly target: number;
  readonly tileIds?: readonly string[];
}

export type IslandEvent =
  | 'rainfall'
  | 'tree-planted'
  | 'river-dug'
  | 'water-flowed'
  | 'meadow-sown'
  | 'meadow-bloomed'
  | 'pollinators-arrived'
  | 'rabbit-arrived';

export type Result =
  | { readonly ok: false; readonly state: Game; readonly reason: string }
  | {
      readonly ok: true;
      readonly state: Game;
      readonly changed: readonly string[];
      readonly events: readonly IslandEvent[];
      readonly message: string;
    };

export function availableTools(puzzle: Puzzle): readonly Tool[] {
  return puzzle.ruleset === 1 ? ['rain', 'plant'] : puzzle.tools;
}

export function adjacent(first: Tile, second: Tile): boolean {
  return Math.abs(first.x - second.x) + Math.abs(first.z - second.z) === 1;
}

export function isSoil(tile: Tile): boolean {
  return (
    tile.terrain === 'grass' ||
    tile.terrain === 'dry' ||
    tile.terrain === 'forest' ||
    tile.terrain === 'meadow'
  );
}

function isBlooming(tile: Tile): boolean {
  return tile.terrain === 'meadow' && tile.moisture >= MEADOW_MOISTURE;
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

function connectedWater(tiles: readonly Tile[]): Tile[] {
  const wet = tiles.filter((tile) => tile.terrain === 'water');
  const reached = new Set(wet.map(({ id }) => id));
  const channels = tiles.filter(
    ({ terrain }) => terrain === 'river' || terrain === 'basin',
  );
  for (const tile of wet) {
    for (const channel of channels) {
      if (!reached.has(channel.id) && adjacent(tile, channel)) {
        reached.add(channel.id);
        wet.push(channel);
      }
    }
  }
  return wet;
}

function evaluate(
  puzzle: Puzzle,
  tiles: readonly Tile[],
  history: readonly Action[],
): Game {
  const water = puzzle.ruleset === 2 ? connectedWater(tiles) : [];
  const wetIds = water.map(({ id }) => id);
  if (water.length) {
    tiles = tiles.map((tile) =>
      isSoil(tile) &&
      tile.moisture < 2 &&
      water.some((wet) => adjacent(tile, wet))
        ? { ...tile, moisture: 2 }
        : tile,
    );
  }
  const woodland = largestWoodland(tiles);
  const rabbit =
    woodland.length >= (puzzle.ruleset === 1 ? puzzle.woodlandTarget : 4)
      ? woodland[0]?.id
      : undefined;
  const blooms = tiles.filter(isBlooming);
  const pollinators =
    puzzle.ruleset === 2
      ? blooms
          .filter((tile) =>
            tiles.some(
              (neighbor) =>
                adjacent(tile, neighbor) &&
                (isBlooming(neighbor) ||
                  (neighbor.terrain === 'forest' && neighbor.moisture > 0)),
            ),
          )
          .map(({ id }) => id)
      : [];
  const objectives: readonly Objective[] =
    puzzle.ruleset === 1
      ? [
          { id: 'meadow', tileIds: puzzle.seedbeds },
          { id: 'woodland', target: puzzle.woodlandTarget },
        ]
      : puzzle.objectives;
  const goals = objectives.map((objective): Goal => {
    switch (objective.id) {
      case 'meadow':
        return {
          id: 'meadow',
          title: 'Wake the wildflowers',
          value: blooms.filter(({ id }) => objective.tileIds.includes(id))
            .length,
          target: objective.tileIds.length,
          tileIds: objective.tileIds,
        };
      case 'water':
        return {
          id: 'water',
          title: 'Bring water to the basin',
          value: objective.tileIds.filter((id) => wetIds.includes(id)).length,
          target: objective.tileIds.length,
          tileIds: objective.tileIds,
        };
      case 'woodland':
        return {
          ...objective,
          title: 'Reconnect the woodland',
          value: woodland.length,
        };
      case 'pollinators':
        return {
          ...objective,
          title: 'Support pollinator meadows',
          value: pollinators.length,
        };
      case 'wildlife':
        return {
          ...objective,
          title: 'Welcome both wildlife habitats',
          value: Number(Boolean(rabbit)) + Number(pollinators.length > 0),
        };
    }
  });
  const remaining = puzzle.moves - history.length;
  const complete = goals.every((goal) => goal.value >= goal.target);
  const par = puzzle.ruleset === 1 ? puzzle.moves - 1 : puzzle.par;
  return {
    puzzle,
    tiles,
    history,
    remaining,
    goals,
    rabbit,
    connectedWater: wetIds,
    pollinators,
    status: complete ? 'won' : remaining === 0 ? 'spent' : 'playing',
    grade: complete
      ? history.length <= par
        ? 'Perfect Harmony'
        : remaining
          ? 'Flourishing'
          : 'Restored'
      : undefined,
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
  if (!availableTools(state.puzzle).includes(action.tool))
    return reject('That tool is unavailable on this island.');
  const target = state.tiles.find((tile) => tile.id === action.tileId);
  if (!target) return reject('Choose a tile on the island.');

  let tiles: readonly Tile[];
  let message: string;
  const events: IslandEvent[] = [];
  switch (action.tool) {
    case 'rain':
      if (!isSoil(target))
        return reject('Rain needs a patch of soil to land on.');
      tiles = state.tiles.map((tile) => {
        if (!isSoil(tile)) return tile;
        const gain = tile === target ? 2 : adjacent(tile, target) ? 1 : 0;
        const moisture = Math.min(MAX_MOISTURE, tile.moisture + gain);
        return moisture === tile.moisture ? tile : { ...tile, moisture };
      });
      if (tiles.every((tile, index) => tile === state.tiles[index]))
        return reject('This patch and its neighbors are already soaked.');
      events.push('rainfall');
      message = 'Rain soaked into the soil.';
      break;
    case 'plant':
    case 'meadow': {
      const plant = action.tool === 'plant';
      if (target.terrain !== 'dry' && target.terrain !== 'grass') {
        return reject(
          plant
            ? 'Trees can grow on bare soil or grassland.'
            : 'Sow flowers on bare soil or grassland.',
        );
      }
      if (target.moisture < (plant ? PLANT_MOISTURE : MEADOW_MOISTURE)) {
        return reject(
          state.puzzle.ruleset === 1
            ? 'The soil is too dry. Try Rain first.'
            : 'The soil is too dry. Try Rain or connect water along its edge.',
        );
      }
      tiles = state.tiles.map((tile) =>
        tile === target
          ? {
              ...tile,
              terrain: plant ? 'forest' : 'meadow',
              moisture: tile.moisture - Number(plant),
            }
          : tile,
      );
      events.push(plant ? 'tree-planted' : 'meadow-sown');
      message = plant
        ? 'A young tree took root.'
        : 'Wildflower seeds have taken root.';
      break;
    }
    case 'river':
      if (target.terrain !== 'bed')
        return reject('Restore River on a marked dry channel.');
      tiles = state.tiles.map((tile) =>
        tile === target ? { ...tile, terrain: 'river' } : tile,
      );
      events.push('river-dug');
      message = 'Channel restored. Link it to a spring to bring water.';
      break;
  }

  const next = evaluate(state.puzzle, tiles, [...state.history, { ...action }]);
  const changed = next.tiles
    .filter(
      (tile, index) =>
        tile !== state.tiles[index] ||
        next.connectedWater.includes(tile.id) !==
          state.connectedWater.includes(tile.id) ||
        next.pollinators.includes(tile.id) !==
          state.pollinators.includes(tile.id) ||
        (next.rabbit === tile.id) !== (state.rabbit === tile.id),
    )
    .map(({ id }) => id);
  if (next.connectedWater.length > state.connectedWater.length) {
    events.push('water-flowed');
    message = 'Spring water is flowing into the channel.';
  }
  if (
    next.tiles.some(
      (tile, index) => isBlooming(tile) && !isBlooming(state.tiles[index]),
    )
  ) {
    events.push('meadow-bloomed');
    message += ' Wildflowers are opening.';
  }
  if (next.pollinators.length > state.pollinators.length) {
    events.push('pollinators-arrived');
    message += ' Butterflies found flowers.';
  }
  if (next.rabbit && !state.rabbit) {
    events.push('rabbit-arrived');
    message += ' A rabbit has found shelter.';
  }
  return { ok: true, state: next, changed, events, message };
}

export function replaySteps(
  puzzle: Puzzle,
  actions: readonly Action[],
): Game[] | undefined {
  const steps = [start(puzzle)];
  for (const action of actions) {
    const result = apply(steps[steps.length - 1], action);
    if (!result.ok) return undefined;
    steps.push(result.state);
  }
  return steps;
}

export function replay(
  puzzle: Puzzle,
  actions: readonly Action[],
): Game | undefined {
  return replaySteps(puzzle, actions)?.at(-1);
}

export function undo(state: Game): Game {
  if (!state.history.length) return state;
  return (
    replay(state.puzzle, state.history.slice(0, -1)) ?? start(state.puzzle)
  );
}
