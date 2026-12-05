import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { PAGE_SIZE, offsetDay } from '../shared/daily.ts';
import type {
  ArchipelagoPage,
  IslandPage,
  IslandReplay,
  PublishedIsland,
  ResultSummary,
} from '../shared/daily.ts';
import { replay } from '../shared/engine/rules.ts';
import { request } from './api.ts';
import { Icon, Wordmark } from './icons.tsx';
import { Restoration } from './Restoration.tsx';
import { promptRedditLogin } from './DailyResult.tsx';
import { Settings } from './presentation.tsx';
import type { Presentation } from './presentation.tsx';
import { Postcard } from './scene/Postcard.tsx';
import { islandSeason } from './scene/appearance.ts';
import type { Season } from './scene/appearance.ts';

interface Props {
  community: boolean;
  initialTodayOnly: boolean;
  online: boolean;
  signedIn: boolean;
  navigation: ReactNode;
  presentation: Presentation;
  onTutorial: () => void;
}

export function IslandArchive({
  community,
  initialTodayOnly,
  online,
  signedIn,
  navigation,
  presentation,
  onTutorial,
}: Props) {
  const enabled = online && (community || signedIn);
  const [offset, setOffset] = useState(0);
  const [week, setWeek] = useState<string>();
  const [todayOnly, setTodayOnly] = useState(initialTodayOnly);
  const [retry, setRetry] = useState(0);
  const [page, setPage] = useState<
    ArchipelagoPage | IslandPage<ResultSummary>
  >();
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<PublishedIsland>();
  const [opened, setOpened] = useState<IslandReplay>();
  const [opening, setOpening] = useState(false);
  const [replayError, setReplayError] = useState('');
  const query = new URLSearchParams({ offset: String(offset) });
  if (week) query.set('week', week);
  if (todayOnly) query.set('today', '1');
  const endpoint = `${community ? 'community/islands' : 'collection'}?${query}`;

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    void request<ArchipelagoPage | IslandPage<ResultSummary>>(endpoint, {
      signal: controller.signal,
    })
      .then((result) => {
        if (!controller.signal.aborted) {
          setPage(result);
          setLoading(false);
        }
      })
      .catch((failure: Error) => {
        if (!controller.signal.aborted) {
          setError(failure.message);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [enabled, endpoint, retry]);

  function pageTo(next: number, targetWeek = week) {
    setPage(undefined);
    setError('');
    setSelected(undefined);
    setReplayError('');
    setLoading(true);
    setOffset(next);
    setWeek(targetWeek);
  }

  async function open(path: string) {
    setOpening(true);
    setReplayError('');
    try {
      const result = await request<IslandReplay>(path);
      if (replay(result.challenge.puzzle, result.actions)?.status !== 'won') {
        throw new Error('This island can’t be reconstructed.');
      }
      setOpened(result);
    } catch (error) {
      setReplayError(
        error instanceof Error
          ? error.message
          : 'This island could not be opened.',
      );
    } finally {
      setOpening(false);
    }
  }

  const board = opened && replay(opened.challenge.puzzle, opened.actions);
  if (opened && board) {
    return (
      <Restoration
        game={board}
        presentation={presentation}
        onTutorial={onTutorial}
        label={`${community ? 'Community island' : 'My island'} · ${opened.challenge.day} UTC`}
        navigation={
          <>
            {navigation}
            <button
              type="button"
              className="archive-back"
              onClick={() => setOpened(undefined)}
            >
              ← Back to {community ? 'archipelago' : 'my islands'}
            </button>
          </>
        }
        onChange={() => {}}
        sealed
        initialReplay={community}
      />
    );
  }

  const calendar = page && 'week' in page ? page : undefined;
  return (
    <main className="game-shell">
      <header className="game-header">
        <Wordmark />
        <Settings presentation={presentation} onTutorial={onTutorial} />
      </header>
      {navigation}
      <section className="archive-view" aria-labelledby="archive-title">
        <div className="island-heading">
          <h1 id="archive-title">
            {community ? 'Community Archipelago' : 'My Islands'}
          </h1>
        </div>
        {calendar && todayOnly && (
          <div className="week-picker">
            <span>Today’s contributions</span>
            <button
              type="button"
              onClick={() => {
                pageTo(0);
                setWeek(undefined);
                setTodayOnly(false);
              }}
            >
              Browse this week
            </button>
          </div>
        )}
        {calendar && !todayOnly && (
          <div className="week-picker">
            <button
              type="button"
              disabled={!calendar.hasEarlier || opening}
              onClick={() => pageTo(0, offsetDay(calendar.week, -7))}
            >
              ← Earlier
            </button>
            <span>
              {calendar.week} – {offsetDay(calendar.week, 6)} UTC
            </span>
            <button
              type="button"
              disabled={!calendar.hasLater || opening}
              onClick={() => pageTo(0, offsetDay(calendar.week, 7))}
            >
              Later →
            </button>
          </div>
        )}
        {calendar && calendar.contributionCount > 0 && (
          <p className="community-count">
            This subreddit restored and shared{' '}
            <strong>
              {calendar.contributionCount}{' '}
              {calendar.contributionCount === 1 ? 'island' : 'islands'}
            </strong>{' '}
            {todayOnly ? 'today' : 'in this collection'}.
          </p>
        )}
        {!online ? (
          <EmptyState message="Play inside a Reddit post to browse saved islands." />
        ) : !enabled ? (
          <>
            <EmptyState message="Sign in on Reddit to collect the daily islands you restore." />
            <button
              className="archive-back"
              type="button"
              onClick={() =>
                void promptRedditLogin().catch(() =>
                  setReplayError('Sign in on Reddit, then reopen the post.'),
                )
              }
            >
              Sign in
            </button>
          </>
        ) : loading ? (
          <p role="status">Looking for islands…</p>
        ) : error ? (
          <div className="archive-message" role="status">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => {
                pageTo(offset);
                setRetry(retry + 1);
              }}
            >
              Try again
            </button>
          </div>
        ) : page && page.islands.length === 0 && offset > 0 ? (
          <button
            type="button"
            onClick={() => pageTo(Math.max(0, offset - PAGE_SIZE))}
          >
            Previous page
          </button>
        ) : page && page.islands.length === 0 ? (
          <EmptyState
            message={
              community
                ? todayOnly
                  ? 'No solutions have been shared for today’s island yet. You can add yours from your daily result.'
                  : 'No islands have been shared here this week. Restore a daily island and add it to give this shore its first neighbor.'
                : 'Your collection is empty. Restore a daily island to keep it here.'
            }
          />
        ) : (
          page && (
            <>
              <div className="postcard-grid">
                {page.islands.map((item) => {
                  const shared = 'result' in item ? item : undefined;
                  const summary: ResultSummary =
                    'result' in item ? item.result : item;
                  return (
                    <article
                      className="postcard"
                      key={shared?.id ?? summary.day}
                    >
                      <MiniIsland
                        cells={shared?.preview}
                        season={shared && islandSeason(shared.puzzleId)}
                      />
                      <div className="postcard-caption">
                        <p className="kicker">{summary.day} UTC</p>
                        <h2>{summary.title}</h2>
                        <p>
                          {summary.grade} · {summary.moves}/{summary.budget}{' '}
                          moves
                        </p>
                        {shared ? (
                          shared.canReplay ? (
                            <button
                              type="button"
                              disabled={opening}
                              onClick={() => {
                                setSelected(shared);
                                setReplayError('');
                              }}
                            >
                              Inspect solution
                            </button>
                          ) : (
                            <span className="sealed-caption">
                              Replay unlocks after your daily win
                            </span>
                          )
                        ) : (
                          <button
                            type="button"
                            disabled={opening}
                            onClick={() =>
                              void open(`collection/${summary.day}`)
                            }
                          >
                            Open island
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
              <div className="archive-pagination">
                <button
                  type="button"
                  disabled={offset === 0 || opening}
                  onClick={() => pageTo(Math.max(0, offset - PAGE_SIZE))}
                >
                  Previous page
                </button>
                <button
                  type="button"
                  disabled={page.next === null || opening}
                  onClick={() => {
                    if (page.next !== null) pageTo(page.next);
                  }}
                >
                  Next page
                </button>
              </div>
            </>
          )
        )}
        {selected && (
          <section className="spoiler" aria-label="Solution spoiler warning">
            <p>
              <strong>Solution spoiler</strong> · {selected.result.title}
            </p>
            <p>This replay reveals the contributor’s exact moves.</p>
            <div className="result-buttons">
              <button
                type="button"
                disabled={opening}
                onClick={() => void open(`replay/${selected.id}`)}
              >
                {opening ? 'Opening…' : 'Reveal replay'}
              </button>
              <button
                type="button"
                disabled={opening}
                onClick={() => {
                  setSelected(undefined);
                  setReplayError('');
                }}
              >
                Cancel
              </button>
            </div>
          </section>
        )}
        {opening && !selected && <p role="status">Opening your island…</p>}
        {replayError && <p role="status">{replayError}</p>}
      </section>
    </main>
  );
}

function MiniIsland({ cells, season }: { cells?: string; season?: Season }) {
  if (!cells)
    return (
      <div className="little-island sealed-island" aria-hidden="true">
        <Icon name="brand" size={42} />
      </div>
    );
  return (
    <div className="little-island">
      <Postcard cells={cells} season={season} />
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="archive-empty">
      <Icon name="brand" size={52} />
      <p>{message}</p>
    </div>
  );
}
