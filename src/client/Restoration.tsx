import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import {
  apply,
  availableTools,
  isSoil,
  MEADOW_MOISTURE,
  replaySteps,
  start,
  undo,
} from '../shared/engine/rules.ts';
import type { Game, Goal, Result, Tool } from '../shared/engine/rules.ts';
import { Icon, Wordmark } from './icons.tsx';
import { IslandViewport } from './scene/IslandViewport.tsx';
import { moistureNames, tileCoordinate, tileLabel } from './scene/MapBoard.tsx';
import type { IslandProps } from './scene/types.ts';

import type { Presentation } from './presentation.tsx';
import { Settings } from './presentation.tsx';
import { downloadPostcard, Postcard } from './scene/Postcard.tsx';
import { islandSeason } from './scene/appearance.ts';
import { postcardCells } from '../shared/postcard.ts';

const tools = {
  rain: {
    label: 'Rain',
    detail: 'Soak soil and its edge neighbors',
    commit: 'Let it rain',
  },
  plant: {
    label: 'Plant',
    detail: 'Root a tree in moist soil',
    commit: 'Plant a tree',
  },
  river: {
    label: 'River',
    detail: 'Restore a marked dry channel',
    commit: 'Restore channel',
  },
  meadow: {
    label: 'Meadow',
    detail: 'Sow wildflowers on moist soil',
    commit: 'Sow wildflowers',
  },
} as const;
const goalIcons = {
  meadow: 'flower',
  woodland: 'tree',
  water: 'water',
  pollinators: 'butterfly',
  wildlife: 'rabbit',
} as const;

function describePreview(result: Result) {
  if (!result.ok) return result.reason;
  const { events } = result;
  const changes = [];
  if (events.includes('water-flowed')) changes.push('Spring water will flow.');
  else if (events.includes('river-dug'))
    changes.push('A dry channel will open. Connect it to a spring.');
  if (events.includes('tree-planted'))
    changes.push('A young tree will take root.');
  if (events.includes('meadow-bloomed'))
    changes.push('Wildflowers will bloom.');
  if (events.includes('pollinators-arrived'))
    changes.push('Butterflies will arrive.');
  if (events.includes('rabbit-arrived'))
    changes.push('A rabbit will find shelter.');
  return changes.length
    ? changes.join(' ')
    : 'Soaks this patch and its edge neighbors.';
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

interface Props {
  game: Game;
  label: string;
  navigation: ReactNode;
  presentation: Presentation;
  onTutorial?: () => void;
  locked?: boolean;
  sealed?: boolean;
  notice?: ReactNode;
  completion?: ReactNode;
  initialReplay?: boolean;
  practicePicker?: ReactNode;
  onChange: (game: Game) => void;
}

export function Restoration({
  game,
  label,
  navigation,
  presentation,
  onTutorial,
  locked,
  sealed,
  notice,
  completion,
  initialReplay,
  practicePicker,
  onChange,
}: Props) {
  const puzzle = game.puzzle;
  const options = availableTools(puzzle);
  const [tool, setTool] = useState<Tool>(options[0]);
  const [selected, select] = useState<string>();
  const [effect, setEffect] = useState<IslandProps['effect']>();
  const [feedback, setFeedback] = useState('');
  const [guide, setGuide] = useState(true);
  const [replayStep, setReplayStep] = useState<number | undefined>(
    initialReplay ? 0 : undefined,
  );
  const [autoplay, setAutoplay] = useState(false);
  const effectId = useRef(0);
  const print = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const replaying = replayStep !== undefined;
  const steps = useMemo(
    () =>
      game.status === 'won' ? replaySteps(puzzle, game.history) : undefined,
    [puzzle, game.history, game.status],
  );
  const shown = replayStep === undefined ? game : (steps?.[replayStep] ?? game);
  const replayAction =
    replayStep === undefined || replayStep === 0
      ? undefined
      : game.history[replayStep - 1];
  const replayTile =
    replayAction && shown.tiles.find(({ id }) => id === replayAction.tileId);
  const canAdvance =
    replayStep !== undefined && replayStep < game.history.length;

  useEffect(() => {
    if (!autoplay || !canAdvance || replayStep === undefined) return;
    const timer = window.setTimeout(() => setReplayStep(replayStep + 1), 850);
    return () => window.clearTimeout(timer);
  }, [autoplay, canAdvance, replayStep]);

  const tile = shown.tiles.find((item) => item.id === selected);
  const preview =
    tile && !replaying && game.status === 'playing'
      ? apply(game, { tileId: tile.id, tool })
      : undefined;
  const marked = shown.goals.flatMap((goal) => {
    if (goal.id === 'water')
      return (
        goal.tileIds?.filter((id) => !shown.connectedWater.includes(id)) ?? []
      );
    if (goal.id === 'meadow')
      return (
        goal.tileIds?.filter((id) =>
          shown.tiles.some(
            (tile) => tile.id === id && tile.moisture < MEADOW_MOISTURE,
          ),
        ) ?? []
      );
    return [];
  });
  const rainStep =
    puzzle.ruleset === 1 && game.goals[0].value < game.goals[0].target;
  const suggested =
    guide && puzzle.ruleset === 1 && !game.history.length
      ? puzzle.seedbeds[0]
      : guide && !game.history.length && puzzle.id === 'willow-run'
        ? puzzle.tiles.find(({ terrain }) => terrain === 'bed')?.id
        : undefined;

  const replayEffect = useMemo(() => {
    if (replayStep === undefined || replayStep === 0 || !steps || !replayAction)
      return undefined;
    const change = apply(steps[replayStep - 1], replayAction);
    return change.ok
      ? {
          ...replayAction,
          id: replayStep,
          changed: change.changed,
          events: change.events,
          complete: change.state.status === 'won',
        }
      : undefined;
  }, [replayAction, replayStep, steps]);

  function commit() {
    if (locked || !tile || !preview?.ok) return;
    onChange(preview.state);
    const won = preview.state.status === 'won';
    const objectiveReached = preview.state.goals.some(
      ({ value, target }, index) =>
        value >= target && game.goals[index].value < target,
    );
    setEffect({
      id: ++effectId.current,
      tileId: tile.id,
      tool,
      changed: preview.changed,
      events: preview.events,
      complete: won,
    });
    presentation.cue(won ? 'win' : objectiveReached ? 'goal' : tool);
    setFeedback(preview.message);
    select(undefined);
    if (
      puzzle.ruleset === 1 &&
      !game.history.length &&
      tool === 'rain' &&
      preview.state.goals[0].value >= preview.state.goals[0].target
    ) {
      setTool('plant');
    }
  }

  function rewind(reset: boolean) {
    if (locked || sealed) return;
    onChange(reset ? start(puzzle) : undo(game));
    setEffect(undefined);
    select(undefined);
    setFeedback(
      reset ? 'The island is ready for another try.' : 'Previous move undone.',
    );
    if (reset) {
      setTool(options[0]);
    }
  }

  function seek(step: number) {
    setAutoplay(false);
    setReplayStep(step);
  }

  function openReplay() {
    setReplayStep(0);
    setAutoplay(!reducedMotion);
    select(undefined);
    setEffect(undefined);
    setFeedback('');
  }

  const guideText =
    puzzle.ruleset === 1
      ? rainStep
        ? 'Open the wildflower beds with Rain. One shower can reach two beds that share an edge.'
        : 'Plant beside the existing woodland to extend it. Trees need moist soil, so use Rain on bare patches first.'
      : !game.history.length && puzzle.id === 'willow-run'
        ? 'Start with River. Trace the dry channel from the blue spring to the marked basin.'
        : puzzle.guide;
  const previewGoals = preview?.ok
    ? preview.state.goals.filter(
        (goal, i) =>
          goal.value > game.goals[i].value && game.goals[i].value < goal.target,
      )
    : [];

  return (
    <main className="game-shell">
      <header className="game-header">
        <Wordmark />
        <div className="game-switches">
          <Settings presentation={presentation} onTutorial={onTutorial} />
          {!replaying && game.status === 'playing' && (
            <button
              className="guide-button"
              type="button"
              aria-label="Field guide"
              aria-expanded={guide}
              aria-controls={guide ? 'field-guide' : undefined}
              onClick={() => setGuide(!guide)}
            >
              <Icon name="help" size={19} />
              <span>Field guide</span>
            </button>
          )}
        </div>
      </header>

      {navigation}
      {practicePicker}
      <div className="game-layout">
        <div className="island-heading">
          <p className="kicker">{label}</p>
          <h1>{puzzle.title}</h1>
        </div>
        <section className="island-goals" aria-label="Restoration goals">
          <div className="journal-top">
            <h2>{replaying ? 'Island replay' : 'Restoration'}</h2>
            <span
              className="moves"
              aria-label={`${shown.remaining} of ${puzzle.moves} moves left`}
            >
              <b>{shown.remaining}</b> moves left
            </span>
          </div>
          <div className="move-track" aria-hidden="true">
            {Array.from({ length: puzzle.moves }, (_, i) => (
              <span
                key={i}
                className={i < shown.remaining ? 'available' : ''}
              />
            ))}
          </div>
          <ul className="goals">
            {shown.goals.map((goal) => (
              <GoalRow key={goal.id} goal={goal} />
            ))}
          </ul>
        </section>
        <div className="world-column">
          <IslandViewport
            game={shown}
            onSelect={
              !replaying && game.status === 'playing' ? select : undefined
            }
            selected={
              replayAction
                ? replayAction.tileId
                : game.status === 'playing'
                  ? selected
                  : undefined
            }
            suggested={suggested}
            marked={marked}
            preview={preview?.ok ? preview.changed : []}
            effect={replaying ? replayEffect : effect}
            lowDetail={presentation.lowDetail}
            reducedMotion={reducedMotion}
          />
        </div>
        <aside className="journal" aria-label="Restoration notes">
          {replaying ? (
            <div className="replay-controls">
              <p role="status">
                {replayAction && replayTile
                  ? `Move ${replayStep} of ${game.history.length} · ${tools[replayAction.tool].label} at ${tileCoordinate(replayTile)}`
                  : `Starting island · ${game.history.length} moves to replay`}
              </p>
              <div className="journal-actions">
                <button
                  type="button"
                  disabled={replayStep === 0}
                  onClick={() => seek(replayStep - 1)}
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={!canAdvance}
                  onClick={() => setAutoplay(!autoplay)}
                >
                  {autoplay && canAdvance ? 'Pause' : 'Play'}
                </button>
                <button
                  type="button"
                  disabled={!canAdvance}
                  onClick={() => seek(replayStep + 1)}
                >
                  Next
                </button>
              </div>
              <button
                className="apply"
                type="button"
                onClick={() => {
                  setReplayStep(undefined);
                  setAutoplay(false);
                }}
              >
                Back to restored island
              </button>
            </div>
          ) : (
            <>
              {game.status === 'won' ? (
                <div className="result restored-result" role="status">
                  <Icon
                    name={
                      game.rabbit
                        ? 'rabbit'
                        : game.pollinators.length
                          ? 'butterfly'
                          : 'flower'
                    }
                    size={35}
                  />
                  <h3>{game.grade}</h3>
                  <figure
                    className="restored-print"
                    ref={print}
                    aria-label="Postcard of the restored island"
                  >
                    <Postcard
                      cells={postcardCells(game)}
                      season={islandSeason(puzzle.id)}
                    />
                  </figure>
                  <p>
                    Island restored in {game.history.length} of {puzzle.moves}{' '}
                    moves.
                  </p>
                  {(game.rabbit || game.pollinators.length > 0) && (
                    <p>
                      {game.rabbit ? 'Rabbit shelter' : ''}
                      {game.rabbit && game.pollinators.length > 0 ? ' · ' : ''}
                      {game.pollinators.length > 0
                        ? `${game.pollinators.length} pollinator ${game.pollinators.length === 1 ? 'meadow' : 'meadows'}`
                        : ''}
                    </p>
                  )}
                  <button
                    className="apply replay-button"
                    type="button"
                    onClick={openReplay}
                  >
                    Watch replay <Icon name="arrow" size={17} />
                  </button>
                  <button
                    className="compare-button"
                    type="button"
                    onClick={() => {
                      const svg = print.current?.querySelector('svg');
                      if (svg) downloadPostcard(svg, puzzle.title);
                    }}
                  >
                    Download postcard
                  </button>
                </div>
              ) : game.status === 'spent' ? (
                <div className="result result-spent" role="status">
                  <h3>All moves used.</h3>
                  <p>
                    Undo a move to try another approach, or restart the island.
                  </p>
                </div>
              ) : (
                <>
                  <div
                    className="tools"
                    role="group"
                    aria-label="Restoration tools"
                    style={{
                      gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {options.map((item) => (
                      <button
                        key={item}
                        type="button"
                        className="tool"
                        aria-pressed={tool === item}
                        title={tools[item].detail}
                        onClick={() => setTool(item)}
                      >
                        <Icon
                          name={
                            item === 'river'
                              ? 'water'
                              : item === 'meadow'
                                ? 'flower'
                                : item
                          }
                        />
                        <span>{tools[item].label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="tile-inspector">
                    <div className="tile-title" id="placement-title">
                      {tile ? tileLabel(tile, shown) : tools[tool].detail}
                    </div>
                    <div
                      className={`preview-copy${preview && !preview.ok ? ' placement-invalid' : ''}`}
                      id="placement-preview"
                      aria-live="polite"
                    >
                      {tile && preview ? (
                        <>
                          {isSoil(tile) && `${moistureNames[tile.moisture]} · `}
                          {describePreview(preview)}
                        </>
                      ) : (
                        feedback || 'Choose a patch to preview your move.'
                      )}
                      {previewGoals.length > 0 && (
                        <p className="goal-preview">
                          {previewGoals
                            .map(
                              (goal) =>
                                `${goal.title} ${Math.min(goal.value, goal.target)}/${goal.target}`,
                            )
                            .join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    className="apply"
                    type="button"
                    disabled={locked || !preview?.ok}
                    aria-describedby="placement-title placement-preview"
                    onClick={commit}
                  >
                    <span>{tools[tool].commit}</span>
                    <span>
                      {preview?.ok
                        ? `${preview.state.remaining} left`
                        : '1 move'}{' '}
                      <Icon name="arrow" size={17} />
                    </span>
                  </button>
                </>
              )}
              {guide && game.status === 'playing' && (
                <div className="field-guide" id="field-guide">
                  <Icon name="help" size={20} />
                  <p>{guideText}</p>
                </div>
              )}
              {!sealed && (
                <div className="journal-actions">
                  <button
                    type="button"
                    disabled={locked || !game.history.length}
                    onClick={() => rewind(false)}
                  >
                    <Icon name="undo" size={17} /> Undo
                  </button>
                  <button
                    type="button"
                    disabled={locked || !game.history.length}
                    onClick={() => rewind(true)}
                  >
                    <Icon name="restart" size={17} /> Restart
                  </button>
                </div>
              )}
              {completion}
              {notice}
              {game.status !== 'playing' && feedback && (
                <p className="feedback" aria-live="polite">
                  {feedback}
                </p>
              )}
            </>
          )}
        </aside>
      </div>
    </main>
  );
}

function GoalRow({ goal }: { goal: Goal }) {
  const count = Math.min(goal.value, goal.target);
  const done = count === goal.target;
  return (
    <li className={done ? 'goal-done' : ''}>
      <span className="goal-icon">
        <Icon name={done ? 'check' : goalIcons[goal.id]} size={19} />
      </span>
      <span>{goal.title}</span>
      <span className="goal-count" aria-label={`${count} of ${goal.target}`}>
        {count}/{goal.target}
      </span>
    </li>
  );
}
