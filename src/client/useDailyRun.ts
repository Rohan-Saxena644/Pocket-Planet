import { useRef, useState } from 'react';
import { replay, start } from '../shared/engine/rules.ts';
import type { Game } from '../shared/engine/rules.ts';
import type { DailyInit, PlayerDay, RunInput } from '../shared/daily.ts';
import { ApiError, request } from './api.ts';

export function useDailyRun({ challenge, player: initialPlayer }: DailyInit) {
  const [player, setPlayer] = useState(initialPlayer);
  const [game, setGame] = useState(
    () =>
      (initialPlayer && replay(challenge.puzzle, initialPlayer.play.actions)) ||
      start(challenge.puzzle),
  );
  const [draft, setDraft] = useState<Game>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<ApiError>();
  const pending = useRef(false);

  async function save(next: Game) {
    if (pending.current || player?.play.result) return;
    setGame(next);
    if (!player) return;

    pending.current = true;
    setDraft(next);
    setSaving(true);
    setError(undefined);
    const body: RunInput = {
      day: challenge.day,
      puzzleId: challenge.puzzle.id,
      ruleset: challenge.puzzle.ruleset,
      revision: player.play.revision,
      actions: next.history,
    };
    try {
      const verified = await request<PlayerDay>(
        next.status === 'won' ? 'submit' : 'progress',
        { body },
      );
      const canonical = replay(challenge.puzzle, verified.play.actions);
      if (!canonical)
        throw new ApiError(
          'puzzle_changed',
          'Open the daily island again to refresh its rules.',
        );
      setGame(canonical);
      setPlayer(verified);
      setDraft(undefined);
    } catch (error) {
      setError(
        error instanceof ApiError
          ? error
          : new ApiError(
              'unavailable',
              'Your move is still here. Try saving again.',
            ),
      );
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  function markShared() {
    setPlayer((current) => current && { ...current, shared: true });
  }

  const reloadRequired =
    error &&
    ['day_changed', 'puzzle_changed', 'revision_changed', 'sign_in'].includes(
      error.code,
    );
  return {
    game,
    player,
    saving,
    error,
    reloadRequired,
    locked: Boolean(draft),
    save: (next: Game) => {
      if (!draft) void save(next);
    },
    retry: () => {
      if (draft) void save(draft);
    },
    markShared,
  };
}
