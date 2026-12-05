import { DAY_MS, PAGE_SIZE, dayNumber } from '../../shared/daily.ts';
import type {
  Challenge,
  DailyInit,
  DailyRank,
  IslandPage,
  IslandReplay,
  PlayerDay,
  PlayRecord,
  ResultSummary,
  RunInput,
} from '../../shared/daily.ts';
import { replay } from '../../shared/engine/rules.ts';
import type { Action, Game } from '../../shared/engine/rules.ts';
import { challengeFor, currentChallenge, nextMidnight } from './calendar.ts';
import { RequestError } from './requests.ts';
import type { Store } from './store.ts';
import { attempt, decode } from './store.ts';

const prefix = 'pp:v1';
export const playKey = (user: string, day: string) =>
  `${prefix}:play:${user}:${day}`;
export const shareKey = (user: string, day: string) =>
  `${prefix}:shared:${user}:${day}`;
const streakKey = (user: string) => `${prefix}:streak:${user}`;
const collectionKey = (user: string) => `${prefix}:collection:${user}`;
const rankKey = (day: string) => `${prefix}:rank:${day}`;

export const latestFirst = { by: 'rank', reverse: true } as const;
const blank: PlayRecord = { revision: 0, actions: [] };
interface Streak {
  day: string;
  count: number;
}

function actionsEqual(a: readonly Action[], b: readonly Action[]) {
  return (
    a.length === b.length &&
    a.every(
      (action, index) =>
        action.tool === b[index].tool && action.tileId === b[index].tileId,
    )
  );
}

function visibleStreak(streak: Streak | undefined, day: string): number {
  if (!streak) return 0;
  const gap = dayNumber(day) - dayNumber(streak.day);
  return gap >= 0 && gap <= 1 ? streak.count : 0;
}

function rankFor(buckets: Record<string, string>, moves: number): DailyRank {
  let place = 1;
  let restored = 0;
  for (const [score, count] of Object.entries(buckets)) {
    if (Number(score) < moves) place += Number(count);
    restored += Number(count);
  }
  return { place, restored };
}

export async function playerDay(
  store: Store,
  user: string,
  day: string,
): Promise<PlayerDay> {
  const [raw, streak, shared] = await store.mGet([
    playKey(user, day),
    streakKey(user),
    shareKey(user, day),
  ]);
  const play = decode<PlayRecord>(raw) ?? blank;
  const rank = play.result
    ? rankFor((await store.hGetAll(rankKey(day))) ?? {}, play.result.moves)
    : undefined;
  return {
    play,
    streak: visibleStreak(decode<Streak>(streak), day),
    shared: Boolean(shared),
    rank,
  };
}

export async function dailyInit(
  store: Store,
  user: string | undefined,
  time: number,
): Promise<DailyInit> {
  const challenge = currentChallenge(time);
  return {
    challenge,
    player: user ? await playerDay(store, user, challenge.day) : null,
    nextAt: nextMidnight(time),
    serverTime: time,
  };
}

function summarize(challenge: Challenge, game: Game): ResultSummary {
  if (!game.grade) throw new Error('A verified result must have a grade');
  return {
    day: challenge.day,
    title: game.puzzle.title,
    moves: game.history.length,
    budget: game.puzzle.moves,
    objectives: game.goals.length,
    habitats:
      Number(Boolean(game.rabbit)) + Number(game.pollinators.length > 0),
    grade: game.grade,
  };
}

export async function saveRun(
  store: Store,
  user: string,
  input: RunInput,
  submit: boolean,
  now: () => number,
): Promise<PlayerDay> {
  const time = now();
  const challenge = currentChallenge(time);
  const dayChanged = () =>
    new RequestError(
      409,
      'day_changed',
      'A new island is here. Open today’s challenge.',
    );
  if (input.day !== challenge.day) throw dayChanged();
  if (
    input.puzzleId !== challenge.puzzle.id ||
    input.ruleset !== challenge.puzzle.ruleset
  ) {
    throw new RequestError(
      409,
      'puzzle_changed',
      'The daily island changed. Open it again to continue.',
    );
  }
  if (input.actions.length > challenge.puzzle.moves)
    throw new RequestError(
      400,
      'over_budget',
      'The move list exceeds this island’s budget.',
    );
  const game = replay(challenge.puzzle, input.actions);
  if (!game || (game.status === 'won') !== submit) {
    throw new RequestError(
      400,
      'invalid_run',
      submit
        ? 'These moves do not restore the island.'
        : 'This move list cannot be saved as progress.',
    );
  }

  const key = playKey(user, input.day);
  const streak = streakKey(user);
  const watched = submit ? [key, streak] : [key];
  for (let retry = 0; retry < 4; retry++) {
    const outcome = await attempt(store, watched, async () => {
      const [raw, streakRaw] = await store.mGet(watched);
      const existing = decode<PlayRecord>(raw) ?? blank;
      if (existing.result || actionsEqual(input.actions, existing.actions))
        return { value: undefined };
      if (existing.revision !== input.revision)
        throw new RequestError(
          409,
          'revision_changed',
          'This island changed in another tab. Reload your saved run.',
        );
      if (currentChallenge(now()).day !== input.day) throw dayChanged();

      const result = submit ? summarize(challenge, game) : undefined;
      const next = {
        revision: existing.revision + 1,
        puzzleId: challenge.puzzle.id,
        ruleset: challenge.puzzle.ruleset,
        actions: game.history,
        result,
      };
      const previous = decode<Streak>(streakRaw);
      if (result && previous && previous.day >= input.day) throw dayChanged();

      return {
        value: undefined,
        write: async (tx) => {
          if (!result) {
            await tx.set(key, JSON.stringify(next), {
              expiration: new Date(nextMidnight(time) + DAY_MS),
            });
            return;
          }
          await tx.set(key, JSON.stringify(next));
          const count =
            previous && dayNumber(input.day) - dayNumber(previous.day) === 1
              ? previous.count + 1
              : 1;
          await tx.set(streak, JSON.stringify({ day: input.day, count }));
          await tx.zAdd(collectionKey(user), {
            member: input.day,
            score: dayNumber(input.day),
          });
          await tx.hIncrBy(rankKey(input.day), String(result.moves), 1);
        },
      };
    });
    if (outcome.committed) return playerDay(store, user, input.day);
  }
  throw new RequestError(503, 'busy', 'The garden is busy. Try saving again.');
}

export async function collection(
  store: Store,
  user: string,
  offset: number,
): Promise<IslandPage<ResultSummary>> {
  const days = await store.zRange(
    collectionKey(user),
    offset,
    offset + PAGE_SIZE,
    latestFirst,
  );
  const visible = days.slice(0, PAGE_SIZE);
  const rows = visible.length
    ? await store.mGet(visible.map(({ member }) => playKey(user, member)))
    : [];
  return {
    islands: rows.flatMap((row) => {
      const result = decode<PlayRecord>(row)?.result;
      return result ? [result] : [];
    }),
    next: days.length > PAGE_SIZE ? offset + PAGE_SIZE : null,
  };
}

export function verifiedReplay(day: string, play: PlayRecord): IslandReplay {
  const challenge = challengeFor(day);
  if (
    !challenge ||
    !play.result ||
    play.puzzleId !== challenge.puzzle.id ||
    play.ruleset !== challenge.puzzle.ruleset
  )
    throw new RequestError(
      404,
      'missing_island',
      'This island could not be found.',
    );
  return { challenge, actions: play.actions, result: play.result };
}
