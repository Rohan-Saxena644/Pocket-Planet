import { useState } from 'react';
import { shareText } from '../shared/daily.ts';
import type { PlayerDay, ResultSummary } from '../shared/daily.ts';
import { request } from './api.ts';

export async function promptRedditLogin() {
  const { showLoginPrompt } = await import('@devvit/web/client');
  await showLoginPrompt();
}

export function DailyResult({
  result,
  player,
  onShared,
  onCompare,
}: {
  result: ResultSummary;
  player: PlayerDay;
  onShared: () => void;
  onCompare: () => void;
}) {
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showText, setShowText] = useState(false);
  const [feedback, setFeedback] = useState('');
  const text = shareText(result);

  async function share() {
    setShowText(true);
    try {
      const { showShareSheet } = await import('@devvit/web/client');
      await showShareSheet({ title: 'Pocket Planet', text });
    } catch {
      setFeedback('Use the text below to share your result.');
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback('Result copied.');
    } catch {
      setFeedback('Select and copy the result text below.');
    }
  }

  async function publish() {
    setBusy(true);
    setFeedback('');
    try {
      await request<{ id: string }>('community/contribute', {
        body: { day: result.day },
      });
      setAsk(false);
      onShared();
      setFeedback('Your island has joined the archipelago.');
    } catch (error) {
      setFeedback(
        error instanceof Error
          ? error.message
          : 'The island could not be added.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="daily-actions" aria-label="Verified result">
      <p className="verified-result">
        <strong>Verified daily restoration</strong>
        {player.rank && (
          <span>
            Place {player.rank.place} of {player.rank.restored}{' '}
            {player.rank.restored === 1 ? 'restoration' : 'restorations'}
          </span>
        )}
      </p>
      <div className="result-buttons">
        {!player.shared && !ask && (
          <button type="button" onClick={() => setAsk(true)}>
            Add to archipelago
          </button>
        )}
        {player.shared && (
          <span className="shared-label">In the archipelago</span>
        )}
        <button type="button" onClick={() => void share()}>
          Share result
        </button>
      </div>
      <button type="button" className="compare-button" onClick={onCompare}>
        Compare today’s solutions
      </button>
      {ask && (
        <div className="share-confirm">
          <p>
            Share this island anonymously with this subreddit’s archipelago?
            Players who restore the same daily island can see your moves.
          </p>
          <div className="result-buttons">
            <button
              type="button"
              disabled={busy}
              onClick={() => void publish()}
            >
              {busy ? 'Adding…' : 'Add my island'}
            </button>
            <button type="button" disabled={busy} onClick={() => setAsk(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}
      {showText && (
        <div className="share-confirm">
          <label>
            <span>Result text</span>
            <textarea
              readOnly
              value={text}
              rows={5}
              onFocus={(event) => event.currentTarget.select()}
            />
          </label>
          <div className="result-buttons">
            <button type="button" onClick={() => void copy()}>
              Copy result
            </button>
            <button type="button" onClick={() => setShowText(false)}>
              Close
            </button>
          </div>
        </div>
      )}
      {feedback && (
        <p className="feedback" role="status">
          {feedback}
        </p>
      )}
    </section>
  );
}
