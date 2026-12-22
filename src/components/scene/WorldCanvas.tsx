import { Component, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import type { Act2Phase, ChapterId, InteractableTarget, MusicChoiceId, ShopId, Vec3Tuple } from '@/types/game';
import { AtmosphereController } from './AtmosphereController';
import { SpringParkWorld } from './SpringParkWorld';
import { FloatingParticles } from './FloatingParticles';
import { Act1NightBridge } from './Act1NightBridge';
import { MelissaCharacter, ShayanCharacter } from './Characters3D';
import { ParkPlayerController } from './ParkPlayerController';
import { CameraRig } from './CameraRig';

interface WorldCanvasProps {
  chapter: ChapterId;
  act1Mood: string;
  act2Phase: Act2Phase;
  selectedMusic: MusicChoiceId | null;
  sparkBurstCount: number;
  visitedShops: ShopId[];
  interactables: InteractableTarget[];
  playerPosRef: React.MutableRefObject<Vec3Tuple>;
  playerRotYRef: React.MutableRefObject<number>;
  playerSpeedRef: React.MutableRefObject<number>;
  cameraYawRef: React.MutableRefObject<number>;
  joystickRef: React.MutableRefObject<{ x: number; y: number; sprint: boolean }>;
  clickWaypoints: Vec3Tuple[];
  pendingInteractId: string | null;
  onGroundClick: (point: Vec3Tuple) => void;
  onShiftWaypoint: () => void;
  onClearWaypoints: () => void;
  onSelectInteractable: (target: InteractableTarget) => void;
  onNearestInteractableChange: (target: InteractableTarget | null) => void;
  onTriggerInteract: (target: InteractableTarget) => void;
  onReachMelissa: () => void;
  onDistanceToMelissa: (meters: number) => void;
  reducedMotion: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,#2a163d_0%,#110a1e_55%,#07050d_100%)]"
        />
      );
    }
    return this.props.children;
  }
}

export function WorldCanvas({
  chapter,
  act1Mood,
  act2Phase,
  selectedMusic,
  sparkBurstCount,
  visitedShops,
  interactables,
  playerPosRef,
  playerRotYRef,
  playerSpeedRef,
  cameraYawRef,
  joystickRef,
  clickWaypoints,
  pendingInteractId,
  onGroundClick,
  onShiftWaypoint,
  onClearWaypoints,
  onSelectInteractable,
  onNearestInteractableChange,
  onTriggerInteract,
  onReachMelissa,
  onDistanceToMelissa,
  reducedMotion,
}: WorldCanvasProps) {
  const showShayan =
    chapter === 'act2' ||
    chapter === 'act3' ||
    chapter === 'act4' ||
    chapter === 'act5' ||
    chapter === 'freeroam';

  const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 768;
  const finalClickMarker = clickWaypoints.length > 0 ? clickWaypoints[clickWaypoints.length - 1] : null;
  const lockCanvasTouch = chapter === 'act2' || chapter === 'freeroam';

  return (
    <div
      className={`fixed inset-0 z-0 h-[100dvh] w-full ${lockCanvasTouch ? 'canvas-touch-lock' : ''}`}
      aria-label="دنیای سه‌بعدی داستان شایان و ملیسا"
    >
      <WebGLErrorBoundary>
        <Canvas
          shadows
          dpr={[1, isMobileViewport ? 1.5 : 2]}
          camera={{ position: [0, 4.4, 9.5], fov: isMobileViewport ? 62 : 50, near: 0.1, far: 220 }}
          gl={{
            antialias: !isMobileViewport,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
            powerPreference: 'high-performance',
          }}
        >
          <AtmosphereController
            chapter={chapter}
            act1Mood={act1Mood}
            act2Phase={act2Phase}
            selectedMusic={selectedMusic}
          />

          <SpringParkWorld
            chapter={chapter}
            act2Phase={act2Phase}
            selectedMusic={selectedMusic}
            visitedShops={visitedShops}
            interactables={interactables}
            clickMarker={finalClickMarker}
            onGroundClick={onGroundClick}
            onSelectInteractable={onSelectInteractable}
            reducedMotion={reducedMotion}
          />

          <Act1NightBridge
            visible={chapter === 'intro' || chapter === 'act1'}
            mood={chapter === 'intro' ? 'night' : act1Mood}
            sparkBurstCount={sparkBurstCount}
            reducedMotion={reducedMotion}
          />

          <ShayanCharacter
            positionRef={playerPosRef}
            rotationYRef={playerRotYRef}
            speedRef={playerSpeedRef}
            chapter={chapter}
            act2Phase={act2Phase}
            visible={showShayan}
          />

          <MelissaCharacter chapter={chapter} act2Phase={act2Phase} />

          <FloatingParticles
            chapter={chapter}
            act2Phase={act2Phase}
            selectedMusic={selectedMusic}
            reducedMotion={reducedMotion}
          />

          <ParkPlayerController
            chapter={chapter}
            act2Phase={act2Phase}
            playerPosRef={playerPosRef}
            playerRotYRef={playerRotYRef}
            playerSpeedRef={playerSpeedRef}
            cameraYawRef={cameraYawRef}
            joystickRef={joystickRef}
            clickWaypoints={clickWaypoints}
            pendingInteractId={pendingInteractId}
            onShiftWaypoint={onShiftWaypoint}
            onClearWaypoints={onClearWaypoints}
            interactables={interactables}
            onNearestInteractableChange={onNearestInteractableChange}
            onTriggerInteract={onTriggerInteract}
            onReachMelissa={onReachMelissa}
            onDistanceToMelissa={onDistanceToMelissa}
          />

          <CameraRig
            chapter={chapter}
            act2Phase={act2Phase}
            playerPosRef={playerPosRef}
            cameraYawRef={cameraYawRef}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </WebGLErrorBoundary>
      <div className="cinema-vignette fixed inset-0 z-[1]" aria-hidden="true" />
    </div>
  );
}

export default WorldCanvas;
