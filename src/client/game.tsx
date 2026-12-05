import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { featuredPuzzle, puzzleCatalog } from '../shared/puzzles/catalog.ts';
import { start } from '../shared/engine/rules.ts';
import type { Game, Puzzle } from '../shared/engine/rules.ts';
import { Restoration } from './Restoration.tsx';
import { Wordmark } from './icons.tsx';
import './styles.css';

function GameEntry() {
  const local = import.meta.env.MODE === 'local-game';
  const [puzzle, setPuzzle] = useState<Puzzle | undefined>(
    local ? featuredPuzzle : undefined,
  );
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState(false);
  useEffect(() => {
    if (local) return;
    const request = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/init', { signal: request.signal });
        if (!response.ok)
          throw new Error(`Island request returned ${response.status}`);
        const data = (await response.json()) as { puzzle: Puzzle };
        setPuzzle(data.puzzle);
      } catch {
        if (!request.signal.aborted) setError(true);
      }
    }
    void load();
    return () => request.abort();
  }, [attempt, local]);

  if (puzzle) return <GameSession featured={puzzle} />;
  return (
    <main className="loading">
      <Wordmark />
      <p role="status">
        {error ? 'The island could not be loaded.' : 'Opening the island…'}
      </p>
      {error && (
        <button
          type="button"
          className="apply"
          onClick={() => {
            setError(false);
            setAttempt(attempt + 1);
          }}
        >
          Try again
        </button>
      )}
    </main>
  );
}

function GameSession({ featured }: { featured: Puzzle }) {
  const [featuredRun, setFeaturedRun] = useState(() => start(featured));
  const [practiceRuns, setPracticeRuns] = useState<Record<string, Game>>({});
  const [practiceId, setPracticeId] = useState(puzzleCatalog[0].id);
  const [practice, setPractice] = useState(false);
  const practicePuzzle =
    puzzleCatalog.find((puzzle) => puzzle.id === practiceId) ??
    puzzleCatalog[0];
  const game = practice
    ? (practiceRuns[practiceId] ?? start(practicePuzzle))
    : featuredRun;

  return (
    <Restoration
      key={practice ? `practice:${practiceId}` : `featured:${featured.id}`}
      game={game}
      practice={practice}
      onChange={
        practice
          ? (next) =>
              setPracticeRuns((runs) => ({ ...runs, [practiceId]: next }))
          : setFeaturedRun
      }
      onTogglePractice={() => setPractice(!practice)}
      practicePicker={
        practice && (
          <label className="practice-picker">
            <span>Choose a practice island</span>
            <select
              value={practiceId}
              onChange={(event) => setPracticeId(event.target.value)}
            >
              {puzzleCatalog.map((puzzle) => (
                <option key={puzzle.id} value={puzzle.id}>
                  {puzzle.title}
                </option>
              ))}
            </select>
          </label>
        )
      }
    />
  );
}

createRoot(document.getElementById('root')!).render(<GameEntry />);
