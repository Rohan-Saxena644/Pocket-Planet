import type { Season } from './appearance.ts';

const ground: Record<string, readonly [string, string]> = {
  g: ['#b4ca89', '#a9bd7d'],
  d: ['#d6a87b', '#d8b484'],
  f: ['#9db474', '#91ad72'],
  a: ['#bfcc83', '#c7cd82'],
  m: ['#c3b884', '#c8b987'],
  w: ['#82bec0', '#78b3b5'],
  r: ['#b5b5a1', '#bac0a4'],
  c: ['#c2ac82', '#c7b18a'],
  b: ['#c4ad87', '#c2ae82'],
};

const crowns: Record<Season, readonly [string, string]> = {
  spring: ['#558358', '#789957'],
  golden: ['#92764e', '#b08b48'],
  mist: ['#4d7969', '#789684'],
};

const skies: Record<Season, readonly [string, string]> = {
  spring: ['#dfe9dc', '#f5e5b7'],
  golden: ['#ede8ce', '#f7d99a'],
  mist: ['#dce9e7', '#f3eed5'],
};

export function downloadPostcard(original: SVGSVGElement, title: string) {
  const postcard = original.cloneNode(true) as SVGSVGElement;
  postcard.removeAttribute('aria-hidden');
  postcard.setAttribute('role', 'img');
  const label = document.createElementNS('http://www.w3.org/2000/svg', 'title');
  label.textContent = `Pocket Planet — ${title}`;
  postcard.prepend(label);
  const file = new Blob([new XMLSerializer().serializeToString(postcard)], {
    type: 'image/svg+xml;charset=utf-8',
  });
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'pocket-planet-postcard.svg';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function hasTile(cells: string, x: number, z: number): boolean {
  return x < 5 && z < 5 && cells[z * 5 + x] !== '.';
}

function CoverTile({
  code,
  x,
  z,
  east,
  south,
  season,
}: {
  code: string;
  x: number;
  z: number;
  east: boolean;
  south: boolean;
  season: Season;
}) {
  const px = 152 + (x - z) * 24;
  const py = 57 + (x + z) * 11;
  const variant = (x + z * 3) % 2;
  const ink = crowns[season];
  return (
    <g transform={`translate(${px} ${py})`}>
      {!south && (
        <>
          <path d="M-24 11 0 22V42L-21 30Z" fill="#ab7557" />
          <path d="M-24 11 0 22v5l-23-11Z" fill="#839660" />
          <path d="M-22 24-11 30 0 35v4l-21-10Z" fill="#92664f" />
        </>
      )}
      {!east && (
        <>
          <path d="M0 22 24 11 22 30 0 42Z" fill="#98654f" />
          <path d="M0 22 24 11l-1 5L0 27Z" fill="#778b5b" />
          <path d="m0 34 9-6 14-4-1 5L0 39Z" fill="#7f5748" />
        </>
      )}
      <path
        d="M0 0 24 11 0 22-24 11Z"
        fill={ground[code]?.[variant] ?? ground.g[variant]}
      />
      {code === 'w' && (
        <path
          d="m-13 10 9-2m3 6 11-2m3-2 4-1"
          fill="none"
          stroke="#cfedf0"
          strokeLinecap="round"
          strokeWidth="1.4"
          opacity=".77"
        />
      )}
      {code === 'f' && (
        <>
          <ellipse cx="3" cy="14" rx="12" ry="4" fill="#475c44" opacity=".21" />
          <path d="M-6 14v-13m13 14v-10" stroke="#80684a" strokeWidth="2.5" />
          {variant ? (
            <>
              <path d="M-6-14 2 1h-4l7 8H-17l6-8h-3Z" fill={ink[0]} />
              <path d="M7-8 15 7H1Z" fill={ink[1]} />
            </>
          ) : (
            <>
              <path d="M-12 7-16 0l3-9 8-3 8 5L1 3l-6 6Z" fill={ink[0]} />
              <path d="M2 9-1 3l4-7 7-1 5 4-1 7-6 5Z" fill={ink[1]} />
            </>
          )}
        </>
      )}
      {code === 'r' && (
        <>
          <path d="M-13 12-8 5l9-2 9 8-4 6-10 1Z" fill="#87978d" />
          <path d="m-8 5 9-2 9 8-14 2Z" fill="#c5c7ad" />
        </>
      )}
      {(code === 'a' || code === 'm') && (
        <>
          <path
            d="m-9 12 1-5m7 9V8m7 4 2-6m5 8 2-4"
            fill="none"
            stroke="#6d8658"
            strokeWidth="1.1"
          />
          <path
            d="M-8 7h.1M-1 8h.1M8 6h.1m7 4h.1"
            strokeWidth={code === 'a' ? 3.8 : 2.3}
            stroke={code === 'a' ? '#fce0a0' : '#aa9359'}
            strokeLinecap="round"
          />
        </>
      )}
      {code === 'g' && (
        <path
          d="M-5 13-8 9m3 4 1-7m9 7 3-4"
          fill="none"
          stroke="#7e9a62"
          strokeLinecap="round"
          opacity=".8"
        />
      )}
      {(code === 'd' || code === 'c') && (
        <path
          d={
            code === 'c'
              ? 'M-17 10-6 13 4 8 16 12'
              : 'M-11 10-3 13 4 9l8 2m-15 2-2 3'
          }
          fill="none"
          stroke="#a28969"
          strokeWidth={code === 'c' ? 2.6 : 1.1}
        />
      )}
      {code === 'b' && (
        <ellipse cx="0" cy="11" rx="13" ry="5" fill="#9d855f" opacity=".58" />
      )}
    </g>
  );
}

export function Postcard({
  cells,
  season = 'spring',
  className = '',
}: {
  cells: string;
  season?: Season;
  className?: string;
}) {
  const tiles = [...cells]
    .map((code, i) => ({ code, x: i % 5, z: Math.floor(i / 5) }))
    .filter(({ code }) => code !== '.')
    .sort((a, b) => a.x + a.z - b.x - b.z);
  return (
    <svg
      className={`island-postcard ${className}`}
      data-season={season}
      viewBox="0 0 304 205"
      aria-hidden="true"
    >
      <rect width="304" height="205" rx="10" fill={skies[season][0]} />
      <rect
        x="7"
        y="7"
        width="290"
        height="191"
        rx="6"
        fill="none"
        stroke="#fffbeb"
        opacity=".7"
      />
      <circle fill={skies[season][1]} cx="235" cy="48" r="27" />
      <path
        d="M12 146c54-17 95-15 150-4s104 10 130-3M12 152c43-9 72-10 112-5m116 3c20 0 39-4 52-8"
        fill="none"
        stroke="#8fada2"
        strokeWidth="1.1"
        opacity=".45"
      />
      <path
        d="M33 53c1-5 6-6 10-4 3-7 14-9 20-2 6-1 13 2 13 6H33Z"
        fill="#f8f8e8"
        opacity=".83"
      />
      <path
        d="M238 86c3-3 8-4 12-2 5-6 16-6 20 2 6-2 11 0 14 3l-46 2Z"
        fill="#faf5e2"
        opacity=".68"
      />
      <ellipse cx="155" cy="164" rx="93" ry="20" fill="#536956" opacity=".14" />
      {tiles.map(({ code, x, z }) => (
        <CoverTile
          key={`${x},${z}`}
          code={code}
          x={x}
          z={z}
          east={hasTile(cells, x + 1, z)}
          south={hasTile(cells, x, z + 1)}
          season={season}
        />
      ))}
    </svg>
  );
}
