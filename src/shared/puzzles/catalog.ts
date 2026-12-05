import { RULESET } from '../engine/rules.ts';
import type { EcosystemPuzzle, Terrain } from '../engine/rules.ts';
import { forgottenSpring } from './forgotten-spring.ts';

const legend = {
  G: { terrain: 'grass', moisture: 2 },
  D: { terrain: 'dry', moisture: 1 },
  F: { terrain: 'forest', moisture: 2 },
  M: { terrain: 'meadow', moisture: 1 },
  W: { terrain: 'water', moisture: 3 },
  R: { terrain: 'rock', moisture: 0 },
  C: { terrain: 'bed', moisture: 0 },
  B: { terrain: 'basin', moisture: 0 },
} as const satisfies Record<string, { terrain: Terrain; moisture: number }>;

type Island = Omit<EcosystemPuzzle, 'ruleset' | 'tiles'> & {
  readonly rows: readonly string[];
};

function buildIsland({ rows, ...island }: Island): EcosystemPuzzle {
  const tiles = rows.flatMap((row, z) =>
    [...row].flatMap((cell, x) => {
      if (cell === '.') return [];
      const ground = legend[cell as keyof typeof legend];
      if (!ground) throw new Error(`Unknown terrain ${cell} in ${island.id}`);
      return [{ id: `${x},${z}`, x, z, ...ground }];
    }),
  );
  return { ...island, ruleset: RULESET, tiles };
}

export const ecosystemPuzzles = (
  [
    {
      id: 'willow-run',
      title: 'Willow Run',
      rows: ['.FGG.', 'WCBGD', 'DRDFG', 'GGDRG', '.DGG.'],
      moves: 4,
      par: 2,
      tools: ['river', 'rain', 'meadow'],
      objectives: [
        { id: 'water', tileIds: ['2,1'] },
        { id: 'pollinators', target: 1 },
      ],
      guide:
        'Follow the dry channel from the spring. Blooming meadows attract butterflies when they share an edge with woodland or other blooming flowers.',
    },
    {
      id: 'mossbridge',
      title: 'Mossbridge',
      rows: ['.FDG.', 'DDRGD', 'FDDGD', 'GDGGG', '.DRG.'],
      moves: 6,
      par: 4,
      tools: ['rain', 'plant', 'meadow'],
      objectives: [
        { id: 'woodland', target: 4 },
        { id: 'pollinators', target: 1 },
      ],
      guide:
        'One shower can make several neighboring patches ready to plant. Join the two stands of trees with an edge-connected strip of woodland.',
    },
    {
      id: 'foxglove-bank',
      title: 'Foxglove Bank',
      rows: ['.FGG.', 'DMDGG', 'DMDGD', 'GRDGG', '.GGG.'],
      moves: 6,
      par: 4,
      tools: ['rain', 'plant', 'meadow'],
      objectives: [
        { id: 'meadow', tileIds: ['1,1', '1,2'] },
        { id: 'woodland', target: 4 },
      ],
      guide:
        'A shower can wake both existing flower beds. Look for soil that is already moist when you extend the grove.',
    },
    {
      id: 'honey-crossing',
      title: 'Honey Crossing',
      rows: ['.GDG.', 'WCBDF', 'GDRDD', 'GFDGG', '.GGG.'],
      moves: 5,
      par: 3,
      tools: ['rain', 'river', 'meadow'],
      objectives: [
        { id: 'water', tileIds: ['2,1'] },
        { id: 'pollinators', target: 2 },
      ],
      guide:
        'A filled basin moistens the patches along its edges. Two blooming meadows that touch along an edge both count as pollinator habitat.',
    },
    {
      id: 'nectar-hollow',
      title: 'Nectar Hollow',
      rows: ['.GMG.', 'DFDDG', 'GDRGD', 'GRDGG', '.GFM.'],
      moves: 5,
      par: 3,
      tools: ['rain', 'meadow'],
      objectives: [
        { id: 'meadow', tileIds: ['2,0', '3,4'] },
        { id: 'pollinators', target: 3 },
      ],
      guide:
        'A flower bed can bloom in isolation. Give each isolated bloom a neighboring meadow or woodland to welcome butterflies.',
    },
    {
      id: 'thimble-lake',
      title: 'Thimble Lake',
      rows: ['.GFG.', 'WRCBD', 'CCCFG', 'GDGRG', '.GGD.'],
      moves: 7,
      par: 5,
      tools: ['rain', 'river', 'meadow'],
      objectives: [
        { id: 'water', tileIds: ['3,1'] },
        { id: 'pollinators', target: 1 },
      ],
      guide:
        'Water cannot cross rock. Trace a continuous channel around the stone to reach the basin.',
    },
    {
      id: 'alder-steps',
      title: 'Alder Steps',
      rows: ['.FDG.', 'DCWGG', 'DFDDG', 'GDRFG', '.GGG.'],
      moves: 6,
      par: 4,
      tools: ['rain', 'plant', 'river', 'meadow'],
      objectives: [
        { id: 'woodland', target: 4 },
        { id: 'wildlife', target: 2 },
      ],
      guide:
        'A rabbit needs four connected healthy forest tiles. A butterfly needs a blooming meadow next to woodland or other blooming flowers.',
    },
    {
      id: 'clay-veil',
      title: 'Clay Veil',
      rows: ['.DDB.', 'DCWCM', 'DRCCM', 'DGDFG', '.GGG.'],
      moves: 4,
      par: 2,
      tools: ['rain', 'river'],
      objectives: [
        { id: 'water', tileIds: ['3,0'] },
        { id: 'meadow', tileIds: ['4,1', '4,2'] },
      ],
      guide:
        'River water or rain can wake dry wildflowers. Look for a move that reaches both beds.',
    },
    {
      id: 'meadow-morning',
      title: 'Meadow Morning',
      rows: ['.FGG.', 'GDGFG', 'DDMDD', 'GDGDD', '.GFG.'],
      moves: 6,
      par: 4,
      tools: ['rain', 'plant', 'meadow'],
      objectives: [
        { id: 'woodland', target: 4 },
        { id: 'pollinators', target: 2 },
      ],
      guide:
        'Connect forest along shared edges. A pair of neighboring blooms can support butterflies even away from the trees.',
    },
    {
      id: 'fern-switchback',
      title: 'Fern Switchback',
      rows: ['.FGG.', 'WCCGD', 'RCCBD', 'DFDGG', '.GGG.'],
      moves: 7,
      par: 6,
      tools: ['rain', 'plant', 'river'],
      objectives: [
        { id: 'water', tileIds: ['3,2'] },
        { id: 'woodland', target: 4 },
      ],
      guide:
        'There is more than one route to the basin. Use only the channel segments you need and save room in the budget for trees.',
    },
    {
      id: 'two-springs',
      title: 'Two Springs',
      rows: ['.BFG.', 'DCRCW', 'DCWCG', 'DFRFG', '.GGG.'],
      moves: 7,
      par: 5,
      tools: ['rain', 'plant', 'river'],
      objectives: [
        { id: 'water', tileIds: ['1,0'] },
        { id: 'woodland', target: 5 },
      ],
      guide:
        'A restored channel only fills when it reaches a spring. In the south, look for a line of grass that can join the stands around the rock.',
    },
    {
      id: 'last-lake',
      title: 'The Last Lake',
      rows: ['.DGGG', 'WBCCD', 'DRRCD', 'GCCBG', '.GGG.'],
      moves: 8,
      par: 7,
      tools: ['rain', 'plant', 'river'],
      objectives: [
        { id: 'water', tileIds: ['1,1', '3,3'] },
        { id: 'woodland', target: 4 },
      ],
      guide:
        'The upper basin already has water. Connect it to the lower basin and use the moist northern bank to start a woodland.',
    },
    {
      id: 'briar-refuge',
      title: 'Briar Refuge',
      rows: ['.FGG.', 'WCCR.', 'DRBMD', 'GGDRD', '.FGG.'],
      moves: 8,
      par: 6,
      tools: ['rain', 'plant', 'river', 'meadow'],
      objectives: [
        { id: 'water', tileIds: ['2,2'] },
        { id: 'wildlife', target: 2 },
      ],
      guide:
        'Water can do two jobs at once. Fill the basin to moisten the southern bare soil and wake the flowers on the east bank.',
    },
    {
      id: 'golden-estuary',
      title: 'Golden Estuary',
      rows: ['.BFC.', 'WCRCW', 'GCRBD', 'DCDMG', '.FGG.'],
      moves: 8,
      par: 7,
      tools: ['rain', 'plant', 'river', 'meadow'],
      objectives: [
        { id: 'water', tileIds: ['1,0', '3,2'] },
        { id: 'woodland', target: 4 },
        { id: 'pollinators', target: 2 },
      ],
      guide:
        'Trace each basin back to its closest spring. A well-placed shower can prepare the southern soil while the channels fill the basins.',
    },
  ] as const satisfies readonly Island[]
).map(buildIsland);

export const puzzleCatalog = [forgottenSpring, ...ecosystemPuzzles] as const;

export const featuredPuzzle = ecosystemPuzzles[0];
