import { requestExpandedMode } from '@devvit/web/client';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { featuredPuzzle } from '../shared/puzzles/catalog.ts';
import { start } from '../shared/engine/rules.ts';
import { Icon, Wordmark } from './icons.tsx';
import { Postcard } from './scene/Postcard.tsx';
import { postcardCells } from '../shared/postcard.ts';
import './styles.css';

function Splash() {
  const [error, setError] = useState(false);
  return (
    <main className="splash">
      <Wordmark />
      <Postcard
        className="splash-postcard"
        cells={postcardCells(start(featuredPuzzle))}
      />
      <h1>Restore today’s island</h1>
      <p>A little world. A little time. A million possibilities.</p>
      <button
        className="apply"
        type="button"
        onClick={(event) => {
          try {
            void Promise.resolve(
              requestExpandedMode(event.nativeEvent, 'game'),
            ).catch(() => setError(true));
          } catch {
            setError(true);
          }
        }}
      >
        Open the island <Icon name="arrow" size={19} />
      </button>
      {error && <p role="status">The island could not be opened. Try again.</p>}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Splash />);
