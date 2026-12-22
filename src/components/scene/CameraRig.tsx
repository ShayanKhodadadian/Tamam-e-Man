import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { Act2Phase, ChapterId, Vec3Tuple } from '@/types/game';

interface CameraRigProps {
  chapter: ChapterId;
  act2Phase: Act2Phase;
  playerPosRef: React.MutableRefObject<Vec3Tuple>;
  cameraYawRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

export function CameraRig({
  chapter,
  act2Phase,
  playerPosRef,
  cameraYawRef,
  reducedMotion,
}: CameraRigProps) {
  const { camera, gl, size } = useThree();
  const lookTargetRef = useRef(new THREE.Vector3(0, 2, -10));
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredLook = useMemo(() => new THREE.Vector3(), []);
  const draggingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const lastXRef = useRef(0);
  const pointerParallaxRef = useRef({ x: 0, y: 0 });
  const embraceStartRef = useRef<number | null>(null);

  // Dynamically adapt FOV for mobile portrait screens so the full 3D park & constellations fit!
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    const targetFov = aspect < 0.72 ? 66 : aspect < 0.95 ? 58 : 50;
    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - targetFov) > 0.5) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height]);

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0 && e.button !== 2) return;
      draggingRef.current = true;
      activePointerIdRef.current = e.pointerId;
      lastXRef.current = e.clientX;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        pointerParallaxRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
        pointerParallaxRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
      }

      if (
        draggingRef.current &&
        activePointerIdRef.current === e.pointerId &&
        (chapter === 'act2' || chapter === 'freeroam')
      ) {
        const dx = e.clientX - lastXRef.current;
        lastXRef.current = e.clientX;
        if (Math.abs(dx) > 0.5) {
          cameraYawRef.current -= dx * (e.pointerType === 'touch' ? 0.0075 : 0.0055);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (activePointerIdRef.current === e.pointerId) {
        draggingRef.current = false;
        activePointerIdRef.current = null;
      }
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gl.domElement, chapter, cameraYawRef]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const motion = reducedMotion ? 0.15 : 1;
    const isPortrait = size.width / Math.max(1, size.height) < 0.85;
    const portraitScale = isPortrait ? 1.2 : 1.0;

    const px = pointerParallaxRef.current.x * 0.85 * motion;
    const py = pointerParallaxRef.current.y * 0.45 * motion;

    if (chapter === 'intro' || chapter === 'act1') {
      const drift = Math.sin(t * 0.22 * motion) * (isPortrait ? 1.2 : 2.2);
      desiredPos.set(
        drift + px,
        4.4 - py * 0.4,
        (isPortrait ? 12.2 : 9.5) + Math.cos(t * 0.18 * motion) * 1.4,
      );
      desiredLook.set(0, 5.2, -12);
    } else if (chapter === 'act2' && act2Phase === 'embrace_cutscene') {
      if (embraceStartRef.current === null) embraceStartRef.current = t;
      const elapsed = t - embraceStartRef.current;
      const angle = elapsed * 0.35 * motion + 0.55;
      const radius = 4.6 * portraitScale;
      desiredPos.set(
        Math.sin(angle) * radius,
        2.15 + Math.sin(elapsed * 0.6) * 0.25,
        -27.5 + Math.cos(angle) * radius,
      );
      desiredLook.set(0, 1.35, -27.5);
    } else if (chapter === 'act2' && act2Phase === 'park_together') {
      embraceStartRef.current = null;
      desiredPos.set(
        (-1.6 - (isPortrait ? 1.2 : 0)) + px * 0.6,
        2.35,
        (isPortrait ? 7.2 : 5.8) + Math.sin(t * 0.3 * motion) * 0.3,
      );
      desiredLook.set(3.2, 1.35, 3.15);
    } else if (chapter === 'act2' && act2Phase === 'phone_call') {
      embraceStartRef.current = null;
      const p = playerPosRef.current;
      desiredPos.set(p.x + 2.4 * portraitScale, p.y + 2.0, p.z + 3.4 * portraitScale);
      desiredLook.set(p.x, p.y + 1.45, p.z - 2.0);
    } else if (chapter === 'act2' || chapter === 'freeroam') {
      embraceStartRef.current = null;
      const p = playerPosRef.current;
      if (chapter === 'act2' && act2Phase === 'run_to_melissa') {
        cameraYawRef.current = THREE.MathUtils.lerp(cameraYawRef.current, 0, dt * 2.5);
      }

      const yaw = cameraYawRef.current;
      const baseDist =
        act2Phase === 'run_to_melissa' ? 5.8 : act2Phase === 'return_and_pray' ? 4.8 : 6.6;
      const dist = baseDist * (isPortrait ? 1.16 : 1.0);
      const height = (act2Phase === 'run_to_melissa' ? 2.5 : 3.2) * (isPortrait ? 1.1 : 1.0);

      const shiver =
        chapter === 'act2' && act2Phase === 'return_and_pray' && !reducedMotion
          ? Math.sin(t * 28) * 0.025
          : 0;

      desiredPos.set(
        p.x + Math.sin(yaw) * dist + shiver,
        p.y + height,
        p.z + Math.cos(yaw) * dist,
      );
      desiredLook.set(
        p.x - Math.sin(yaw) * 3.5,
        p.y + 1.45,
        p.z - Math.cos(yaw) * 3.5,
      );
    } else if (chapter === 'act3') {
      desiredPos.set(
        (-3.4 - (isPortrait ? 1.0 : 0)) + px * 0.7,
        2.5,
        (isPortrait ? 9.8 : 8.2) + Math.sin(t * 0.25 * motion) * 0.5,
      );
      desiredLook.set(3.0, 1.4, 3.1);
    } else if (chapter === 'act4') {
      const zSlide = (isPortrait ? 8 : 6) - Math.sin(t * 0.12 * motion) * 4.5;
      desiredPos.set(Math.sin(t * 0.2 * motion) * 1.4 + px, 2.8, zSlide);
      desiredLook.set(0, 2.1, -20);
    } else if (chapter === 'act5') {
      desiredPos.set(
        (-4.2 - (isPortrait ? 0.8 : 0)) + px,
        3.4,
        (isPortrait ? 9.4 : 7.6) + Math.cos(t * 0.18 * motion) * 0.9,
      );
      desiredLook.set(2.2, 1.6, 1.5);
    } else {
      const sway = Math.sin(t * 0.2 * motion) * 1.1;
      desiredPos.set(sway + px, 2.6 - py * 0.3, isPortrait ? 6.5 : 4.5);
      desiredLook.set(0, 2.2, -30);
    }

    const followLerp =
      chapter === 'act2' || chapter === 'freeroam'
        ? Math.min(1, dt * 6.5)
        : Math.min(1, dt * 2.2);
    camera.position.lerp(desiredPos, followLerp);
    lookTargetRef.current.lerp(desiredLook, followLerp);
    camera.lookAt(lookTargetRef.current);
  });

  return null;
}
