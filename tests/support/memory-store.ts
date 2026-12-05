import type { Store, Transaction } from '../../src/server/services/store.ts';

export class MemoryStore implements Store {
  private strings = new Map<string, string>();
  private hashes = new Map<string, Record<string, string>>();
  private sorted = new Map<string, Map<string, number>>();
  private versions = new Map<string, number>();
  watchConflicts = 0;

  async get(key: string) {
    return this.strings.get(key);
  }

  async mGet(keys: string[]) {
    return keys.map((key) => this.strings.get(key));
  }

  async hGetAll(key: string) {
    return { ...this.hashes.get(key) };
  }

  async zCard(key: string) {
    return this.sorted.get(key)?.size ?? 0;
  }

  async zRange(
    key: string,
    from: number,
    to: number,
    { reverse }: { reverse: boolean },
  ) {
    return [...(this.sorted.get(key) ?? [])]
      .map(([member, score]) => ({ member, score }))
      .sort((a, b) => {
        const order = a.score - b.score || a.member.localeCompare(b.member);
        return reverse ? -order : order;
      })
      .slice(from, to + 1);
  }

  async watch(...keys: string[]): Promise<Transaction> {
    const versions = keys.map((key) => this.versions.get(key));
    const commands: (() => unknown)[] = [];
    let state: 'watching' | 'queued' | 'closed' = 'watching';

    const queue = (key: string, operation: () => unknown) => {
      if (state !== 'queued')
        throw new Error('Expected MULTI before queueing a write');
      commands.push(() => {
        this.versions.set(key, (this.versions.get(key) ?? 0) + 1);
        return operation();
      });
    };
    return {
      multi: async () => {
        state = 'queued';
      },
      set: async (key, value) =>
        queue(key, () => {
          this.strings.set(key, value);
          return 'OK';
        }),
      hIncrBy: async (key, field, amount) =>
        queue(key, () => {
          const hash = this.hashes.get(key) ?? {};
          const next = Number(hash[field] ?? 0) + amount;
          hash[field] = String(next);
          this.hashes.set(key, hash);
          return next;
        }),
      zAdd: async (key, ...members) =>
        queue(key, () => {
          const values = this.sorted.get(key) ?? new Map();
          for (const { member, score } of members) values.set(member, score);
          this.sorted.set(key, values);
          return members.length;
        }),
      exec: async () => {
        if (state !== 'queued') throw new Error('Expected MULTI before EXEC');
        state = 'closed';
        if (keys.some((key, i) => this.versions.get(key) !== versions[i])) {
          this.watchConflicts++;
          return this.watchConflicts % 2 ? null : [];
        }
        return commands.map((run) => run());
      },
      discard: async () => {
        if (state !== 'queued')
          throw new Error('Expected MULTI before DISCARD');
        state = 'closed';
      },
      unwatch: async () => {
        if (state !== 'watching')
          throw new Error('Expected WATCH before UNWATCH');
        state = 'closed';
      },
    };
  }
}
