export type Season = 'spring' | 'golden' | 'mist';

export function islandSeason(id: string): Season {
  if (
    ['foxglove-bank', 'honey-crossing', 'clay-veil', 'golden-estuary'].includes(
      id,
    )
  )
    return 'golden';
  if (['thimble-lake', 'alder-steps', 'last-lake', 'two-springs'].includes(id))
    return 'mist';
  return 'spring';
}

export const sceneTints = {
  spring: { sun: '#fff1d5', sky: '#fff1d4', soil: '#9cae93', crown: '#77964d' },
  golden: { sun: '#ffe7bb', sky: '#fff3cd', soil: '#ac9475', crown: '#b49149' },
  mist: { sun: '#edf8f0', sky: '#f2f7e8', soil: '#879f98', crown: '#679179' },
};
