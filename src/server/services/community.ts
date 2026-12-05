import { randomUUID } from 'node:crypto';
import { FIRST_DAY, PAGE_SIZE, dayNumber, weekOf } from '../../shared/daily.ts';
import type {
  ArchipelagoPage,
  IslandReplay,
  PlayRecord,
  PublishedIsland,
} from '../../shared/daily.ts';
import { replay } from '../../shared/engine/rules.ts';
import type { Game } from '../../shared/engine/rules.ts';
import { challengeFor, currentChallenge } from './calendar.ts';
import {
  latestFirst,
  playKey,
  shareKey,
  verifiedReplay,
} from './daily-play.ts';
import { RequestError } from './requests.ts';
import { attempt, decode } from './store.ts';
import type { Store } from './store.ts';

interface IslandRecord {
  id: string;
  play: Pick<PlayRecord, 'actions' | 'result'>;
  day: string;
  puzzleId: string;
  ruleset: PlayRecord['ruleset'];
  preview: string;
}

const islandKey = (id: string) => `pp:v1:island:${id}`;
const weekKey = (week: string) => `pp:v1:archipelago:${week}`;
const dayKey = (day: string) => `pp:v1:shared-by-day:${day}`;

function postcard(game: Game): string {
  const ground = {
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
  const cells = Array<string>(25).fill('.');
  for (const tile of game.tiles) {
    cells[tile.z * 5 + tile.x] = game.connectedWater.includes(tile.id)
      ? 'w'
      : ground[tile.terrain];
  }
  return cells.join('');
}

export async function contribute(
  store: Store,
  user: string,
  day: string,
  now: number,
): Promise<string> {
  const challenge = challengeFor(day);
  if (!challenge || day > currentChallenge(now).day)
    throw new RequestError(
      404,
      'missing_island',
      'This island could not be found.',
    );
  const play = decode<PlayRecord>(await store.get(playKey(user, day)));
  if (!play?.result)
    throw new RequestError(
      403,
      'finish_first',
      'Restore the daily island before sharing it.',
    );
  const verified = verifiedReplay(day, play);
  const game = replay(verified.challenge.puzzle, verified.actions);
  if (game?.status !== 'won')
    throw new RequestError(
      409,
      'unavailable',
      'This restored island is unavailable.',
    );

  const key = shareKey(user, day);
  const id = randomUUID();
  const island: IslandRecord = {
    id,
    day,
    puzzleId: challenge.puzzle.id,
    ruleset: challenge.puzzle.ruleset,
    play: { actions: play.actions, result: play.result },
    preview: postcard(game),
  };
  for (let retry = 0; retry < 4; retry++) {
    const outcome = await attempt(store, [key], async () => {
      const existing = await store.get(key);
      if (existing) return { value: existing };
      return {
        value: id,
        write: async (tx) => {
          await tx.set(key, id);
          await tx.set(islandKey(id), JSON.stringify(island));
          const entry = { member: id, score: now };
          await tx.zAdd(weekKey(weekOf(day)), entry);
          await tx.zAdd(dayKey(day), entry);
        },
      };
    });
    if (outcome.committed) return outcome.value;
  }
  throw new RequestError(
    503,
    'busy',
    'The archipelago is busy. Try sharing again.',
  );
}

export async function archipelago(
  store: Store,
  user: string | undefined,
  requestedWeek: string | undefined,
  offset: number,
  time: number,
  todayOnly = false,
): Promise<ArchipelagoPage> {
  const currentDay = currentChallenge(time).day;
  const currentWeek = weekOf(currentDay);
  const firstWeek = weekOf(FIRST_DAY);
  const week = todayOnly ? currentWeek : (requestedWeek ?? currentWeek);
  if (
    !Number.isInteger(dayNumber(week)) ||
    weekOf(week) !== week ||
    week < firstWeek ||
    week > currentWeek
  ) {
    throw new RequestError(
      400,
      'bad_week',
      'Choose a week from the archipelago calendar.',
    );
  }
  const index = await store.zRange(
    todayOnly ? dayKey(currentDay) : weekKey(week),
    offset,
    offset + PAGE_SIZE,
    latestFirst,
  );
  const selected = index.slice(0, PAGE_SIZE);
  const records = selected.length
    ? await store.mGet(selected.map(({ member }) => islandKey(member)))
    : [];
  const islands = records.flatMap((row) => {
    const island = decode<IslandRecord>(row);
    return island?.play.result ? [island] : [];
  });
  const days = [...new Set(islands.map(({ day }) => day))];
  const wins =
    user && days.length
      ? await store.mGet(days.map((day) => playKey(user, day)))
      : [];
  const solved = new Set(
    days.filter((_, index) => decode<PlayRecord>(wins[index])?.result),
  );
  return {
    week,
    hasEarlier: week > firstWeek,
    hasLater: week < currentWeek,
    next: index.length > PAGE_SIZE ? offset + PAGE_SIZE : null,
    islands: islands.map((island): PublishedIsland => ({
      id: island.id,
      result: island.play.result!,
      preview: solved.has(island.day) ? island.preview : '',
      canReplay: solved.has(island.day),
    })),
  };
}

export async function sharedReplay(
  store: Store,
  user: string,
  id: string,
): Promise<IslandReplay> {
  const missing = () =>
    new RequestError(
      404,
      'missing_island',
      'This shared island could not be found.',
    );
  if (!/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(id))
    throw missing();
  const island = decode<IslandRecord>(await store.get(islandKey(id)));
  if (!island?.play.result) throw missing();
  const viewer = decode<PlayRecord>(await store.get(playKey(user, island.day)));
  if (!viewer?.result)
    throw new RequestError(
      403,
      'finish_first',
      'Restore this daily island yourself before seeing its solution.',
    );
  return verifiedReplay(island.day, {
    ...island.play,
    puzzleId: island.puzzleId,
    ruleset: island.ruleset,
    revision: 0,
  });
}
