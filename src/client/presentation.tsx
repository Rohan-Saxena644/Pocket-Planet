import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './icons.tsx';
import type { Cue } from './sound.ts';
import { playCue } from './sound.ts';

export interface Presentation {
  lowDetail: boolean;
  setLowDetail: (value: boolean) => void;
  sound: boolean;
  soundAvailable: boolean;
  toggleSound: () => void;
  cue: (name: Cue) => void;
}

function readOption(name: string): boolean {
  try {
    return localStorage.getItem(`pp:display:${name}`) === 'on';
  } catch {
    return false;
  }
}

function saveOption(name: string, value: boolean) {
  try {
    localStorage.setItem(`pp:display:${name}`, value ? 'on' : 'off');
  } catch {
    /* Embedded storage can be disabled. */
  }
}

export function usePresentation(): Presentation {
  const [lowDetail, setDetail] = useState(() => readOption('light'));
  const [sound, setSound] = useState(() => readOption('sound'));
  const [soundAvailable, setSoundAvailable] = useState(
    () => typeof AudioContext !== 'undefined',
  );
  const soundEnabled = useRef(sound);
  const audio = useRef<{ context: AudioContext; gain: GainNode } | undefined>(
    undefined,
  );

  const releaseAudio = useCallback(() => {
    const current = audio.current;
    audio.current = undefined;
    if (current) void current.context.close().catch(() => {});
  }, []);

  useEffect(() => {
    const visibility = () => {
      if (document.hidden) releaseAudio();
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      releaseAudio();
    };
  }, [releaseAudio]);

  function cue(name: Cue) {
    if (!soundEnabled.current || !soundAvailable || document.hidden) return;
    try {
      let current = audio.current;
      if (!current) {
        const context = new AudioContext();
        const gain = context.createGain();
        gain.gain.value = 0.14;
        gain.connect(context.destination);
        current = { context, gain };
        audio.current = current;
      }
      const { context, gain } = current;
      const render = () => {
        if (
          !soundEnabled.current ||
          document.hidden ||
          audio.current?.context !== context
        )
          return;
        gain.gain.setValueAtTime(0.14, context.currentTime);
        playCue(context, gain, name);
      };
      if (context.state === 'running') render();
      else
        void context
          .resume()
          .then(render)
          .catch(() => {});
    } catch {
      setSoundAvailable(false);
    }
  }

  return {
    lowDetail,
    setLowDetail: (value) => {
      setDetail(value);
      saveOption('light', value);
    },
    sound,
    soundAvailable,
    toggleSound: () => {
      const enabled = !soundEnabled.current;
      soundEnabled.current = enabled;
      setSound(enabled);
      saveOption('sound', enabled);
      if (enabled) cue('ready');
      else releaseAudio();
    },
    cue,
  };
}

export function Settings({
  presentation,
  onTutorial,
}: {
  presentation: Presentation;
  onTutorial?: () => void;
}) {
  return (
    <details
      className="game-settings"
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || !event.currentTarget.open) return;
        event.currentTarget.open = false;
        event.currentTarget.querySelector('summary')?.focus();
        event.stopPropagation();
      }}
    >
      <summary aria-label="Game settings" title="Game settings">
        <Icon name="settings" size={20} />
      </summary>
      <div className="settings-panel">
        <button
          type="button"
          aria-pressed={presentation.sound}
          disabled={!presentation.soundAvailable}
          onClick={presentation.toggleSound}
        >
          <Icon name={presentation.sound ? 'volume' : 'mute'} size={17} />
          {presentation.soundAvailable
            ? `Sound ${presentation.sound ? 'on' : 'off'}`
            : 'Sound unavailable'}
        </button>
        <button
          type="button"
          aria-pressed={presentation.lowDetail}
          onClick={() => presentation.setLowDetail(!presentation.lowDetail)}
        >
          <Icon name="cube" size={17} />{' '}
          {presentation.lowDetail ? 'Low-detail 3D' : 'Full-detail 3D'}
        </button>
        {onTutorial && (
          <button
            type="button"
            onClick={(event) => {
              const details = event.currentTarget.closest('details');
              if (details) details.open = false;
              onTutorial();
            }}
          >
            <Icon name="help" size={17} /> Play tutorial
          </button>
        )}
      </div>
    </details>
  );
}
