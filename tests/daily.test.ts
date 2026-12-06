import { describe, expect, it } from 'vitest';
import {
  DAY_MS,
  FIRST_DAY,
  offsetDay,
  shareText,
  weekOf,
} from '../src/shared/daily.ts';
import type { RunInput } from '../src/shared/daily.ts';
import {
  challengeFor,
  currentChallenge,
  nextMidnight,
} from '../src/server/services/calendar.ts';
import {
  archipelago,
  contribute,
  sharedReplay,
} from '../src/server/services/community.ts';
import {
  collection,
  dailyInit,
  playerDay,
  saveRun,
  verifiedReplay,
} from '../src/server/services/daily-play.ts';
import {
  pageOffset,
  parseContribution,
  parseRun,
  readBody,
} from '../src/server/services/requests.ts';
import { replay } from '../src/shared/engine/rules.ts';
import { witnesses } from '../scripts/puzzle-witnesses.ts';
import { MemoryStore } from './support/memory-store.ts';

const firstTime = Date.parse(`${FIRST_DAY}T00:00:00Z`);
const clock =
  (date = FIRST_DAY) =>
  () =>
    Date.parse(`${date}T12:00:00Z`);
const alice = 'test-alice';
const bob = 'test-bob';

function run(day = FIRST_DAY): RunInput {
  const { puzzle } = challengeFor(day)!;
  return {
    day,
    puzzleId: puzzle.id,
    ruleset: puzzle.ruleset,
    revision: 0,
    actions: witnesses[puzzle.id],
  };
}
const save = (
  store: MemoryStore,
  user = alice,
  input = run(),
  date = FIRST_DAY,
) => saveRun(store, user, input, true, clock(date));

describe('UTC daily rotation', () => {
  it('gives all players the same canonical island up to the UTC boundary', async () => {
    const store = new MemoryStore();
    const before = firstTime + DAY_MS - 1;
    const a = await dailyInit(store, alice, before);
    const b = await dailyInit(store, undefined, before);
    const c = await dailyInit(store, bob, before + 1);
    expect(a.challenge).toEqual(b.challenge);
    expect(b.player).toBeNull();
    expect(a.challenge.number).toBe(1);
    expect(a.nextAt).toBe(before + 1);
    expect(c.challenge.number).toBe(2);
    expect(c.challenge.day).toBe(offsetDay(FIRST_DAY, 1));
    expect(c.challenge.puzzle.id).not.toBe(a.challenge.puzzle.id);
    expect(nextMidnight(before)).toBe(before + 1);
    expect(currentChallenge(before).day).toBe(FIRST_DAY);
  });

  it('keeps a stable version and board for each date in a fixed 15-island cycle', () => {
    const firstCycle = Array.from({ length: 15 }, (_, i) =>
      challengeFor(offsetDay(FIRST_DAY, i))!,
    );
    expect(new Set(firstCycle.map(({ puzzle }) => puzzle.id)).size).toBe(15);
    for (const { day, puzzle } of firstCycle) {
      expect(challengeFor(day)?.puzzle).toEqual(puzzle);
      expect(challengeFor(offsetDay(day, 15))?.puzzle).toEqual(puzzle);
    }
    expect(challengeFor('2026-02-30')).toBeUndefined();
    expect(weekOf(FIRST_DAY)).toBe('2026-11-30');
    expect(weekOf(offsetDay(FIRST_DAY, 2))).toBe('2026-12-07');
  });

  it('has a distinct solvable puzzle on every UTC date touched by judging', () => {
    const opens = Date.parse('2026-12-09T00:00:00-08:00');
    const closes = Date.parse('2026-12-16T18:00:00-08:00');
    const firstDay = currentChallenge(opens).day;
    const lastDay = currentChallenge(closes).day;
    expect(firstDay).toBe('2026-12-09');
    expect(lastDay).toBe('2026-12-17');
    expect(currentChallenge(nextMidnight(closes) - 1).day).toBe(lastDay);
    expect(currentChallenge(nextMidnight(closes)).day).toBe('2026-12-18');
    const ids = new Set<string>();
    for (let day = firstDay; day <= lastDay; day = offsetDay(day, 1)) {
      const { puzzle } = currentChallenge(Date.parse(`${day}T00:00:00Z`));
      const actions = witnesses[puzzle.id];
      expect(actions.length, day).toBeLessThanOrEqual(puzzle.moves);
      expect(replay(puzzle, actions)?.status, day).toBe('won');
      ids.add(puzzle.id);
    }
    expect(ids.size).toBe(9);
  });
});

describe('daily progress and verification', () => {
  it('resumes validated progress and revises undo and restart', async () => {
    const store = new MemoryStore();
    const first = { ...run(), actions: run().actions.slice(0, 1) };
    const saved = await saveRun(store, alice, first, false, clock());
    expect(saved.play).toMatchObject({ revision: 1, actions: first.actions });
    expect((await dailyInit(store, alice, clock()())).player?.play).toEqual(
      saved.play,
    );
    expect(
      (await dailyInit(store, bob, clock()())).player?.play.actions,
    ).toEqual([]);
    expect(
      (await saveRun(store, alice, first, false, clock())).play.revision,
    ).toBe(1);
    const restart = { ...first, revision: 1, actions: [] };
    expect(
      (await saveRun(store, alice, restart, false, clock())).play,
    ).toMatchObject({ revision: 2, actions: [] });
  });

  it('rejects malformed input, illegal or incomplete runs, wrong rulesets and stale days', async () => {
    const store = new MemoryStore();
    expect(() => parseRun({ ...run(), score: 9999 })).toThrow();
    expect(() =>
      parseRun({ ...run(), actions: [{ tool: 'plant', tileId: '../../' }] }),
    ).toThrow();
    expect(() =>
      parseRun({ ...run(), actions: Array(9).fill(run().actions[0]) }),
    ).toThrow();
    expect(() => parseContribution({ day: FIRST_DAY, userId: bob })).toThrow();
    expect(() => pageOffset('-1')).toThrow();
    await expect(
      save(store, alice, { ...run(), revision: 0, ruleset: 1 }),
    ).rejects.toMatchObject({ code: 'puzzle_changed' });
    await expect(
      save(store, alice, { ...run(), puzzleId: 'golden-estuary' }),
    ).rejects.toMatchObject({ code: 'puzzle_changed' });
    await expect(
      save(store, alice, { ...run(), actions: [] }),
    ).rejects.toMatchObject({ code: 'invalid_run' });
    await expect(
      save(store, alice, {
        ...run(),
        actions: [{ tool: 'river', tileId: '0,0' }],
      }),
    ).rejects.toMatchObject({ code: 'invalid_run' });
    await expect(
      save(store, alice, {
        ...run(),
        actions: Array(5).fill(run().actions[0]),
      }),
    ).rejects.toMatchObject({ code: 'over_budget' });
    await expect(
      save(store, alice, run(), offsetDay(FIRST_DAY, 1)),
    ).rejects.toMatchObject({ code: 'day_changed' });
    await expect(
      saveRun(store, alice, run(), false, clock()),
    ).rejects.toMatchObject({ code: 'invalid_run' });
    expect((await collection(store, alice, 0)).islands).toEqual([]);
  });

  it('rejects bodies beyond the byte cap', async () => {
    const headers = { 'Content-Type': 'application/json; charset=utf-8' };
    await expect(
      readBody(
        new Request('https://example.test', {
          method: 'POST',
          headers,
          body: JSON.stringify(run()),
        }),
      ),
    ).resolves.toEqual(run());
    await expect(
      readBody(
        new Request('https://example.test', {
          method: 'POST',
          headers,
          body: JSON.stringify('x'.repeat(2048)),
        }),
      ),
    ).rejects.toMatchObject({ status: 413 });
    await expect(
      readBody(
        new Request('https://example.test', {
          method: 'POST',
          headers,
          body: '{broken',
        }),
      ),
    ).rejects.toMatchObject({ status: 400 });
  });

  it('rejects a stale tab after a competing move was saved', async () => {
    const store = new MemoryStore();
    const base = run();
    await saveRun(
      store,
      alice,
      { ...base, actions: base.actions.slice(0, 1) },
      false,
      clock(),
    );
    await expect(
      saveRun(
        store,
        alice,
        { ...base, actions: [{ tool: 'rain', tileId: '4,3' }] },
        false,
        clock(),
      ),
    ).rejects.toMatchObject({ code: 'revision_changed' });
    await expect(save(store, alice, base)).rejects.toMatchObject({
      code: 'revision_changed',
    });
  });

  it('seals the first verified win and settles concurrent retries exactly once', async () => {
    const store = new MemoryStore();
    const retries = await Promise.all(
      Array.from({ length: 6 }, () => save(store)),
    );
    expect(store.watchConflicts).toBeGreaterThan(0);
    expect(
      retries.every(
        (record) =>
          record.play.revision === 1 &&
          record.streak === 1 &&
          record.rank?.restored === 1,
      ),
    ).toBe(true);
    const otherWin = {
      ...run(),
      actions: [{ tool: 'rain', tileId: '4,3' }, ...run().actions],
    } satisfies RunInput;
    expect((await save(store, alice, otherWin)).play.result?.moves).toBe(2);
    expect((await collection(store, alice, 0)).islands).toHaveLength(1);
    const playback = verifiedReplay(FIRST_DAY, retries[0].play);
    expect(replay(playback.challenge.puzzle, playback.actions)?.status).toBe(
      'won',
    );
  });

  it('gives tied solutions the same place and counts strictly faster solutions', async () => {
    const store = new MemoryStore();
    await Promise.all([save(store, alice), save(store, bob)]);
    const longer = {
      ...run(),
      actions: [{ tool: 'rain', tileId: '4,3' }, ...run().actions],
    } satisfies RunInput;
    await save(store, 'test-cam', longer);
    expect((await playerDay(store, alice, FIRST_DAY)).rank).toEqual({
      place: 1,
      restored: 3,
    });
    expect((await playerDay(store, bob, FIRST_DAY)).rank?.place).toBe(1);
    expect((await playerDay(store, 'test-cam', FIRST_DAY)).rank?.place).toBe(3);
  });

  it('increments streaks across consecutive UTC days and resets a missed day', async () => {
    const store = new MemoryStore();
    await save(store);
    const next = offsetDay(FIRST_DAY, 1);
    expect((await playerDay(store, alice, next)).streak).toBe(1);
    expect((await save(store, alice, run(next), next)).streak).toBe(2);
    const missed = offsetDay(next, 2);
    expect((await playerDay(store, alice, missed)).streak).toBe(0);
    expect((await save(store, alice, run(missed), missed)).streak).toBe(1);
    expect(
      (await collection(store, alice, 0)).islands.map(({ day }) => day),
    ).toEqual([missed, next, FIRST_DAY]);
  });
});

describe('community archipelago', () => {
  it('starts empty and rejects contributions without a verified win', async () => {
    const store = new MemoryStore();
    expect(
      (await archipelago(store, alice, undefined, 0, firstTime)).islands,
    ).toEqual([]);
    await expect(
      contribute(store, alice, FIRST_DAY, firstTime),
    ).rejects.toMatchObject({ code: 'finish_first' });
    await expect(
      contribute(store, alice, offsetDay(FIRST_DAY, 1), firstTime),
    ).rejects.toMatchObject({ code: 'missing_island' });
  });

  it('publishes one anonymous island under concurrent contribution requests', async () => {
    const store = new MemoryStore();
    await save(store);
    const ids = await Promise.all(
      Array.from({ length: 6 }, () =>
        contribute(store, alice, FIRST_DAY, firstTime),
      ),
    );
    expect(new Set(ids).size).toBe(1);
    expect((await playerDay(store, alice, FIRST_DAY)).shared).toBe(true);
    const page = await archipelago(store, alice, undefined, 0, firstTime);
    expect(page.islands).toHaveLength(1);
    expect(page.contributionCount).toBe(1);
    expect(page.islands[0]).toMatchObject({ id: ids[0], canReplay: true });
    expect(JSON.stringify(page)).not.toContain(alice);
    expect(page.islands[0].preview).toHaveLength(25);
    expect(page.islands[0].preview[2]).toBe('a');
    expect(page.islands[0].preview[7]).toBe('w');
  });

  it('locks both preview and replay until the viewer has their own verified solve', async () => {
    const store = new MemoryStore();
    await save(store);
    const id = await contribute(store, alice, FIRST_DAY, firstTime);
    for (const user of [undefined, bob]) {
      const page = await archipelago(store, user, undefined, 0, firstTime);
      expect(page.islands[0]).toMatchObject({ canReplay: false, preview: '' });
      expect(JSON.stringify(page)).not.toContain('tileId');
    }
    await expect(sharedReplay(store, bob, id)).rejects.toMatchObject({
      status: 403,
    });
    await save(store, bob);
    const replayData = await sharedReplay(store, bob, id);
    expect(replayData.actions).toEqual(run().actions);
    expect(shareText(replayData.result)).not.toMatch(/tileId|1,1|2,0/);
  });

  it('filters today’s community solutions within an active week', async () => {
    const store = new MemoryStore();
    const monday = offsetDay(FIRST_DAY, 2);
    const tuesday = offsetDay(monday, 1);
    const mondayTime = clock(monday)();
    const tuesdayTime = clock(tuesday)();
    await save(store, alice, run(monday), monday);
    await save(store, alice, run(tuesday), tuesday);
    await contribute(store, alice, monday, mondayTime);
    const today = await contribute(store, alice, tuesday, tuesdayTime);
    expect(
      (await archipelago(store, alice, undefined, 0, tuesdayTime)).islands,
    ).toHaveLength(2);
    expect(
      (
        await archipelago(store, alice, undefined, 0, tuesdayTime, true)
      ).islands.map(({ id }) => id),
    ).toEqual([today]);
  });

  it('paginates genuine records and keeps distinct UTC weeks', async () => {
    const store = new MemoryStore();
    for (let n = 0; n < 8; n++) {
      await save(store, `test-${n}`);
      await contribute(store, `test-${n}`, FIRST_DAY, firstTime + n);
    }
    const page = await archipelago(
      store,
      undefined,
      undefined,
      0,
      firstTime + 20,
    );
    const remaining = await archipelago(
      store,
      undefined,
      page.week,
      page.next!,
      firstTime + 20,
    );
    expect(page.islands).toHaveLength(6);
    expect(page.contributionCount).toBe(8);
    expect(remaining.contributionCount).toBe(8);
    expect(remaining.islands).toHaveLength(2);
    expect(remaining.next).toBeNull();
    expect(
      new Set([...page.islands, ...remaining.islands].map(({ id }) => id)).size,
    ).toBe(8);
    const nextWeek = await archipelago(
      store,
      undefined,
      undefined,
      0,
      firstTime + 3 * DAY_MS,
    );
    expect(nextWeek).toMatchObject({ hasEarlier: true, islands: [] });
    expect(
      (
        await archipelago(
          store,
          undefined,
          page.week,
          0,
          firstTime + 3 * DAY_MS,
        )
      ).hasLater,
    ).toBe(true);
  });
});
