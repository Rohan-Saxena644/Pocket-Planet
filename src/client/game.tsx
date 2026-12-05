import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FIRST_DAY } from '../shared/daily.ts';
import type { DailyInit } from '../shared/daily.ts';
import { featuredPuzzle, puzzleCatalog } from '../shared/puzzles/catalog.ts';
import { start } from '../shared/engine/rules.ts';
import type { Game } from '../shared/engine/rules.ts';
import { Restoration } from './Restoration.tsx';
import { Wordmark } from './icons.tsx';
import { IslandArchive } from './IslandArchive.tsx';
import { DailyResult, promptRedditLogin } from './DailyResult.tsx';
import { useDailyRun } from './useDailyRun.ts';
import { request } from './api.ts';
import { usePresentation } from './presentation.tsx';
import { forgottenSpring } from '../shared/puzzles/forgotten-spring.ts';
import { Postcard } from './scene/Postcard.tsx';
import { postcardCells } from '../shared/postcard.ts';
import './styles.css';

const local = import.meta.env.MODE === 'local-game';
const localDay: DailyInit = {
  challenge: { day: FIRST_DAY, number: 1, puzzle: featuredPuzzle },
  player: null,
  nextAt: 0,
  serverTime: 0,
};

function GameEntry() {
  const [entry, setEntry] = useState<
    { data: DailyInit; revision: number } | undefined
  >(local ? { data: localDay, revision: 0 } : undefined);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState(false);

  const [mode, setMode] = useState<Mode>('daily');
  const [practiceRuns, setPracticeRuns] = useState<Record<string, Game>>({});
  const [practiceId, setPracticeId] = useState(puzzleCatalog[0].id);
  const [practiceEpoch, setPracticeEpoch] = useState(0);

  function openTutorial() {
    setPracticeRuns((runs) => ({
      ...runs,
      [forgottenSpring.id]: start(forgottenSpring),
    }));
    setPracticeId(forgottenSpring.id);
    setPracticeEpoch((count) => count + 1);
    setMode('practice');
  }

  useEffect(() => {
    if (local) return;
    const controller = new AbortController();
    void request<DailyInit>('init', { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        setEntry({ data, revision: attempt });
        setError(false);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    if (local || !entry) return;
    const delay = Math.max(
      1000,
      entry.data.nextAt - entry.data.serverTime + 1000,
    );
    const timer = window.setTimeout(
      () => setAttempt((count) => count + 1),
      delay,
    );
    return () => window.clearTimeout(timer);
  }, [entry]);

  function reload() {
    setError(false);
    setAttempt((count) => count + 1);
  }

  if (entry)
    return (
      <GameSession
        key={entry.revision}
        initial={entry.data}
        onReload={reload}
        refreshFailed={error}
        mode={mode}
        setMode={setMode}
        practiceId={practiceId}
        setPracticeId={setPracticeId}
        practiceEpoch={practiceEpoch}
        practiceRuns={practiceRuns}
        setPracticeRuns={setPracticeRuns}
        openTutorial={openTutorial}
      />
    );
  return (
    <main className="loading">
      <Wordmark />
      <Postcard
        className="loading-postcard"
        cells={postcardCells(start(forgottenSpring))}
      />
      <p role="status">
        {error ? 'The island could not be loaded.' : 'Opening today’s island…'}
      </p>
      {error && (
        <button type="button" className="apply" onClick={reload}>
          Try again
        </button>
      )}
    </main>
  );
}

const modes = [
  ['daily', 'Today'],
  ['practice', 'Practice'],
  ['archipelago', 'Archipelago'],
  ['collection', 'My islands'],
] as const;
type Mode = (typeof modes)[number][0];

function GameSession({
  initial,
  onReload,
  refreshFailed,
  mode,
  setMode,
  practiceId,
  setPracticeId,
  practiceEpoch,
  practiceRuns,
  setPracticeRuns,
  openTutorial,
}: {
  initial: DailyInit;
  onReload: () => void;
  refreshFailed: boolean;
  mode: Mode;
  setMode: (mode: Mode) => void;
  practiceId: string;
  setPracticeId: (id: string) => void;
  practiceEpoch: number;
  practiceRuns: Record<string, Game>;
  setPracticeRuns: (
    update: (runs: Record<string, Game>) => Record<string, Game>,
  ) => void;
  openTutorial: () => void;
}) {
  const [compareToday, setCompareToday] = useState(false);
  const presentation = usePresentation();
  const [loginError, setLoginError] = useState(false);
  const daily = useDailyRun(initial);
  const { challenge } = initial;

  const navigation = (
    <nav className="app-nav" aria-label="Island navigation">
      {modes.map(([item, label]) => (
        <button
          key={item}
          type="button"
          aria-current={mode === item ? 'page' : undefined}
          onClick={() => {
            setMode(item);
            setCompareToday(false);
          }}
        >
          {label}
        </button>
      ))}
    </nav>
  );
  if (mode === 'archipelago' || mode === 'collection') {
    return (
      <IslandArchive
        key={mode}
        community={mode === 'archipelago'}
        initialTodayOnly={compareToday}
        online={!local}
        signedIn={Boolean(daily.player)}
        navigation={navigation}
        presentation={presentation}
        onTutorial={openTutorial}
      />
    );
  }

  if (mode === 'practice') {
    const puzzle =
      puzzleCatalog.find(({ id }) => id === practiceId) ?? puzzleCatalog[0];
    return (
      <Restoration
        key={`practice:${practiceId}:${practiceEpoch}`}
        game={practiceRuns[practiceId] ?? start(puzzle)}
        label="Practice island"
        navigation={navigation}
        presentation={presentation}
        onTutorial={openTutorial}
        onChange={(next) =>
          setPracticeRuns((runs) => ({ ...runs, [practiceId]: next }))
        }
        practicePicker={
          <label className="practice-picker">
            <span>Choose a practice island</span>
            <select
              value={practiceId}
              onChange={(event) => setPracticeId(event.target.value)}
            >
              {puzzleCatalog.map(({ id, title }) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </select>
          </label>
        }
      />
    );
  }

  const result = daily.player?.play.result;
  return (
    <Restoration
      key="daily"
      game={daily.game}
      label={
        local
          ? 'Local preview'
          : `Daily island #${String(challenge.number).padStart(3, '0')} · ${challenge.day} UTC`
      }
      navigation={navigation}
      presentation={presentation}
      onTutorial={openTutorial}
      onChange={daily.save}
      locked={daily.locked}
      sealed={Boolean(result)}
      notice={
        <div className="save-notice" aria-live="polite">
          {daily.saving && (
            <span>
              {daily.game.status === 'won'
                ? 'Verifying restoration…'
                : 'Saving move…'}
            </span>
          )}
          {!daily.saving && daily.error && (
            <>
              <span>{daily.error.message}</span>
              <button
                type="button"
                onClick={daily.reloadRequired ? onReload : daily.retry}
              >
                {daily.reloadRequired ? 'Reload daily island' : 'Retry save'}
              </button>
            </>
          )}
          {refreshFailed && !daily.error && (
            <button type="button" onClick={onReload}>
              Couldn’t refresh · Try again
            </button>
          )}
          {daily.player && daily.player.streak > 0 && (
            <span className="streak">
              🌱 {daily.player.streak}{' '}
              {daily.player.streak === 1 ? 'day' : 'days'} in a row
            </span>
          )}
          {!local && !daily.player && daily.game.status !== 'won' && (
            <span>Guest play · Progress stays in this session</span>
          )}
        </div>
      }
      completion={
        result && daily.player ? (
          <DailyResult
            result={result}
            player={daily.player}
            onShared={daily.markShared}
            onCompare={() => {
              setCompareToday(true);
              setMode('archipelago');
            }}
          />
        ) : (
          !local &&
          !daily.player &&
          daily.game.status === 'won' && (
            <div className="daily-actions result-buttons">
              <button
                type="button"
                onClick={() =>
                  void promptRedditLogin().catch(() => setLoginError(true))
                }
              >
                Sign in to save future runs
              </button>
              {loginError && (
                <p role="status">Sign in on Reddit, then reopen the post.</p>
              )}
            </div>
          )
        )
      }
    />
  );
}

createRoot(document.getElementById('root')!).render(<GameEntry />);
