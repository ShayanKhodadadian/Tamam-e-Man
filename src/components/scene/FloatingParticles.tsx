import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Act2Phase, ChapterId, MusicChoiceId } from '@/types/game';

interface FloatingParticlesProps {
  chapter: ChapterId;
  act2Phase: Act2Phase;
  selectedMusic: MusicChoiceId | null;
  reducedMotion: boolean;
}

const IS_MOBILE_DEVICE = typeof window !== 'undefined' && window.innerWidth < 768;
const PETAL_COUNT = IS_MOBILE_DEVICE ? 110 : 200;
const FIREFLY_COUNT = IS_MOBILE_DEVICE ? 60 : 100;
const RAIN_COUNT = IS_MOBILE_DEVICE ? 170 : 300;

export function FloatingParticles({
  chapter,
  act2Phase,
  selectedMusic,
  reducedMotion,
}: FloatingParticlesProps) {
  const petalRef = useRef<THREE.InstancedMesh>(null);
  const fireflyRef = useRef<THREE.InstancedMesh>(null);
  const rainRef = useRef<THREE.InstancedMesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  const petals = useMemo(() => {
    return Array.from({ length: PETAL_COUNT }, () => ({
      x: (Math.random() - 0.5) * 34,
      y: Math.random() * 14 + 0.6,
      z: (Math.random() - 0.5) * 66 - 4,
      speedY: 0.35 + Math.random() * 0.55,
      swayAmp: 0.4 + Math.random() * 0.9,
      swayFreq: 0.6 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      scale: 0.08 + Math.random() * 0.09,
      rotSpeed: (Math.random() - 0.5) * 2.2,
    }));
  }, []);

  const fireflies = useMemo(() => {
    return Array.from({ length: FIREFLY_COUNT }, () => ({
      x: (Math.random() - 0.5) * 30,
      y: 0.8 + Math.random() * 6.5,
      z: (Math.random() - 0.5) * 58 - 4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.9,
      radius: 0.4 + Math.random() * 1.2,
      scale: 0.05 + Math.random() * 0.07,
    }));
  }, []);

  const raindrops = useMemo(() => {
    return Array.from({ length: RAIN_COUNT }, () => ({
      x: (Math.random() - 0.5) * 34,
      y: Math.random() * 18,
      z: (Math.random() - 0.5) * 56 - 4,
      speed: 14 + Math.random() * 7,
    }));
  }, []);

  const isIndigoRainMusic =
    (chapter === 'music_choice' || chapter === 'freeroam') && selectedMusic === 'indigo_night';
  const isUpBlueHeartMusic =
    (chapter === 'music_choice' || chapter === 'freeroam') && selectedMusic === 'up';

  const showPetals = chapter !== 'act3' && !isIndigoRainMusic;
  const isEmbraceSwirl =
    chapter === 'act2' && (act2Phase === 'run_to_melissa' || act2Phase === 'embrace_cutscene');
  const showRain = chapter === 'act3' || chapter === 'act4' || isIndigoRainMusic;
  const rainIntensity =
    isIndigoRainMusic ? 1 : chapter === 'act3' ? 1 : chapter === 'act4' ? 0.32 : 0;

  const fireflyOpacity =
    isUpBlueHeartMusic
      ? 0.95
      : isIndigoRainMusic
        ? 0.55
        : chapter === 'intro' || chapter === 'act1' || chapter === 'act5' || chapter === 'act6' || chapter === 'music_choice'
          ? 0.9
          : chapter === 'act2' &&
              (act2Phase === 'return_and_pray' ||
                act2Phase === 'embrace_cutscene' ||
                act2Phase === 'park_together')
            ? 0.95
            : chapter === 'act4'
              ? 0.72
              : 0.35;

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const motionMul = reducedMotion ? 0.18 : 1;

    if (petalRef.current && showPetals) {
      const swirlMul = isEmbraceSwirl ? 1.85 : 1;
      for (let i = 0; i < PETAL_COUNT; i++) {
        const p = petals[i];
        p.y -= p.speedY * delta * swirlMul * motionMul;
        if (p.y < 0.05) {
          p.y = 12 + Math.random() * 4;
          if (isEmbraceSwirl && i < 110) {
            p.x = (Math.random() - 0.5) * 10;
            p.z = -27 + (Math.random() - 0.5) * 14;
          } else {
            p.x = (Math.random() - 0.5) * 34;
            p.z = (Math.random() - 0.5) * 66 - 4;
          }
        }
        const px = p.x + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
        const pz = p.z + Math.cos(t * p.swayFreq * 0.8 + p.phase) * p.swayAmp * 0.6;
        dummy.position.set(px, p.y, pz);
        dummy.rotation.set(
          t * p.rotSpeed * motionMul + p.phase,
          t * p.rotSpeed * 0.7 * motionMul,
          Math.sin(t + p.phase) * 0.6,
        );
        dummy.scale.set(p.scale, p.scale * 0.55, p.scale * 1.25);
        dummy.updateMatrix();
        petalRef.current.setMatrixAt(i, dummy.matrix);
      }
      petalRef.current.instanceMatrix.needsUpdate = true;
    }

    if (fireflyRef.current) {
      for (let i = 0; i < FIREFLY_COUNT; i++) {
        const f = fireflies[i];
        const pulse = 0.55 + 0.45 * Math.sin(t * 2.2 * f.speed + f.phase);
        const rise =
          (chapter === 'act2' && act2Phase === 'return_and_pray') || isUpBlueHeartMusic
            ? ((t * 0.6 + f.phase) % 7.5) + 0.5
            : f.y + Math.sin(t * f.speed * motionMul + f.phase) * 0.6;
        const fx = f.x + Math.cos(t * 0.45 * f.speed * motionMul + f.phase) * f.radius;
        const fz =
          chapter === 'act2' && act2Phase === 'embrace_cutscene' && i < 60
            ? -27.5 + Math.sin(t * 0.9 + f.phase) * (2.2 + (i % 5) * 0.7)
            : f.z + Math.sin(t * 0.35 * f.speed * motionMul + f.phase) * f.radius;
        dummy.position.set(fx, rise, fz);
        dummy.rotation.set(0, 0, 0);
        const s =
          f.scale *
          (isUpBlueHeartMusic ? 1.35 : 1) *
          (0.65 + pulse * 0.9) *
          (fireflyOpacity > 0.1 ? 1 : 0.001);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        fireflyRef.current.setMatrixAt(i, dummy.matrix);
      }
      fireflyRef.current.instanceMatrix.needsUpdate = true;
    }

    if (rainRef.current && showRain) {
      const activeCount = Math.floor(RAIN_COUNT * rainIntensity);
      for (let i = 0; i < RAIN_COUNT; i++) {
        if (i >= activeCount) {
          dummy.scale.set(0, 0, 0);
          dummy.updateMatrix();
          rainRef.current.setMatrixAt(i, dummy.matrix);
          continue;
        }
        const r = raindrops[i];
        r.y -= r.speed * delta * (reducedMotion ? 0.3 : 1);
        r.x -= r.speed * 0.09 * delta * (reducedMotion ? 0.3 : 1);
        if (r.y < 0) {
          r.y = 17 + Math.random() * 3;
          r.x = (Math.random() - 0.5) * 34;
        }
        dummy.position.set(r.x, r.y, r.z);
        dummy.rotation.set(0, 0, -0.09);
        dummy.scale.set(0.016, 0.58, 0.016);
        dummy.updateMatrix();
        rainRef.current.setMatrixAt(i, dummy.matrix);
      }
      rainRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const petalColor = isUpBlueHeartMusic
    ? '#cfefff'
    : chapter === 'act6' || chapter === 'freeroam'
      ? '#ffd7e2'
      : isEmbraceSwirl
        ? '#ffe0b8'
        : '#f7b7cc';

  const fireflyColor = isUpBlueHeartMusic
    ? '#7dd3fc'
    : chapter === 'act3' || isIndigoRainMusic
      ? '#a5b4fc'
      : '#ffd58a';

  return (
    <group>
      {showPetals && (
        <instancedMesh ref={petalRef} args={[undefined, undefined, PETAL_COUNT]} frustumCulled={false}>
          <circleGeometry args={[1, 6]} />
          <meshStandardMaterial
            color={petalColor}
            emissive={isUpBlueHeartMusic ? '#7dd3fc' : isEmbraceSwirl ? '#f4a261' : '#d66b8d'}
            emissiveIntensity={isEmbraceSwirl || isUpBlueHeartMusic ? 0.6 : 0.25}
            roughness={0.55}
            side={THREE.DoubleSide}
            transparent
            opacity={0.86}
          />
        </instancedMesh>
      )}

      <instancedMesh ref={fireflyRef} args={[undefined, undefined, FIREFLY_COUNT]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial
          color={fireflyColor}
          transparent
          opacity={fireflyOpacity}
          toneMapped={false}
        />
      </instancedMesh>

      {showRain && (
        <instancedMesh ref={rainRef} args={[undefined, undefined, RAIN_COUNT]} frustumCulled={false}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial
            color={isIndigoRainMusic ? '#c7d2fe' : '#a7c4e5'}
            transparent
            opacity={isIndigoRainMusic ? 0.45 : chapter === 'act3' ? 0.38 : 0.16}
          />
        </instancedMesh>
      )}
    </group>
  );
}
