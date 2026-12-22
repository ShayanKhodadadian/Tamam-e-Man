import { useMemo, useRef } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Float, Html } from '@react-three/drei';
import * as THREE from 'three';
import type { Act2Phase, ChapterId, InteractableTarget, MusicChoiceId, ShopId, Vec3Tuple } from '@/types/game';

interface SpringParkWorldProps {
  chapter: ChapterId;
  act2Phase: Act2Phase;
  selectedMusic: MusicChoiceId | null;
  visitedShops: ShopId[];
  interactables: InteractableTarget[];
  clickMarker: Vec3Tuple | null;
  onGroundClick: (point: Vec3Tuple) => void;
  onSelectInteractable: (target: InteractableTarget) => void;
  reducedMotion: boolean;
}

/** Handcrafted stylized low-poly 3D Spring Cherry Blossom Tree */
function BlossomTree({
  position,
  scale = 1,
  rotationY = 0,
  canopyTint = '#f5a9c0',
  isRainy = false,
  castShadows = true,
}: {
  position: [number, number, number];
  scale?: number;
  rotationY?: number;
  canopyTint?: string;
  isRainy?: boolean;
  castShadows?: boolean;
}) {
  const crownRef = useRef<THREE.Group>(null);
  const seed = position[0] * 0.7 + position[2] * 0.3;

  useFrame((state) => {
    if (!crownRef.current) return;
    const t = state.clock.elapsedTime;
    crownRef.current.rotation.z = Math.sin(t * 0.9 + seed) * 0.028;
    crownRef.current.rotation.x = Math.cos(t * 0.7 + seed) * 0.02;
  });

  const foliageColor = isRainy ? '#6f5c78' : canopyTint;
  const accentFoliage = isRainy ? '#554763' : '#ffd5e4';

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh position={[0, 1.5, 0]} castShadow={castShadows} receiveShadow>
        <cylinderGeometry args={[0.16, 0.3, 3.0, 7]} />
        <meshStandardMaterial color="#4f372d" roughness={0.92} />
      </mesh>
      <mesh position={[-0.45, 2.9, 0.12]} rotation={[0.12, 0, 0.55]} castShadow={castShadows}>
        <cylinderGeometry args={[0.08, 0.14, 1.4, 6]} />
        <meshStandardMaterial color="#573d32" roughness={0.92} />
      </mesh>
      <mesh position={[0.48, 2.85, -0.1]} rotation={[-0.1, 0, -0.52]} castShadow={castShadows}>
        <cylinderGeometry args={[0.08, 0.14, 1.35, 6]} />
        <meshStandardMaterial color="#573d32" roughness={0.92} />
      </mesh>

      <group ref={crownRef} position={[0, 3.65, 0]}>
        <mesh position={[0, 0.35, 0]} castShadow={castShadows}>
          <dodecahedronGeometry args={[1.45, 0]} />
          <meshStandardMaterial color={foliageColor} roughness={0.78} flatShading />
        </mesh>
        <mesh position={[-1.05, -0.1, 0.45]} castShadow={castShadows}>
          <dodecahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial color={accentFoliage} roughness={0.76} flatShading />
        </mesh>
        <mesh position={[1.1, 0.0, -0.35]} castShadow={castShadows}>
          <dodecahedronGeometry args={[1.1, 0]} />
          <meshStandardMaterial color={foliageColor} roughness={0.78} flatShading />
        </mesh>
        <mesh position={[0.15, 0.95, 0.35]}>
          <dodecahedronGeometry args={[0.92, 0]} />
          <meshStandardMaterial color={accentFoliage} roughness={0.74} flatShading />
        </mesh>
        <mesh position={[-0.35, -0.15, -0.95]}>
          <dodecahedronGeometry args={[0.95, 0]} />
          <meshStandardMaterial color={foliageColor} roughness={0.78} flatShading />
        </mesh>
      </group>
    </group>
  );
}

/** Vintage Wrought-Iron Park Lamp with Warm Amber Lantern */
function ParkLamp({
  position,
  litIntensity = 1.6,
  flicker = false,
}: {
  position: [number, number, number];
  litIntensity?: number;
  flicker?: boolean;
}) {
  const glowRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame((state) => {
    if (!glowRef.current) return;
    const t = state.clock.elapsedTime;
    const fl = flicker ? 0.65 + 0.35 * Math.sin(t * 14 + position[2]) * Math.cos(t * 7.3) : 1;
    glowRef.current.opacity = Math.min(0.45, 0.18 * litIntensity * fl);
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.11, 0.2, 0.5, 8]} />
        <meshStandardMaterial color="#1f232c" metalness={0.5} roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.0, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.085, 3.2, 8]} />
        <meshStandardMaterial color="#232833" metalness={0.55} roughness={0.5} />
      </mesh>
      <mesh position={[0, 3.72, 0]}>
        <cylinderGeometry args={[0.19, 0.13, 0.38, 6]} />
        <meshStandardMaterial
          color="#fff1d0"
          emissive="#ffbd6b"
          emissiveIntensity={litIntensity * 1.4}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 4.02, 0]}>
        <coneGeometry args={[0.25, 0.24, 6]} />
        <meshStandardMaterial color="#1d212b" metalness={0.6} roughness={0.4} />
      </mesh>
      {litIntensity > 0.3 && (
        <mesh position={[0, 3.72, 0]}>
          <sphereGeometry args={[0.72, 12, 12]} />
          <meshBasicMaterial
            ref={glowRef}
            color="#ffcb80"
            transparent
            opacity={0.22}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
}

/** Wooden & Cast-Iron Park Bench */
function ParkBench({
  position,
  rotationY = 0,
  highlighted = false,
}: {
  position: [number, number, number];
  rotationY?: number;
  highlighted?: boolean;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.48, 0.12]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.08, 0.22]} />
        <meshStandardMaterial color="#7a4c36" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.48, -0.14]} castShadow receiveShadow>
        <boxGeometry args={[1.9, 0.08, 0.22]} />
        <meshStandardMaterial color="#6e432e" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.85, -0.28]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[1.9, 0.16, 0.07]} />
        <meshStandardMaterial color="#7a4c36" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.07, -0.32]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[1.9, 0.16, 0.07]} />
        <meshStandardMaterial color="#6e432e" roughness={0.82} />
      </mesh>
      {[-0.78, 0.78].map((lx) => (
        <group key={lx} position={[lx, 0, 0]}>
          <mesh position={[0, 0.25, 0.18]} castShadow>
            <boxGeometry args={[0.08, 0.5, 0.08]} />
            <meshStandardMaterial color="#1f242d" metalness={0.5} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.55, -0.24]} castShadow>
            <boxGeometry args={[0.08, 1.1, 0.08]} />
            <meshStandardMaterial color="#1f242d" metalness={0.5} roughness={0.5} />
          </mesh>
        </group>
      ))}
      {highlighted && (
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.15, 1.38, 32]} />
          <meshBasicMaterial color="#ffd58a" transparent opacity={0.65} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

/** Stylized Park Stone Fountain */
function ParkFountain({ position }: { position: [number, number, number] }) {
  const waterRef = useRef<THREE.Mesh>(null);
  const rippleRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (waterRef.current) {
      waterRef.current.position.y = 0.52 + Math.sin(t * 2.2) * 0.015;
    }
    if (rippleRef.current) {
      const s = 0.65 + ((t * 0.55) % 1) * 1.15;
      rippleRef.current.scale.set(s, s, 1);
      (rippleRef.current.material as THREE.MeshBasicMaterial).opacity = Math.max(
        0,
        0.45 - ((t * 0.55) % 1) * 0.45,
      );
    }
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.85, 1.95, 0.68, 24]} />
        <meshStandardMaterial color="#9e9996" roughness={0.86} />
      </mesh>
      <mesh ref={waterRef} position={[0, 0.52, 0]}>
        <cylinderGeometry args={[1.62, 1.62, 0.14, 24]} />
        <meshStandardMaterial color="#4e94b8" roughness={0.18} metalness={0.35} />
      </mesh>
      <mesh ref={rippleRef} position={[0, 0.61, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.38, 0.46, 28]} />
        <meshBasicMaterial color="#d8f2ff" transparent opacity={0.35} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow>
        <cylinderGeometry args={[0.28, 0.42, 1.1, 14]} />
        <meshStandardMaterial color="#a8a39f" roughness={0.84} />
      </mesh>
      <mesh position={[0, 1.55, 0]} castShadow>
        <cylinderGeometry args={[0.72, 0.32, 0.28, 16]} />
        <meshStandardMaterial color="#b3ada8" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.95, 0]}>
        <coneGeometry args={[0.26, 0.68, 12]} />
        <meshStandardMaterial color="#bfe8ff" transparent opacity={0.55} roughness={0.1} />
      </mesh>
    </group>
  );
}

/** Stylized 3D City Street Storefront */
function StreetStorefront({
  position,
  title,
  wallColor,
  awningColor,
  windowGlow,
  visited,
  active,
  onClick,
}: {
  position: [number, number, number];
  title: string;
  wallColor: string;
  awningColor: string;
  windowGlow: string;
  visited: boolean;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[6.2, 4.4, 3.8]} />
        <meshStandardMaterial color={wallColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, 4.5, 0]} castShadow>
        <boxGeometry args={[6.6, 0.3, 4.1]} />
        <meshStandardMaterial color="#2f2a36" roughness={0.78} />
      </mesh>
      <mesh position={[0, 2.95, -2.25]} rotation={[0.35, 0, 0]} castShadow>
        <boxGeometry args={[5.4, 0.14, 1.25]} />
        <meshStandardMaterial color={awningColor} roughness={0.7} />
      </mesh>
      <mesh position={[-1.1, 1.55, -1.92]}>
        <boxGeometry args={[2.5, 1.65, 0.08]} />
        <meshStandardMaterial
          color={visited ? '#3b3747' : windowGlow}
          emissive={visited ? '#2a2433' : windowGlow}
          emissiveIntensity={visited ? 0.2 : 0.75}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[1.45, 1.2, -1.92]}>
        <boxGeometry args={[1.2, 2.35, 0.08]} />
        <meshStandardMaterial color="#46332b" roughness={0.8} />
      </mesh>
      {[-2.3, 2.4].map((px) => (
        <mesh key={px} position={[px, 0.3, -2.3]} castShadow>
          <cylinderGeometry args={[0.28, 0.2, 0.6, 10]} />
          <meshStandardMaterial color="#a65a44" roughness={0.88} />
        </mesh>
      ))}
      {active && (
        <Html position={[0, 4.2, -2.0]} center distanceFactor={20}>
          <button
            type="button"
            onClick={onClick}
            className="whitespace-nowrap rounded-full border border-amber-200/40 bg-[#140d20]/88 px-2.5 py-1 text-[11px] font-medium text-amber-100 shadow-lg backdrop-blur-md transition hover:scale-105"
          >
            {visited ? `✓ ${title}` : `✦ ${title}`}
          </button>
        </Html>
      )}
    </group>
  );
}

/** Glowing Interactive World Beacon */
function ObjectiveBeacon({
  target,
  onSelect,
  reducedMotion,
}: {
  target: InteractableTarget;
  onSelect: () => void;
  reducedMotion: boolean;
}) {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ringRef.current) return;
    const t = state.clock.elapsedTime;
    const pulse = reducedMotion ? 1 : 1 + Math.sin(t * 3.2) * 0.14;
    ringRef.current.scale.set(pulse, pulse, 1);
  });

  if (!target.active) return null;

  const isMelissa = target.kind === 'melissa';
  const color = isMelissa ? '#ffbf80' : '#f7c873';

  return (
    <group
      position={target.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      <mesh ref={ringRef} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.68, 0.96, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.8} toneMapped={false} />
      </mesh>
      <mesh position={[0, isMelissa ? 2.6 : 1.5, 0]}>
        <cylinderGeometry args={[0.04, isMelissa ? 0.55 : 0.22, isMelissa ? 5.2 : 3.0, 12, 1, true]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={isMelissa ? 0.24 : 0.16}
          side={THREE.DoubleSide}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <Float speed={reducedMotion ? 0 : 2.6} floatIntensity={0.45} rotationIntensity={0.5}>
        <mesh position={[0, isMelissa ? 2.75 : 2.15, 0]}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      </Float>
      <Html position={[0, isMelissa ? 3.45 : 2.7, 0]} center distanceFactor={18}>
        <button
          type="button"
          onClick={onSelect}
          className="cursor-pointer whitespace-nowrap rounded-full border border-amber-200/50 bg-[#190e26]/88 px-3 py-1 text-[11px] font-semibold text-amber-100 shadow-[0_0_20px_rgba(247,200,115,0.35)] backdrop-blur-md transition hover:scale-105 hover:bg-amber-300/20 sm:text-xs"
        >
          {target.label}
        </button>
      </Html>
    </group>
  );
}

export function SpringParkWorld({
  chapter,
  act2Phase,
  selectedMusic,
  visitedShops,
  interactables,
  clickMarker,
  onGroundClick,
  onSelectInteractable,
  reducedMotion,
}: SpringParkWorldProps) {
  const isIndigoRain =
    (chapter === 'music_choice' || chapter === 'freeroam') && selectedMusic === 'indigo_night';
  const isRainy = chapter === 'act3' || isIndigoRain;
  const isNightLike =
    chapter === 'intro' ||
    chapter === 'act1' ||
    chapter === 'act3' ||
    chapter === 'act4' ||
    chapter === 'act5' ||
    isIndigoRain ||
    (chapter === 'music_choice' && selectedMusic === null) ||
    (chapter === 'act2' && act2Phase === 'park_together');

  const lampIntensity =
    chapter === 'act3'
      ? 1.75
      : chapter === 'act4'
        ? 2.2
        : isNightLike
          ? 1.9
          : chapter === 'act6' || chapter === 'freeroam'
            ? 1.1
            : 0.45;

  const corridorZPositions = useMemo(() => [14, 7.5, 1, -5.5, -12, -18.5, -25, -31.5], []);
  const lampZPositions = useMemo(() => [15, 7, -1, -9, -17, -25], []);

  const backgroundTrees = useMemo(
    () => [
      [-13, 0, 12, 1.15, '#f29eb9'],
      [-15, 0, 2, 1.25, '#f7c1d4'],
      [-14, 0, -9, 1.1, '#ebb0c8'],
      [-13, 0, -21, 1.3, '#f7b6cc'],
      [-15, 0, -32, 1.2, '#f9cadb'],
      [13, 0, 11, 1.2, '#f6b3c8'],
      [15, 0, 0, 1.1, '#f29eb9'],
      [14, 0, -11, 1.28, '#fad0de'],
      [13, 0, -23, 1.15, '#f5a9c0'],
      [15, 0, -33, 1.22, '#ebb0c8'],
      [-9, 0, -37, 1.35, '#f8bed1'],
      [9, 0, -37, 1.3, '#f8bed1'],
    ] as [number, number, number, number, string][],
    [],
  );

  // Track pointer start so dragging the camera does not trigger walk-to-point
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  const handleGroundPointerDown = (e: ThreeEvent<PointerEvent>) => {
    pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleGroundPointerUp = (e: ThreeEvent<PointerEvent>) => {
    if (chapter !== 'act2' && chapter !== 'freeroam') return;
    if (
      chapter === 'act2' &&
      (act2Phase === 'phone_call' ||
        act2Phase === 'embrace_cutscene' ||
        act2Phase === 'park_together')
    ) {
      return;
    }
    if (pointerDownPosRef.current) {
      const moved = Math.hypot(
        e.clientX - pointerDownPosRef.current.x,
        e.clientY - pointerDownPosRef.current.y,
      );
      pointerDownPosRef.current = null;
      if (moved > 10) return; // Was a camera drag, not a walk tap
    }
    e.stopPropagation();
    onGroundClick({ x: e.point.x, y: 0, z: e.point.z });
  };

  const grassColor = isRainy
    ? '#18242e'
    : chapter === 'intro' || chapter === 'act1' || chapter === 'act4' || chapter === 'act5'
      ? '#1d312c'
      : chapter === 'act6' || chapter === 'freeroam'
        ? '#395744'
        : '#4c7b53';

  const stoneColor = isRainy ? '#31394a' : isNightLike ? '#544c5c' : '#b7a99b';
  const showGatePathGlow =
    chapter === 'act2' && (act2Phase === 'search_shops' || act2Phase === 'return_and_pray');

  const shopTarget = (id: ShopId) => interactables.find((item) => item.id === id);

  return (
    <group>
      {/* Main Park Grass Lawn */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -8]}
        receiveShadow
        onPointerDown={handleGroundPointerDown}
        onPointerUp={handleGroundPointerUp}
      >
        <planeGeometry args={[120, 100]} />
        <meshStandardMaterial
          color={grassColor}
          roughness={isRainy ? 0.32 : 0.92}
          metalness={isRainy ? 0.25 : 0.02}
        />
      </mesh>

      {/* Main Cobblestone Blossom Corridor extending cleanly through southern gate onto street */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.02, -6.5]}
        receiveShadow
        onPointerDown={handleGroundPointerDown}
        onPointerUp={handleGroundPointerUp}
      >
        <planeGeometry args={[5.2, 57]} />
        <meshStandardMaterial
          color={stoneColor}
          roughness={isRainy ? 0.22 : 0.85}
          metalness={isRainy ? 0.35 : 0.04}
        />
      </mesh>

      {/* Raised Corridor Curbs */}
      {[-2.68, 2.68].map((cx) => (
        <mesh key={cx} position={[cx, 0.07, -8.5]} receiveShadow>
          <boxGeometry args={[0.2, 0.14, 52]} />
          <meshStandardMaterial color={isRainy ? '#3b4252' : '#96897f'} roughness={0.88} />
        </mesh>
      ))}

      {/* Central Circular Park Plaza around Z = 2 */}
      <mesh
        position={[0, 0.025, 2]}
        receiveShadow
        onPointerDown={handleGroundPointerDown}
        onPointerUp={handleGroundPointerUp}
      >
        <cylinderGeometry args={[6.6, 6.8, 0.05, 36]} />
        <meshStandardMaterial
          color={isRainy ? '#363f52' : isNightLike ? '#5e5566' : '#c7b8a8'}
          roughness={isRainy ? 0.2 : 0.84}
          metalness={isRainy ? 0.35 : 0.05}
        />
      </mesh>

      {/* Stepping Stones Pattern along Corridor */}
      {Array.from({ length: 18 }, (_, i) => {
        const z = 16 - i * 2.8;
        return (
          <mesh key={z} position={[i % 2 === 0 ? -0.7 : 0.7, 0.032, z]} receiveShadow>
            <boxGeometry args={[1.35, 0.02, 1.05]} />
            <meshStandardMaterial color={isRainy ? '#414c61' : '#cfc2b4'} roughness={0.82} />
          </mesh>
        );
      })}

      {/* Glowing golden floor guide markers through the open gate during street/return quests */}
      {showGatePathGlow &&
        [15.2, 17.0, 18.6, 20.2].map((gz) => (
          <mesh key={gz} position={[0, 0.055, gz]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.35, 0.55, 24]} />
            <meshBasicMaterial color="#ffd58a" transparent opacity={0.65} toneMapped={false} />
          </mesh>
        ))}

      {/* Central Fountain */}
      <ParkFountain position={[-4.8, 0, 2]} />

      {/* Iconic Waiting Bench */}
      <ParkBench
        position={[3.9, 0, 3.1]}
        rotationY={-Math.PI / 2}
        highlighted={chapter === 'act2' && act2Phase === 'arrive_park'}
      />
      <ParkBench position={[-3.9, 0, -10.5]} rotationY={Math.PI / 2} />
      <ParkBench position={[3.9, 0, -18.5]} rotationY={-Math.PI / 2} />

      {/* Blossom Trees lining both sides of the corridor */}
      {corridorZPositions.map((z, idx) => (
        <group key={z}>
          <BlossomTree
            position={[-5.6, 0, z]}
            scale={0.95 + (idx % 3) * 0.12}
            rotationY={idx * 1.1}
            canopyTint={idx % 2 === 0 ? '#f6adc5' : '#f9c2d4'}
            isRainy={isRainy}
          />
          <BlossomTree
            position={[5.6, 0, z]}
            scale={0.98 + ((idx + 1) % 3) * 0.11}
            rotationY={idx * 1.7 + 0.6}
            canopyTint={idx % 2 === 0 ? '#f9c2d4' : '#f4a3bd'}
            isRainy={isRainy}
          />
        </group>
      ))}

      {/* Outer Park Trees (no shadow casting for high mobile FPS) */}
      {backgroundTrees.map(([x, y, z, s, c], idx) => (
        <BlossomTree
          key={`${x}-${z}`}
          position={[x, y, z]}
          scale={s}
          rotationY={idx * 0.9}
          canopyTint={c}
          isRainy={isRainy}
          castShadows={false}
        />
      ))}

      {/* Vintage Park Lamps */}
      {lampZPositions.map((z, i) => (
        <group key={z}>
          <ParkLamp
            position={[-3.25, 0, z]}
            litIntensity={lampIntensity}
            flicker={chapter === 'act3' && i === 1}
          />
          <ParkLamp
            position={[3.25, 0, z]}
            litIntensity={lampIntensity}
            flicker={chapter === 'act3' && i === 2}
          />
        </group>
      ))}

      {/* Local Warm Point Lights */}
      <pointLight
        position={[3.2, 3.6, 3.1]}
        color="#ffc782"
        intensity={isNightLike ? 4.2 : 1.2}
        distance={15}
      />
      <pointLight
        position={[-3.2, 3.6, -12]}
        color="#ffc782"
        intensity={isNightLike ? 3.2 : 0.8}
        distance={16}
      />
      <pointLight
        position={[0, 4.4, -27]}
        color={chapter === 'act3' ? '#7ba2d4' : '#ffd296'}
        intensity={
          chapter === 'act2' && (act2Phase === 'run_to_melissa' || act2Phase === 'embrace_cutscene')
            ? 6.0
            : isNightLike
              ? 3.0
              : 1.5
        }
        distance={22}
      />

      {/* Northern Blossom Trellis Arch at the Far End of the Corridor */}
      <group position={[0, 0, -30.5]}>
        <mesh position={[-2.7, 2.4, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 4.8, 10]} />
          <meshStandardMaterial color="#e5d7cf" roughness={0.78} />
        </mesh>
        <mesh position={[2.7, 2.4, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 4.8, 10]} />
          <meshStandardMaterial color="#e5d7cf" roughness={0.78} />
        </mesh>
        <mesh position={[0, 4.75, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <torusGeometry args={[2.7, 0.22, 10, 28, Math.PI]} />
          <meshStandardMaterial color="#eadcd5" roughness={0.76} />
        </mesh>
        {[-2.2, -1.2, 0, 1.2, 2.2].map((ax, i) => (
          <mesh key={ax} position={[ax, 5.2 + Math.cos(i - 2) * 1.1, 0]}>
            <dodecahedronGeometry args={[0.68, 1]} />
            <meshStandardMaterial color={isRainy ? '#6c5a74' : '#f8b9ce'} roughness={0.75} />
          </mesh>
        ))}
      </group>

      {/* Southern Park Entrance Gate Archway (Wide open X in [-3.7, +3.7] at Z = +18.6) */}
      <group position={[0, 0, 18.6]}>
        <mesh position={[-12.1, 0.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[16, 1.3, 0.55]} />
          <meshStandardMaterial color="#7d7470" roughness={0.88} />
        </mesh>
        <mesh position={[12.1, 0.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[16, 1.3, 0.55]} />
          <meshStandardMaterial color="#7d7470" roughness={0.88} />
        </mesh>
        <mesh position={[-3.8, 1.9, 0]} castShadow>
          <boxGeometry args={[0.75, 3.8, 0.75]} />
          <meshStandardMaterial color="#9e928b" roughness={0.82} />
        </mesh>
        <mesh position={[3.8, 1.9, 0]} castShadow>
          <boxGeometry args={[0.75, 3.8, 0.75]} />
          <meshStandardMaterial color="#9e928b" roughness={0.82} />
        </mesh>
        <mesh position={[0, 3.95, 0]}>
          <boxGeometry args={[8.4, 0.28, 0.36]} />
          <meshStandardMaterial color="#252834" metalness={0.5} roughness={0.5} />
        </mesh>
        {/* Warm Archway Lantern */}
        <mesh position={[0, 3.62, 0]}>
          <sphereGeometry args={[0.22, 12, 12]} />
          <meshStandardMaterial
            color="#fff2d6"
            emissive="#ffbd6b"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Adjacent Spring City Street (Z = +19 to +29) */}
      <group>
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.015, 23.8]}
          receiveShadow
          onPointerDown={handleGroundPointerDown}
          onPointerUp={handleGroundPointerUp}
        >
          <planeGeometry args={[46, 10.5]} />
          <meshStandardMaterial
            color={isRainy ? '#222733' : '#4a4752'}
            roughness={isRainy ? 0.25 : 0.9}
          />
        </mesh>
        {[-12, -8, -4, 0, 4, 8, 12].map((sx) => (
          <mesh key={sx} rotation={[-Math.PI / 2, 0, 0]} position={[sx, 0.025, 22.0]}>
            <planeGeometry args={[1.9, 0.16]} />
            <meshStandardMaterial color="#d9c6a3" roughness={0.8} />
          </mesh>
        ))}

        <StreetStorefront
          position={[-9.5, 0, 26.8]}
          title="گل‌فروشی بهار (بسته)"
          wallColor="#536b64"
          awningColor="#c86b7a"
          windowGlow="#ffe0ad"
          visited={visitedShops.includes('flower_shop')}
          active={chapter === 'act2' && act2Phase === 'search_shops'}
          onClick={() => {
            const t = shopTarget('flower_shop');
            if (t) onSelectInteractable(t);
          }}
        />
        <StreetStorefront
          position={[0.5, 0, 26.8]}
          title="کافه کتاب باران"
          wallColor="#7b554e"
          awningColor="#36556e"
          windowGlow="#ffd28e"
          visited={visitedShops.includes('corner_cafe')}
          active={chapter === 'act2' && act2Phase === 'search_shops'}
          onClick={() => {
            const t = shopTarget('corner_cafe');
            if (t) onSelectInteractable(t);
          }}
        />
        <StreetStorefront
          position={[10.5, 0, 26.8]}
          title="دکه گل کنار پارک"
          wallColor="#695a73"
          awningColor="#c99557"
          windowGlow="#ffe2ba"
          visited={visitedShops.includes('park_kiosk')}
          active={chapter === 'act2' && act2Phase === 'search_shops'}
          onClick={() => {
            const t = shopTarget('park_kiosk');
            if (t) onSelectInteractable(t);
          }}
        />
      </group>

      {/* Distant Stylized City Skyline */}
      {[-28, -20, -12, -4, 5, 14, 22, 30].map((bx, i) => {
        const h = 7 + ((i * 5) % 9);
        return (
          <mesh key={bx} position={[bx, h / 2, 38 + (i % 3) * 3]}>
            <boxGeometry args={[5.5, h, 4.5]} />
            <meshStandardMaterial color={isNightLike ? '#171326' : '#6c5a74'} roughness={0.95} />
          </mesh>
        );
      })}

      {/* Click-to-Walk Ground Destination Ripple */}
      {clickMarker && (chapter === 'act2' || chapter === 'freeroam') && (
        <mesh position={[clickMarker.x, 0.08, clickMarker.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.25, 0.42, 24]} />
          <meshBasicMaterial color="#ffe4b5" transparent opacity={0.85} toneMapped={false} />
        </mesh>
      )}

      {/* Interactive Quest Beacons during Act II */}
      {chapter === 'act2' &&
        interactables.map((target) => (
          <ObjectiveBeacon
            key={target.id}
            target={target}
            onSelect={() => onSelectInteractable(target)}
            reducedMotion={reducedMotion}
          />
        ))}
    </group>
  );
}
