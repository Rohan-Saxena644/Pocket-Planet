import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { memo, useEffect, useMemo, useRef } from 'react';
import type { ReactNode } from 'react';
import {
  BoxGeometry,
  CircleGeometry,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  IcosahedronGeometry,
  MeshLambertMaterial,
  MeshBasicMaterial,
  Shape,
  ShapeGeometry,
  BufferGeometry,
  Float32BufferAttribute,
  DoubleSide,
} from 'three';
import type { Group, Mesh, Object3D } from 'three';
import { adjacent, MEADOW_MOISTURE } from '../../shared/engine/rules.ts';
import type { Tile } from '../../shared/engine/rules.ts';
import type { IslandProps } from './types.ts';

const canopy = new IcosahedronGeometry(1, 1);
const stone = new DodecahedronGeometry(1, 0);
const trunk = new CylinderGeometry(0.04, 0.065, 1, 7);
const cone = new ConeGeometry(1, 1, 7);
const square = new BoxGeometry(1, 1, 1);
const disc = new CircleGeometry(1, 24);
const color = (value: string) => new MeshLambertMaterial({ color: value });
const paint = {
  bark: color('#80664a'),
  pine: color('#35644a'),
  pineLight: color('#608653'),
  leaf: color('#739b4b'),
  lime: color('#a5b462'),
  stone: color('#a5a799'),
  darkStone: color('#838d83'),
  straw: color('#a68f59'),
  reed: color('#708751'),
  blossom: color('#ffd776'),
  paleBlossom: color('#fff2c1'),
  channel: color('#a98355'),
  shallow: color('#5aaab0'),
  bankMark: color('#f3d797'),
  wings: color('#eab468'),
  hare: color('#c48e63'),
  cream: color('#f3dfb2'),
  eye: color('#3a372c'),
  waterLine: new MeshBasicMaterial({
    color: '#bde1cd',
    transparent: true,
    opacity: 0.68,
  }),
  shadow: new MeshBasicMaterial({
    color: '#5f6950',
    transparent: true,
    opacity: 0.17,
    depthWrite: false,
  }),
  baseShadow: new MeshBasicMaterial({
    color: '#314a45',
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
  }),
};

const palette = {
  grass: ['#adc277', '#b7c782', '#a7bc70'],
  dry: ['#d8ae7c', '#d2a277', '#d7b47f'],
  damp: ['#b99b69', '#c0a16d', '#b6aa70'],
  forest: ['#8da961', '#9cb26b', '#91aa60'],
  meadow: ['#b9b780', '#beba7b', '#c4bb83'],
  bloom: ['#b8c971', '#b9cb77', '#b3c56d'],
  water: ['#70babb', '#79c2bd', '#69b4b6'],
  rock: ['#aab09b', '#b6b9a2', '#a6ad96'],
  bed: ['#bdad7c', '#c8b080', '#c4ae84'],
  river: ['#bcaa7e', '#bdab86', '#c4ac80'],
  basin: ['#bbad88', '#c4af8a', '#c0ae80'],
};

type Point = [number, number, number];

function corner(x: number, z: number): Point {
  return [
    x - 2.5 + Math.sin(x * 13 + z * 7) * 0.105,
    Math.cos(x * 1.8 + z * 0.8) * 0.035,
    z - 2.5 + Math.cos(x * 5 + z * 14) * 0.09,
  ];
}

function surface(vertices: Point[], indices: number[]): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    'position',
    new Float32BufferAttribute(vertices.flat(), 3),
  );
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function buildLand(tiles: readonly Tile[]) {
  const colors = new Map<string, MeshLambertMaterial>();
  const materialFor = (shade: string) => {
    const existing = colors.get(shade);
    if (existing) return existing;
    const material = new MeshLambertMaterial({
      color: shade,
      side: DoubleSide,
      flatShading: true,
    });
    colors.set(shade, material);
    return material;
  };
  const occupied = new Set(tiles.map((tile) => tile.id));
  const banks = [
    { depth: 0.13, scale: 1.014, shades: ['#97a168', '#a7ad72'] },
    { depth: 0.42, scale: 0.982, shades: ['#b7805c', '#c38e69'] },
    { depth: 0.88, scale: 0.913, shades: ['#986a53', '#a47559'] },
    { depth: 1.18, scale: 0.8, shades: ['#78594b', '#8b6352'] },
  ];
  const land = tiles.map(({ x, z, id }) => {
    const top = [
      corner(x, z),
      corner(x + 1, z),
      corner(x + 1, z + 1),
      corner(x, z + 1),
    ];
    const neighbors = [
      `${x},${z - 1}`,
      `${x + 1},${z}`,
      `${x},${z + 1}`,
      `${x - 1},${z}`,
    ];
    const edges = neighbors.flatMap((neighbor, edge) => {
      if (occupied.has(neighbor)) return [];
      let [from, to] = [top[edge], top[(edge + 1) % 4]];
      return banks.map(({ depth, scale, shades }, layer) => {
        const lower = (point: Point): Point => [
          point[0] * scale,
          -depth + Math.sin(point[0] * 4 + point[2] * 5) * 0.035,
          point[2] * scale,
        ];
        const bottomFrom = lower(top[edge]);
        const bottomTo = lower(top[(edge + 1) % 4]);
        const geometry = surface(
          [from, to, bottomTo, bottomFrom],
          [0, 1, 2, 0, 2, 3],
        );
        from = bottomFrom;
        to = bottomTo;
        return {
          geometry,
          material: materialFor(shades[(x + edge + z + layer) % 2]),
        };
      });
    });
    return {
      id,
      top: surface(top, [0, 2, 1, 0, 3, 2]),
      edges,
      materials: Object.fromEntries(
        Object.entries(palette).map(([ground, variants]) => [
          ground,
          materialFor(variants[(x * 2 + z) % variants.length]),
        ]),
      ),
    };
  });
  return { land, colors };
}

const markerShape = new Shape();
markerShape.moveTo(-0.35, -0.47);
markerShape.quadraticCurveTo(-0.47, -0.47, -0.47, -0.35);
markerShape.lineTo(-0.47, 0.35);
markerShape.quadraticCurveTo(-0.47, 0.47, -0.35, 0.47);
markerShape.lineTo(0.35, 0.47);
markerShape.quadraticCurveTo(0.47, 0.47, 0.47, 0.35);
markerShape.lineTo(0.47, -0.35);
markerShape.quadraticCurveTo(0.47, -0.47, 0.35, -0.47);
markerShape.closePath();
const marker = new ShapeGeometry(markerShape);
const markerPaint = {
  selected: new MeshBasicMaterial({
    color: '#fff2a4',
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  }),
  preview: new MeshBasicMaterial({
    color: '#d9fabb',
    transparent: true,
    opacity: 0.43,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  }),
  hover: new MeshBasicMaterial({
    color: '#fff6d3',
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  }),
};

function Shadow({ width, depth }: { width: number; depth: number }) {
  return (
    <mesh
      geometry={disc}
      material={paint.shadow}
      position={[0.07, 0.042, 0.08]}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={[width, depth, 1]}
    />
  );
}

function Tree({
  position,
  pine = false,
  size = 1,
}: {
  position: Point;
  pine?: boolean;
  size?: number;
}) {
  return (
    <group position={position} scale={size}>
      <Shadow width={0.26} depth={0.17} />
      <mesh
        geometry={trunk}
        material={paint.bark}
        position={[0, 0.2, 0]}
        scale={[1, 0.38, 1]}
      />
      {pine ? (
        <>
          <mesh
            geometry={cone}
            material={paint.pine}
            position={[0, 0.43, 0]}
            scale={[0.26, 0.5, 0.26]}
          />
          <mesh
            geometry={cone}
            material={paint.pineLight}
            position={[0, 0.63, 0]}
            scale={[0.2, 0.46, 0.2]}
          />
        </>
      ) : (
        <>
          <mesh
            geometry={canopy}
            material={paint.leaf}
            position={[0, 0.51, 0]}
            scale={[0.25, 0.31, 0.23]}
          />
          <mesh
            geometry={canopy}
            material={paint.lime}
            position={[-0.14, 0.42, -0.05]}
            scale={[0.16, 0.19, 0.15]}
          />
        </>
      )}
    </group>
  );
}

const Meadow = memo(function Meadow({ blooming }: { blooming: boolean }) {
  const tufts: Point[] = [
    [-0.25, 0.15, -0.2],
    [0.25, 0.13, -0.13],
    [0.04, 0.22, 0.11],
    [-0.2, 0.16, 0.28],
    [0.32, 0.12, 0.26],
  ];
  return tufts.map(([x, height, z], i) => (
    <group
      key={i}
      position={[x, 0.02, z]}
      rotation={[0.12 * (i - 1), i, 0.1 * (i - 2)]}
    >
      <mesh
        geometry={trunk}
        material={blooming ? paint.reed : paint.straw}
        position={[0, height / 2, 0]}
        scale={[0.24, height, 0.24]}
      />
      <mesh
        geometry={canopy}
        material={
          blooming ? (i % 2 ? paint.blossom : paint.paleBlossom) : paint.straw
        }
        position={[0, height, 0]}
        scale={blooming ? [0.072, 0.045, 0.067] : [0.025, 0.034, 0.025]}
      />
    </group>
  ));
});

const Details = memo(function Details({
  tile,
  original,
}: {
  tile: Tile;
  original: boolean;
}) {
  if (tile.terrain === 'forest') {
    return (
      <>
        <Tree
          position={[-0.15, 0, -0.09]}
          pine={tile.x % 2 === 0}
          size={original ? 1 : 0.86}
        />
        <Tree
          position={[0.26, 0, 0.17]}
          pine={tile.x % 2 !== 0}
          size={original ? 0.72 : 0.58}
        />
      </>
    );
  }
  if (tile.terrain === 'meadow')
    return <Meadow blooming={tile.moisture >= MEADOW_MOISTURE} />;
  if (tile.terrain === 'rock') {
    return (
      <>
        <Shadow width={0.35} depth={0.3} />
        <mesh
          geometry={stone}
          material={paint.stone}
          position={[-0.11, 0.25, 0]}
          rotation={[0.1, tile.z, 0.2]}
          scale={[0.34, 0.35, 0.31]}
        />
        <mesh
          geometry={stone}
          material={paint.darkStone}
          position={[0.23, 0.12, -0.13]}
          rotation={[0.2, tile.x, 0.1]}
          scale={[0.21, 0.21, 0.18]}
        />
      </>
    );
  }
  if (tile.terrain === 'water') {
    return (
      <group rotation={[0, 0.29, 0]}>
        <mesh
          geometry={square}
          material={paint.waterLine}
          position={[-0.16, 0.052, -0.16]}
          scale={[0.26, 0.005, 0.016]}
        />
        <mesh
          geometry={square}
          material={paint.waterLine}
          position={[0.19, 0.052, 0.13]}
          scale={[0.16, 0.005, 0.013]}
        />
        {tile.z === 1 && (
          <mesh
            geometry={stone}
            material={paint.stone}
            position={[-0.32, 0.05, -0.33]}
            scale={[0.13, 0.11, 0.14]}
          />
        )}
      </group>
    );
  }
  if (
    tile.terrain === 'bed' ||
    tile.terrain === 'river' ||
    tile.terrain === 'basin'
  )
    return null;
  if (tile.terrain === 'dry') {
    return (
      <group rotation={[0, tile.x + tile.z, 0]}>
        <mesh
          geometry={square}
          material={paint.straw}
          position={[-0.14, 0.039, 0.12]}
          scale={[0.26, 0.012, 0.018]}
        />
        <mesh
          geometry={square}
          material={paint.straw}
          position={[-0.07, 0.039, 0.05]}
          rotation={[0, -0.7, 0]}
          scale={[0.17, 0.012, 0.015]}
        />
        <mesh
          geometry={stone}
          material={paint.stone}
          position={[0.29, 0.043, -0.25]}
          scale={[0.075, 0.066, 0.08]}
        />
      </group>
    );
  }
  return (
    <mesh
      geometry={cone}
      material={paint.reed}
      position={[0.25, 0.079, -0.19]}
      rotation={[0.17, 0, 0.15]}
      scale={[0.05, 0.16, 0.065]}
    />
  );
});

function Rabbit() {
  return (
    <group position={[0.2, 0, 0.38]} rotation={[0, 0.75, 0]}>
      <Shadow width={0.14} depth={0.11} />
      <mesh
        geometry={canopy}
        material={paint.hare}
        position={[0, 0.12, 0]}
        scale={[0.102, 0.108, 0.15]}
      />
      <mesh
        geometry={canopy}
        material={paint.hare}
        position={[0, 0.199, 0.095]}
        scale={[0.083, 0.084, 0.078]}
      />
      <mesh
        geometry={canopy}
        material={paint.cream}
        position={[0, 0.095, -0.135]}
        scale={0.047}
      />
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            geometry={canopy}
            material={paint.cream}
            position={[0.035 * side, 0.305, 0.064]}
            rotation={[-0.2, 0, -0.16 * side]}
            scale={[0.029, 0.092, 0.028]}
          />
          <mesh
            geometry={canopy}
            material={paint.eye}
            position={[0.057 * side, 0.218, 0.147]}
            scale={0.013}
          />
        </group>
      ))}
    </group>
  );
}

function Growth({
  animate,
  children,
}: {
  animate: boolean;
  children: ReactNode;
}) {
  const ref = useRef<Group>(null);
  const elapsed = useRef(0);
  useFrame((state, delta) => {
    if (!animate || !ref.current || elapsed.current >= 0.52) return;
    elapsed.current = Math.min(0.52, elapsed.current + Math.min(delta, 0.05));
    const progress = 1 - (1 - elapsed.current / 0.52) ** 3;
    ref.current.scale.setScalar(0.12 + 0.88 * progress);
    if (progress < 1) state.invalidate();
  });
  return (
    <group ref={ref} scale={animate ? 0.12 : 1}>
      {children}
    </group>
  );
}

function Rainfall({ position }: { position: Point }) {
  const ref = useRef<Group>(null);
  const elapsed = useRef(0);
  useFrame((state, delta) => {
    if (!ref.current || elapsed.current >= 0.72) return;
    elapsed.current += Math.min(delta, 0.05);
    ref.current.visible = elapsed.current < 0.72;
    ref.current.children.forEach((drop: Object3D, i) => {
      drop.position.y =
        0.12 + (1 - ((elapsed.current * 2.6 + i * 0.19) % 1)) * 1.1;
    });
    if (ref.current.visible) state.invalidate();
  });
  return (
    <group ref={ref} position={position}>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh
          key={i}
          geometry={square}
          material={paint.waterLine}
          position={[Math.sin(i * 6.2) * 0.52, 0.6, Math.cos(i * 2.4) * 0.54]}
          scale={[0.025, 0.17, 0.025]}
        />
      ))}
    </group>
  );
}

function CameraAndContext({ onFailure }: { onFailure: () => void }) {
  const { camera, gl, size, invalidate } = useThree();
  useEffect(() => {
    camera.position.set(6.2, 7.1, 8.1);
    camera.lookAt(0, -0.3, 0);
    camera.zoom = Math.min(size.width / 7.6, size.height / 6.25);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, invalidate, size.height, size.width]);

  useEffect(() => {
    const handleLoss = (event: Event) => {
      event.preventDefault();
      onFailure();
    };
    gl.domElement.addEventListener('webglcontextlost', handleLoss);
    return () =>
      gl.domElement.removeEventListener('webglcontextlost', handleLoss);
  }, [gl, onFailure]);
  return null;
}

function channelTile(tile: Tile) {
  return (
    tile.terrain === 'bed' ||
    tile.terrain === 'river' ||
    tile.terrain === 'basin' ||
    tile.terrain === 'water'
  );
}

function Channel({
  tile,
  wet,
  links,
}: {
  tile: Tile;
  wet: boolean;
  links: readonly { tile: Tile; wet: boolean }[];
}) {
  if (!channelTile(tile)) return null;
  const riverWidth = tile.terrain === 'bed' ? 0.16 : 0.28;
  const center = tile.terrain === 'basin' ? 0.4 : riverWidth / 2;
  return (
    <group>
      {tile.terrain !== 'water' && (
        <mesh
          geometry={disc}
          material={wet ? paint.shallow : paint.channel}
          position-y={0.044}
          rotation-x={-Math.PI / 2}
          scale={[center, center * 0.83, 1]}
        />
      )}
      {links.map(({ tile: neighbor, wet: neighborWet }) => {
        if (tile.terrain === 'water' && !neighborWet) return null;
        const x = neighbor.x - tile.x;
        const z = neighbor.z - tile.z;
        const flowing = wet && neighborWet;
        const length = flowing ? 0.59 : 0.43;
        return (
          <mesh
            key={neighbor.id}
            geometry={square}
            material={flowing ? paint.shallow : paint.channel}
            position={[(x * length) / 2, 0.047, (z * length) / 2]}
            scale={[x ? length : riverWidth, 0.009, z ? length : riverWidth]}
          />
        );
      })}
      {wet && tile.terrain !== 'water' && (
        <mesh
          geometry={square}
          material={paint.waterLine}
          position={[0.022, 0.059, 0.01]}
          scale={[0.12, 0.005, 0.018]}
        />
      )}
    </group>
  );
}

function Butterfly() {
  return (
    <group position={[-0.1, 0.42, 0.1]} rotation={[0, 0.42, 0]}>
      <mesh
        geometry={canopy}
        material={paint.eye}
        scale={[0.026, 0.028, 0.075]}
      />
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          geometry={canopy}
          material={paint.wings}
          position={[side * 0.06, 0.025, 0]}
          rotation={[0, side * 0.34, side * 0.5]}
          scale={[0.086, 0.025, 0.072]}
        />
      ))}
    </group>
  );
}

function Ground({
  island,
  tile,
  original,
  selected,
  highlighted,
  marked,
  wet,
  links,
  growing,
  onSelect,
}: {
  island: ReturnType<typeof buildLand>['land'][number];
  tile: Tile;
  original: boolean;
  selected: boolean;
  highlighted: boolean;
  marked: boolean;
  wet: boolean;
  links: readonly { tile: Tile; wet: boolean }[];
  growing: boolean;
  onSelect: IslandProps['onSelect'];
}) {
  const hover = useRef<Mesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const ground =
    tile.terrain === 'dry' && tile.moisture >= 2
      ? 'damp'
      : tile.terrain === 'meadow' && tile.moisture >= MEADOW_MOISTURE
        ? 'bloom'
        : tile.terrain;
  return (
    <>
      <mesh
        geometry={island.top}
        material={island.materials[ground]}
        onPointerOver={() => {
          if (onSelect && hover.current) hover.current.visible = true;
          invalidate();
        }}
        onPointerOut={() => {
          if (hover.current) hover.current.visible = false;
          invalidate();
        }}
        onClick={(event) => {
          event.stopPropagation();
          onSelect?.(tile.id);
        }}
      />
      {island.edges.map(({ geometry, material }) => (
        <mesh key={geometry.id} geometry={geometry} material={material} />
      ))}
      <group position={[tile.x - 2, 0, tile.z - 2]}>
        <mesh
          ref={hover}
          visible={false}
          geometry={marker}
          material={markerPaint.hover}
          position-y={0.048}
          rotation-x={-Math.PI / 2}
        />
        {(selected || highlighted) && (
          <mesh
            geometry={marker}
            material={selected ? markerPaint.selected : markerPaint.preview}
            position-y={0.051}
            rotation-x={-Math.PI / 2}
          />
        )}
        <Channel tile={tile} wet={wet} links={links} />
        {marked && (
          <mesh
            geometry={square}
            material={paint.bankMark}
            position={[0.31, 0.09, 0.32]}
            rotation-y={Math.PI / 4}
            scale={[0.14, 0.105, 0.14]}
          />
        )}
        <Growth key={tile.terrain} animate={growing}>
          <Details tile={tile} original={original} />
        </Growth>
      </group>
    </>
  );
}

export default function IslandScene({
  game,
  selected,
  suggested,
  marked,
  preview,
  effect,
  reducedMotion,
  onSelect,
  onFailure,
}: IslandProps & { onFailure: () => void }) {
  // The board footprint stays constant for the entire run, including undo and restart.
  const { land, colors } = useMemo(
    () => buildLand(game.puzzle.tiles),
    [game.puzzle.tiles],
  );
  useEffect(
    () => () => {
      for (const tile of land) {
        tile.top.dispose();
        for (const edge of tile.edges) edge.geometry.dispose();
      }
      for (const material of colors.values()) material.dispose();
    },
    [land, colors],
  );
  const eventTile = game.tiles.find((tile) => tile.id === effect?.tileId);
  const rabbitTile = game.tiles.find((tile) => tile.id === game.rabbit);
  const growing =
    (effect?.tool === 'plant' || effect?.tool === 'meadow') && !reducedMotion;
  const butterflyTiles = game.pollinators.slice(0, 3);
  const neighbors = useMemo(
    () =>
      game.puzzle.tiles.map((tile) =>
        game.puzzle.tiles.filter(
          (neighbor) => channelTile(neighbor) && adjacent(tile, neighbor),
        ),
      ),
    [game.puzzle.tiles],
  );
  return (
    <Canvas
      className="world-canvas"
      orthographic
      frameloop="demand"
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
      camera={{ near: 0.1, far: 60 }}
    >
      <CameraAndContext onFailure={onFailure} />
      <hemisphereLight args={['#fff2cf', '#b0b6a4', 2.1]} />
      <directionalLight
        position={[-4, 8, 4]}
        intensity={2.15}
        color="#fff1d5"
      />
      <group dispose={null}>
        <mesh
          geometry={disc}
          material={paint.baseShadow}
          position={[0.3, -1.31, 0.31]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[2.36, 2.08, 1]}
        />
        {game.tiles.map((tile, i) => (
          <Ground
            key={tile.id}
            island={land[i]}
            tile={tile}
            original={game.puzzle.tiles[i].terrain === 'forest'}
            selected={tile.id === selected}
            highlighted={tile.id === suggested || preview.includes(tile.id)}
            marked={marked.includes(tile.id)}
            wet={game.connectedWater.includes(tile.id)}
            links={neighbors[i].map((neighbor) => ({
              tile: neighbor,
              wet: game.connectedWater.includes(neighbor.id),
            }))}
            growing={growing && tile.id === eventTile?.id}
            onSelect={onSelect}
          />
        ))}
        {game.tiles
          .filter(({ id }) => butterflyTiles.includes(id))
          .map((tile) => (
            <group key={tile.id} position={[tile.x - 2, 0, tile.z - 2]}>
              <Growth animate={!reducedMotion}>
                <Butterfly />
              </Growth>
            </group>
          ))}
        {rabbitTile && (
          <group position={[rabbitTile.x - 2, 0.02, rabbitTile.z - 2]}>
            <Growth animate={!reducedMotion}>
              <Rabbit />
            </Growth>
          </group>
        )}
        {!reducedMotion && effect?.tool === 'rain' && eventTile && (
          <Rainfall
            key={effect.id}
            position={[eventTile.x - 2, 0, eventTile.z - 2]}
          />
        )}
      </group>
    </Canvas>
  );
}
