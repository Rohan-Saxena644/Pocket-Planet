import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { forgottenSpring } from '../shared/puzzles/forgotten-spring.ts';
import type { Puzzle } from '../shared/engine/rules.ts';
import { Restoration } from './Restoration.tsx';
import { Wordmark } from './icons.tsx';
import './styles.css';

function GameEntry() {
  const local = import.meta.env.MODE === 'local-game';
  const [puzzle, setPuzzle] = useState<Puzzle | undefined>(
    local ? forgottenSpring : undefined,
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

  if (puzzle) return <Restoration puzzle={puzzle} />;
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

createRoot(document.getElementById('root')!).render(<GameEntry />);
