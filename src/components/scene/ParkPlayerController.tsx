import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Act2Phase, ChapterId, InteractableTarget, Vec3Tuple } from '@/types/game';
import { clamp } from '@/lib/utils';
import { audioEngine } from '@/lib/audioEngine';

interface ParkPlayerControllerProps {
  chapter: ChapterId;
  act2Phase: Act2Phase;
  playerPosRef: React.MutableRefObject<Vec3Tuple>;
  playerRotYRef: React.MutableRefObject<number>;
  playerSpeedRef: React.MutableRefObject<number>;
  cameraYawRef: React.MutableRefObject<number>;
  joystickRef: React.MutableRefObject<{ x: number; y: number; sprint: boolean }>;
  clickWaypoints: Vec3Tuple[];
  pendingInteractId: string | null;
  onShiftWaypoint: () => void;
  onClearWaypoints: () => void;
  interactables: InteractableTarget[];
  onNearestInteractableChange: (target: InteractableTarget | null) => void;
  onTriggerInteract: (target: InteractableTarget) => void;
  onReachMelissa: () => void;
  onDistanceToMelissa: (meters: number) => void;
}

const FOUNTAIN_CENTER = new THREE.Vector2(-4.8, 2.0);
const FOUNTAIN_RADIUS = 2.35;

// Park southern gate sits at Z = 18.6, with wide unobstructed opening X in [-3.25, +3.25]
const GATE_WALL_NORTH_Z = 17.85;
const GATE_WALL_SOUTH_Z = 19.35;
const GATE_OPENING_HALF_X = 3.25;

function applyWalkBounds(prev: Vec3Tuple, next: Vec3Tuple): Vec3Tuple {
  // Always keep within overall world north/south bounds
  next.z = clamp(next.z, -29.2, 24.4);

  if (next.z <= GATE_WALL_NORTH_Z) {
    // Freely inside the spring park
    next.x = clamp(next.x, -10.5, 10.5);
  } else if (next.z >= GATE_WALL_SOUTH_Z) {
    // Freely along the adjacent city street & shopfronts
    next.x = clamp(next.x, -13.5, 13.5);
  } else {
    // Passing through the gate zone (Z between 17.85 and 19.35)
    if (Math.abs(next.x) <= GATE_OPENING_HALF_X) {
      // Wide-open archway: pass smoothly in BOTH directions!
      next.x = clamp(next.x, -GATE_OPENING_HALF_X, GATE_OPENING_HALF_X);
    } else if (prev.z <= GATE_WALL_NORTH_Z) {
      // Blocked by park low wall from inside park
      next.z = GATE_WALL_NORTH_Z;
      next.x = clamp(next.x, -10.5, 10.5);
    } else if (prev.z >= GATE_WALL_SOUTH_Z) {
      // Blocked by park low wall from street side
      next.z = GATE_WALL_SOUTH_Z;
      next.x = clamp(next.x, -13.5, 13.5);
    } else {
      // Inside archway width trying to step sideways into pillar
      next.x = clamp(next.x, -GATE_OPENING_HALF_X, GATE_OPENING_HALF_X);
    }
  }

  // Smooth sliding collision around the circular park fountain
  const dx = next.x - FOUNTAIN_CENTER.x;
  const dz = next.z - FOUNTAIN_CENTER.y;
  const dist = Math.hypot(dx, dz);
  if (dist < FOUNTAIN_RADIUS && dist > 0.001) {
    next.x = FOUNTAIN_CENTER.x + (dx / dist) * FOUNTAIN_RADIUS;
    next.z = FOUNTAIN_CENTER.y + (dz / dist) * FOUNTAIN_RADIUS;
  }

  return next;
}

export function ParkPlayerController({
  chapter,
  act2Phase,
  playerPosRef,
  playerRotYRef,
  playerSpeedRef,
  cameraYawRef,
  joystickRef,
  clickWaypoints,
  pendingInteractId,
  onShiftWaypoint,
  onClearWaypoints,
  interactables,
  onNearestInteractableChange,
  onTriggerInteract,
  onReachMelissa,
  onDistanceToMelissa,
}: ParkPlayerControllerProps) {
  const keysRef = useRef<Record<string, boolean>>({});
  const stepTimerRef = useRef(0);
  const lastNearestIdRef = useRef<string | null>(null);
  const lastDistReportRef = useRef(-1);
  const reachedMelissaRef = useRef(false);

  const canMove =
    chapter === 'freeroam' ||
    (chapter === 'act2' &&
      (act2Phase === 'arrive_park' ||
        act2Phase === 'search_shops' ||
        act2Phase === 'return_and_pray' ||
        act2Phase === 'run_to_melissa'));

  useEffect(() => {
    if (act2Phase !== 'run_to_melissa') {
      reachedMelissaRef.current = false;
    }
  }, [act2Phase]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const code = e.code;
      keysRef.current[code] = true;

      if ((code === 'KeyE' || code === 'Enter') && canMove) {
        const nearest = interactables.find((item) => {
          if (!item.active) return false;
          const d = Math.hypot(
            playerPosRef.current.x - item.position[0],
            playerPosRef.current.z - item.position[2],
          );
          return d <= item.radius;
        });
        if (nearest) {
          onTriggerInteract(nearest);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const onBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [canMove, interactables, onTriggerInteract, playerPosRef]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);

    if (!canMove) {
      playerSpeedRef.current = 0;
      if (lastNearestIdRef.current !== null) {
        lastNearestIdRef.current = null;
        onNearestInteractableChange(null);
      }
      return;
    }

    const keys = keysRef.current;
    let inputForward = 0;
    let inputRight = 0;

    if (keys.KeyW || keys.ArrowUp) inputForward += 1;
    if (keys.KeyS || keys.ArrowDown) inputForward -= 1;
    if (keys.KeyD || keys.ArrowRight) inputRight += 1;
    if (keys.KeyA || keys.ArrowLeft) inputRight -= 1;

    if (Math.abs(joystickRef.current.x) > 0.06 || Math.abs(joystickRef.current.y) > 0.06) {
      inputRight += joystickRef.current.x;
      inputForward -= joystickRef.current.y;
    }

    const hasManualInput = Math.hypot(inputForward, inputRight) > 0.08;
    const isSprintPhase = chapter === 'act2' && act2Phase === 'run_to_melissa';
    const isSprinting =
      isSprintPhase || keys.ShiftLeft || keys.ShiftRight || joystickRef.current.sprint;

    let moveX = 0;
    let moveZ = 0;
    const activeWaypoint = clickWaypoints[0] ?? null;

    if (hasManualInput) {
      if (clickWaypoints.length > 0) {
        onClearWaypoints();
      }
      const len = Math.hypot(inputForward, inputRight);
      const nf = inputForward / len;
      const nr = inputRight / len;
      const yaw = cameraYawRef.current;
      const forwardX = -Math.sin(yaw);
      const forwardZ = -Math.cos(yaw);
      const rightX = Math.cos(yaw);
      const rightZ = -Math.sin(yaw);
      moveX = forwardX * nf + rightX * nr;
      moveZ = forwardZ * nf + rightZ * nr;
    } else if (activeWaypoint) {
      const dx = activeWaypoint.x - playerPosRef.current.x;
      const dz = activeWaypoint.z - playerPosRef.current.z;
      const dist = Math.hypot(dx, dz);
      const reachThreshold = clickWaypoints.length > 1 ? 0.9 : 0.65;
      if (dist > reachThreshold) {
        moveX = dx / dist;
        moveZ = dz / dist;
      } else if (clickWaypoints.length > 1) {
        onShiftWaypoint();
      } else {
        onClearWaypoints();
        if (pendingInteractId) {
          const target = interactables.find((i) => i.id === pendingInteractId && i.active);
          if (target && target.kind !== 'melissa') {
            onTriggerInteract(target);
          }
        }
      }
    }

    const moveMag = Math.hypot(moveX, moveZ);
    const maxSpeed = isSprintPhase ? 8.8 : isSprinting ? 7.4 : 5.0;

    if (moveMag > 0.05) {
      const speed = maxSpeed * Math.min(1, moveMag);
      playerSpeedRef.current = speed;

      const prevPos: Vec3Tuple = {
        x: playerPosRef.current.x,
        y: playerPosRef.current.y,
        z: playerPosRef.current.z,
      };
      const nextPos: Vec3Tuple = {
        x: prevPos.x + (moveX / moveMag) * speed * dt,
        y: prevPos.y,
        z: prevPos.z + (moveZ / moveMag) * speed * dt,
      };
      applyWalkBounds(prevPos, nextPos);
      playerPosRef.current.x = nextPos.x;
      playerPosRef.current.y = nextPos.y;
      playerPosRef.current.z = nextPos.z;

      const targetAngle = Math.atan2(moveX, moveZ);
      let diff = targetAngle - playerRotYRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      playerRotYRef.current += diff * Math.min(1, dt * 11);

      stepTimerRef.current += dt;
      const stepInterval = isSprinting ? 0.27 : 0.42;
      if (stepTimerRef.current >= stepInterval) {
        stepTimerRef.current = 0;
        audioEngine.playFootstep(isSprinting);
      }
    } else {
      playerSpeedRef.current = THREE.MathUtils.lerp(playerSpeedRef.current, 0, dt * 12);
    }

    // Check distance to Melissa during the sprint climax
    if (chapter === 'act2' && act2Phase === 'run_to_melissa') {
      const distToMelissa = Math.hypot(
        playerPosRef.current.x - 0,
        playerPosRef.current.z - -28.6,
      );
      const rounded = Math.max(0, Math.round(distToMelissa));
      if (rounded !== lastDistReportRef.current) {
        lastDistReportRef.current = rounded;
        onDistanceToMelissa(rounded);
      }
      if (distToMelissa <= 2.4 && !reachedMelissaRef.current) {
        reachedMelissaRef.current = true;
        onClearWaypoints();
        onReachMelissa();
      }
    }

    // Detect nearest active interactable
    let nearest: InteractableTarget | null = null;
    let bestDist = Infinity;
    for (const item of interactables) {
      if (!item.active) continue;
      const d = Math.hypot(
        playerPosRef.current.x - item.position[0],
        playerPosRef.current.z - item.position[2],
      );
      if (d <= item.radius && d < bestDist) {
        bestDist = d;
        nearest = item;
      }
    }

    const nextId = nearest ? nearest.id : null;
    if (nextId !== lastNearestIdRef.current) {
      lastNearestIdRef.current = nextId;
      onNearestInteractableChange(nearest);
    }
  });

  return null;
}
