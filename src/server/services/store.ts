interface SortedMember {
  member: string;
  score: number;
}

export interface Transaction {
  multi(): Promise<unknown>;
  set(
    key: string,
    value: string,
    options?: { expiration: Date },
  ): Promise<unknown>;
  hIncrBy(key: string, field: string, value: number): Promise<unknown>;
  zAdd(key: string, ...members: SortedMember[]): Promise<unknown>;
  exec(): Promise<readonly unknown[] | null>;
  discard(): Promise<unknown>;
  unwatch(): Promise<unknown>;
}

export interface Store {
  get(key: string): Promise<string | null | undefined>;
  mGet(keys: string[]): Promise<(string | null | undefined)[]>;
  hGetAll(key: string): Promise<Record<string, string> | null | undefined>;
  zCard(key: string): Promise<number>;
  zRange(
    key: string,
    start: number,
    end: number,
    options: { by: 'rank'; reverse: boolean },
  ): Promise<SortedMember[]>;
  watch(...keys: string[]): Promise<Transaction>;
}

export function decode<T>(value: string | null | undefined): T | undefined {
  return value ? (JSON.parse(value) as T) : undefined;
}

export async function attempt<T>(
  store: Store,
  keys: string[],
  decide: () => Promise<{
    value: T;
    write?: (tx: Transaction) => Promise<void>;
  }>,
): Promise<{ committed: true; value: T } | { committed: false }> {
  const tx = await store.watch(...keys);
  let queued = false;
  let released = false;
  try {
    const { value, write } = await decide();
    if (!write) return { committed: true, value };
    await tx.multi();
    queued = true;
    await write(tx);
    const results = await tx.exec();
    released = true;
    // A watched-key conflict may come back as an empty list in the SDK.
    if (!results?.length || results.every((result) => result == null))
      return { committed: false };
    return { committed: true, value };
  } finally {
    if (!released) await (queued ? tx.discard() : tx.unwatch()).catch(() => {});
  }
}
