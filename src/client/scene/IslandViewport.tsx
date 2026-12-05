import { Component, Suspense, lazy, useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import MapBoard from './MapBoard.tsx';
import type { IslandProps } from './types.ts';
import { Icon } from '../icons.tsx';
import { islandSeason } from './appearance.ts';

const IslandScene = lazy(() => import('./IslandScene.tsx'));

class SceneBoundary extends Component<
  { fallback: ReactNode; onFailure: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function IslandViewport(props: IslandProps) {
  const [useMap, setMap] = useState(false);
  const [failed, setFailed] = useState(
    () => typeof WebGL2RenderingContext === 'undefined',
  );
  const onFailure = useCallback(() => setFailed(true), []);
  const map = <MapBoard {...props} />;
  const showMap = useMap || failed;
  const restored = props.game.status === 'won';
  return (
    <section
      className={`viewport${restored ? ' island-restored' : ''}`}
      data-season={islandSeason(props.game.puzzle.id)}
      aria-label="Interactive island"
    >
      <div className="viewport-light" aria-hidden="true" />
      <div className="viewport-caption">
        <span className="weather-dot" />{' '}
        {restored ? 'Restored island' : 'Island survey'}
      </div>
      {!failed && (
        <button
          className="view-mode"
          type="button"
          onClick={() => setMap(!useMap)}
        >
          <Icon name={showMap ? 'cube' : 'map'} size={16} />{' '}
          {showMap ? '3D view' : 'Field map'}
        </button>
      )}
      <div className="board-stage">
        {showMap ? (
          map
        ) : (
          <SceneBoundary fallback={map} onFailure={onFailure}>
            <Suspense fallback={map}>
              <IslandScene
                key={props.lowDetail ? 'light' : 'full'}
                {...props}
                onFailure={onFailure}
              />
            </Suspense>
          </SceneBoundary>
        )}
      </div>
      {failed && <p className="fallback-note">Field map · 2D view</p>}
      {props.game.status === 'playing' && (
        <div className="viewport-foot">
          {props.onSelect ? 'Select a patch to inspect it' : 'Replay view'}
        </div>
      )}
    </section>
  );
}
