import { DAY_MS, FIRST_DAY, dateId, dayNumber } from '../../shared/daily.ts';
import type { Challenge } from '../../shared/daily.ts';
import { puzzleCatalog } from '../../shared/puzzles/catalog.ts';

// Freeze the published order and definitions. A later season should start at a new UTC date.
const rotation = [
  'willow-run',
  'mossbridge',
  'honey-crossing',
  'fern-switchback',
  'foxglove-bank',
  'nectar-hollow',
  'thimble-lake',
  'alder-steps',
  'clay-veil',
  'meadow-morning',
  'two-springs',
  'last-lake',
  'briar-refuge',
  'golden-estuary',
  'forgotten-spring',
].map((id) => {
  const puzzle = puzzleCatalog.find((candidate) => candidate.id === id);
  if (!puzzle) throw new Error(`Missing daily island ${id}`);
  return puzzle;
});

export function challengeFor(day: string): Challenge | undefined {
  const index = dayNumber(day) - dayNumber(FIRST_DAY);
  if (!Number.isInteger(index) || index < 0) return undefined;
  return { day, number: index + 1, puzzle: rotation[index % rotation.length] };
}

export function currentChallenge(time: number): Challenge {
  return challengeFor(dateId(time)) ?? challengeFor(FIRST_DAY)!;
}

export function nextMidnight(time: number): number {
  return (Math.floor(time / DAY_MS) + 1) * DAY_MS;
}
