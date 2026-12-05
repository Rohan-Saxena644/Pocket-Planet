import type { ReactNode } from 'react';

type IconName =
  | 'brand'
  | 'rain'
  | 'plant'
  | 'undo'
  | 'restart'
  | 'flower'
  | 'tree'
  | 'check'
  | 'settings'
  | 'volume'
  | 'mute'
  | 'help'
  | 'map'
  | 'cube'
  | 'water'
  | 'channel'
  | 'basin'
  | 'rock'
  | 'dry'
  | 'grass'
  | 'butterfly'
  | 'rabbit'
  | 'arrow';

const paths: Record<IconName, ReactNode> = {
  brand: (
    <>
      <path d="m3 13 9 5 9-5-9-4zM3 13l3 5 6 3 6-3 3-5" />
      <path d="M12 14V7m0 3C7 10 6 6 6 4c4 0 6 2 6 5m0-1c0-3 2-5 6-5 0 3-2 5-6 5" />
    </>
  ),
  rain: (
    <>
      <path d="M6 15a4 4 0 1 1 .8-7.9 5.6 5.6 0 0 1 10.8 1.2A3.4 3.4 0 1 1 18 15h-1" />
      <path d="m8 17-1 2m5-3-2 4m6-3-1 2" />
    </>
  ),
  plant: (
    <>
      <path d="M12 20v-8m0 2C6 14 4 11 4 6c6 0 8 3 8 7m0-2c0-4 3-7 8-7 0 5-3 8-8 8M7 20h10" />
    </>
  ),
  undo: (
    <>
      <path d="M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3" />
    </>
  ),
  restart: (
    <>
      <path d="M4 12a8 8 0 1 1 2.4 5.7M4 5v7h7" />
    </>
  ),
  flower: (
    <>
      <path d="M12 14c-5 5-8-2-3-3-6-1-2-7 1-4-2-6 6-6 4 0 4-4 7 3 1 4 5 1 2 8-3 3zm0 0v7m0-2c-2 0-3-1-4-2" />
      <circle cx="12" cy="10" r="1" />
    </>
  ),
  tree: (
    <>
      <path d="m12 3-5 7h3l-5 6h14l-5-6h3zm0 13v5m-3 0h6" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  settings: (
    <>
      <path d="M4 6h16M4 12h16M4 18h16" />
      <circle cx="8" cy="6" r="2" fill="var(--paper)" />
      <circle cx="15" cy="12" r="2" fill="var(--paper)" />
      <circle cx="10" cy="18" r="2" fill="var(--paper)" />
    </>
  ),
  volume: (
    <>
      <path d="M4 10h4l5-4v12l-5-4H4Zm12-1c2 2 2 4 0 6m2-8c3 3 3 7 0 10" />
    </>
  ),
  mute: (
    <>
      <path d="M4 10h4l5-4v12l-5-4H4Zm12 0 4 4m0-4-4 4" />
    </>
  ),
  help: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9a2.5 2.5 0 1 1 3.4 2.3c-.7.3-.9.7-.9 1.7m0 3h.01" />
    </>
  ),
  map: (
    <>
      <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15" />
    </>
  ),
  cube: (
    <>
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zm0 9 8-4.5M12 12 4 7.5m8 4.5v9" />
    </>
  ),
  channel: (
    <>
      <path d="m4 18 6-4 4-7 6-3m-9 15 4-3 4-7" />
      <path d="m5 7 2-1m13 12 1-2" />
    </>
  ),
  basin: (
    <>
      <path d="M3 10c1-4 17-4 18 0 2 7-2 10-9 10S1 17 3 10Z" />
      <path d="M3 10c0 3 18 3 18 0" />
    </>
  ),
  water: (
    <>
      <path d="M3 8c3-4 6 4 9 0s6 4 9 0M3 15c3-4 6 4 9 0s6 4 9 0" />
    </>
  ),
  rock: <path d="m3 17 5-10 7-3 6 10-3 4H6zm12-13-3 9 6 5" />,
  dry: <path d="m3 8 6 3 3-4 2 5 7 2M9 11l-2 6m7-5 2 6" />,
  grass: (
    <path d="M6 19c0-7-2-8-3-9m9 9c0-8-2-12-4-14m5 14c1-7 4-10 8-11m-6 11c1-3 3-4 5-4" />
  ),
  butterfly: (
    <path d="M12 12c-4-8-10-7-8-2 1 2 3 3 5 3-4 1-3 6 0 5 2 0 3-2 3-4m0-2c4-8 10-7 8-2-1 2-3 3-5 3 4 1 3 6 0 5-2 0-3-2-3-4m-2-7 2 3 2-3" />
  ),
  rabbit: (
    <>
      <path d="M8 13C4 9 5 4 7 3c3-1 4 5 4 8 0-3 3-9 5-8 3 1 0 8-1 10 7 3 5 8-3 8s-9-5-4-8z" />
      <path d="M9 16h.01m6 0h.01" />
    </>
  ),
  arrow: <path d="M4 12h15m-6-6 6 6-6 6" />,
};

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="wordmark">
      <span className="wordmark-icon">
        <Icon name="brand" size={24} />
      </span>
      Pocket Planet
    </span>
  );
}
