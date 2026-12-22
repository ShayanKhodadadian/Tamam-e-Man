import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface Act1NightBridgeProps {
  visible: boolean;
  mood: string;
  sparkBurstCount: number;
  reducedMotion: boolean;
}

const STREAM_ORB_COUNT = 26;

/**
 * Dreamy 3D sculptural constellation suspended above the spring park during Intro & Act I:
 * Two distant illuminated hearts/cities exchanging glowing messages across the spring night sky,
 * slowly drawing closer as Shayan transfers universities, and dimmed slightly when the secret enters.
 */
export function Act1NightBridge({
  visible,
  mood,
  sparkBurstCount,
  reducedMotion,
}: Act1NightBridgeProps) {
  const leftOrbRef = useRef<THREE.Group>(null);
  const rightOrbRef = useRef<THREE.Group>(null);
  const streamRef = useRef<THREE.InstancedMesh>(null);
  const shadowVeilRef = useRef<THREE.Mesh>(null);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const streamSeeds = useMemo(
    () =>
      Array.from({ length: STREAM_ORB_COUNT }, (_, idx) => ({
        offset: idx / STREAM_ORB_COUNT,
        dir: idx % 2 === 0 ? 1 : -1,
        arcHeight: 1.5 + (idx % 5) * 0.45,
        zJitter: (Math.sin(idx * 2.3) * 0.6),
        size: 0.07 + (idx % 3) * 0.03,
      })),
    [],
  );

  useFrame((state, rawDelta) => {
    if (!visible) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(rawDelta, 0.05) * 1.6;
    const motion = reducedMotion ? 0.2 : 1;

    // Two distant worlds move closer during 'closeness' (university transfer!)
    const targetHalfDist =
      mood === 'closeness' ? 2.1 : mood === 'messages' ? 4.4 : mood === 'secret' ? 3.5 : 5.6;

    if (leftOrbRef.current && rightOrbRef.current) {
      const nextX = THREE.MathUtils.lerp(Math.abs(leftOrbRef.current.position.x), targetHalfDist, dt);
      const bob = Math.sin(t * 0.9 * motion) * 0.22;
      leftOrbRef.current.position.set(-nextX, 6.2 + bob, -10);
      rightOrbRef.current.position.set(nextX, 6.2 - bob, -10);
    }

    // Glowing chat-message orbs arcing back and forth between Shayan & Melissa
    if (streamRef.current && leftOrbRef.current && rightOrbRef.current) {
      const halfX = Math.abs(leftOrbRef.current.position.x);
      const showStream = mood === 'messages' || mood === 'closeness' || sparkBurstCount > 0;
      const speedMul = mood === 'messages' || mood === 'closeness' ? 0.24 : 0.14;

      for (let i = 0; i < STREAM_ORB_COUNT; i++) {
        const s = streamSeeds[i];
        const rawProgress = (t * speedMul * motion + s.offset) % 1;
        const p = s.dir > 0 ? rawProgress : 1 - rawProgress;
        const x = THREE.MathUtils.lerp(-halfX, halfX, p);
        const arc = Math.sin(p * Math.PI) * s.arcHeight;
        const y = 6.2 + arc;
        const z = -10 + s.zJitter * Math.sin(p * Math.PI);
        const edgeFade = Math.sin(p * Math.PI);
        const scale = showStream ? s.size * (0.4 + edgeFade * 1.15) : 0.001;

        dummy.position.set(x, y, z);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        streamRef.current.setMatrixAt(i, dummy.matrix);
      }
      streamRef.current.instanceMatrix.needsUpdate = true;
    }

    // Subtle veil/mist ring when the unspoken secret enters
    if (shadowVeilRef.current) {
      const mat = shadowVeilRef.current.material as THREE.MeshBasicMaterial;
      const targetOpacity = mood === 'secret' ? 0.28 : 0;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, dt);
      shadowVeilRef.current.rotation.z = t * 0.12 * motion;
    }
  });

  if (!visible) return null;

  return (
    <group>
      {/* Shayan's Light Star (Warm Gold) */}
      <group ref={leftOrbRef} position={[-5.6, 6.2, -10]}>
        <mesh>
          <sphereGeometry args={[0.38, 20, 20]} />
          <meshBasicMaterial color="#ffd58a" toneMapped={false} />
        </mesh>
        <mesh scale={2.4}>
          <sphereGeometry args={[0.38, 16, 16]} />
          <meshBasicMaterial color="#f5b971" transparent opacity={0.18} depthWrite={false} toneMapped={false} />
        </mesh>
        <pointLight color="#ffd58a" intensity={2.4} distance={14} />
      </group>

      {/* Melissa's Light Star (Spring Blossom Rose) */}
      <group ref={rightOrbRef} position={[5.6, 6.2, -10]}>
        <mesh>
          <sphereGeometry args={[0.38, 20, 20]} />
          <meshBasicMaterial color="#f8a7c4" toneMapped={false} />
        </mesh>
        <mesh scale={2.4}>
          <sphereGeometry args={[0.38, 16, 16]} />
          <meshBasicMaterial color="#e88ca7" transparent opacity={0.2} depthWrite={false} toneMapped={false} />
        </mesh>
        <pointLight color="#f8a7c4" intensity={2.4} distance={14} />
      </group>

      {/* Arcing Message Sparks between them */}
      <instancedMesh ref={streamRef} args={[undefined, undefined, STREAM_ORB_COUNT]}>
        <sphereGeometry args={[1, 10, 10]} />
        <meshBasicMaterial color="#ffe4d6" toneMapped={false} />
      </instancedMesh>

      {/* Secret Shadow Veil */}
      <mesh ref={shadowVeilRef} position={[0, 6.2, -9.2]}>
        <ringGeometry args={[1.2, 4.8, 32]} />
        <meshBasicMaterial color="#14182e" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}
