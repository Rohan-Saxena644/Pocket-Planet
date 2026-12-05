import { useEffect, useRef, useState } from 'react';
import { apply, start, undo } from '../shared/engine/rules.ts';
import type { Puzzle, Result, Tool } from '../shared/engine/rules.ts';
import { Icon, Wordmark } from './icons.tsx';
import { IslandViewport } from './scene/IslandViewport.tsx';
import { moistureNames, tileLabel } from './scene/MapBoard.tsx';
import type { IslandProps } from './scene/types.ts';

const tools = {
  rain: { label: 'Rain', detail: 'Soak soil and its edge neighbors' },
  plant: { label: 'Plant', detail: 'Root a tree in moist soil' },
} as const;

function describePreview(result: Result) {
  if (!result.ok) return result.reason;
  const { events } = result;
  const change = events.includes('tree-planted')
    ? 'A young tree will take root.'
    : events.includes('meadow-bloomed')
      ? 'Wildflowers will bloom.'
      : 'Soaks this patch and its edge neighbors.';
  return events.includes('rabbit-arrived')
    ? change + ' A rabbit will find shelter.'
    : change;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return reduced;
}

export function Restoration({ puzzle }: { puzzle: Puzzle }) {
  const [game, setGame] = useState(() => start(puzzle));
  const [tool, setTool] = useState<Tool>('rain');
  const [selected, select] = useState<string>();
  const [effect, setEffect] = useState<IslandProps['effect']>();
  const [feedback, setFeedback] = useState('');
  const [guide, setGuide] = useState(true);
  const effectId = useRef(0);
  const reducedMotion = useReducedMotion();
  const tile = game.tiles.find((item) => item.id === selected);
  const preview =
    tile && game.status === 'playing'
      ? apply(game, { tileId: tile.id, tool })
      : undefined;
  const rainStep = game.goals[0].value < game.goals[0].target;
  const suggested =
    guide && !game.history.length ? puzzle.seedbeds[0] : undefined;
  const won = game.status === 'won';

  function commit() {
    if (!tile || !preview?.ok) return;
    setGame(preview.state);
    setEffect({ id: ++effectId.current, tileId: tile.id, tool });
    setFeedback(preview.message);
    if (
      !game.history.length &&
      tool === 'rain' &&
      preview.state.goals[0].value >= preview.state.goals[0].target
    ) {
      setTool('plant');
      select(undefined);
    }
  }

  function rewind(reset: boolean) {
    setGame(reset ? start(puzzle) : undo(game));
    setEffect(undefined);
    setFeedback(
      reset ? 'The island is ready for another try.' : 'Previous move undone.',
    );
    if (reset) {
      setTool('rain');
      select(undefined);
    }
  }

  return (
    <main className="game-shell">
      <header className="game-header">
        <Wordmark />
        <button
          className="guide-button"
          type="button"
          aria-expanded={guide}
          aria-controls={guide ? 'field-guide' : undefined}
          onClick={() => setGuide(!guide)}
        >
          <Icon name="help" size={19} />
          <span>Field guide</span>
        </button>
      </header>

      <div className="game-layout">
        <div className="world-column">
          <div className="island-heading">
            <p className="kicker">Introductory island</p>
            <h1>{puzzle.title}</h1>
          </div>
          <IslandViewport
            game={game}
            onSelect={select}
            selected={selected}
            suggested={suggested}
            preview={preview?.ok ? preview.changed : []}
            effect={effect}
            reducedMotion={reducedMotion}
          />
        </div>

        <aside className="journal" aria-label="Restoration notes">
          <div className="journal-top">
            <h2>Restoration</h2>
            <span
              className="moves"
              aria-label={`${game.remaining} of ${puzzle.moves} moves left`}
            >
              <b>{game.remaining}</b> moves left
            </span>
          </div>
          <div className="move-track" aria-hidden="true">
            {Array.from({ length: puzzle.moves }, (_, i) => (
              <span key={i} className={i < game.remaining ? 'available' : ''} />
            ))}
          </div>

          <ul className="goals">
            {game.goals.map((goal) => {
              const done = goal.value >= goal.target;
              return (
                <li key={goal.id} className={done ? 'goal-done' : ''}>
                  <span className="goal-icon">
                    <Icon
                      name={
                        done
                          ? 'check'
                          : goal.id === 'meadow'
                            ? 'flower'
                            : 'tree'
                      }
                      size={19}
                    />
                  </span>
                  <span>{goal.title}</span>
                  <span
                    className="goal-count"
                    aria-label={`${goal.value} of ${goal.target}`}
                  >
                    {goal.value}/{goal.target}
                  </span>
                </li>
              );
            })}
          </ul>

          {guide && game.status === 'playing' && (
            <div id="field-guide" className="field-guide">
              <Icon name={rainStep ? 'rain' : 'plant'} size={20} />
              <p>
                {rainStep
                  ? 'Open the wildflower beds with Rain. One shower can reach two beds that share an edge.'
                  : 'Plant beside the existing woodland to extend it. Trees need moist soil, so use Rain on bare patches first.'}
              </p>
            </div>
          )}

          {won ? (
            <div className="result" role="status">
              <Icon name="rabbit" size={35} />
              <h3>The island is restored.</h3>
              <p>
                Both objectives met in {game.history.length} of {puzzle.moves}{' '}
                moves. A rabbit has come home to the woods.
              </p>
            </div>
          ) : game.status === 'spent' ? (
            <div className="result result-spent" role="status">
              <h3>All moves used.</h3>
              <p>Undo a move to try another approach, or restart the island.</p>
            </div>
          ) : (
            <>
              <div
                className="tools"
                role="group"
                aria-label="Restoration tools"
              >
                {(['rain', 'plant'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="tool"
                    aria-pressed={tool === item}
                    title={tools[item].detail}
                    onClick={() => setTool(item)}
                  >
                    <Icon name={item} />
                    <span>{tools[item].label}</span>
                  </button>
                ))}
              </div>
              <div className="tile-inspector">
                <div className="tile-title">
                  {tile ? tileLabel(tile) : 'Choose a patch'}
                </div>
                <p className="preview-copy" aria-live="polite">
                  {tile && preview ? (
                    <>
                      {tile.terrain !== 'rock' &&
                        tile.terrain !== 'water' &&
                        `${moistureNames[tile.moisture]} · `}
                      {describePreview(preview)}
                    </>
                  ) : (
                    'Tap a tile for a placement preview. Use Field map to select tiles by keyboard.'
                  )}
                </p>
              </div>
              <button
                className="apply"
                type="button"
                disabled={!preview?.ok}
                onClick={commit}
              >
                <span>{tool === 'rain' ? 'Let it rain' : 'Plant a tree'}</span>
                <span>
                  {preview?.ok ? `${preview.state.remaining} left` : '1 move'}{' '}
                  <Icon name="arrow" size={17} />
                </span>
              </button>
            </>
          )}

          <div className="journal-actions">
            <button
              type="button"
              disabled={!game.history.length}
              onClick={() => rewind(false)}
            >
              <Icon name="undo" size={17} /> Undo
            </button>
            <button
              type="button"
              disabled={!game.history.length}
              onClick={() => rewind(true)}
            >
              <Icon name="restart" size={17} /> Restart
            </button>
          </div>
          <p className="feedback" aria-live="polite">
            {feedback}
          </p>
        </aside>
      </div>
    </main>
  );
}
