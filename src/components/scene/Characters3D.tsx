import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Act2Phase, ChapterId, Vec3Tuple } from '@/types/game';

interface ShayanAvatarProps {
  positionRef: React.MutableRefObject<Vec3Tuple>;
  rotationYRef: React.MutableRefObject<number>;
  speedRef: React.MutableRefObject<number>;
  chapter: ChapterId;
  act2Phase: Act2Phase;
  visible: boolean;
}

/**
 * Stylized expressive 3D character for Shayan.
 * Supports walk, sprint, checking phone, nervous trembling in prayer, and embracing Melissa.
 */
export function ShayanCharacter({
  positionRef,
  rotationYRef,
  speedRef,
  chapter,
  act2Phase,
  visible,
}: ShayanAvatarProps) {
  const rootRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const phoneRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!rootRef.current || !visible) return;
    const t = state.clock.elapsedTime;
    const speed = speedRef.current;

    const isEmbrace = chapter === 'act2' && act2Phase === 'embrace_cutscene';
    const isTogether = chapter === 'act2' && act2Phase === 'park_together';
    const isPraying = chapter === 'act2' && act2Phase === 'return_and_pray';
    const isPhoneCall = chapter === 'act2' && act2Phase === 'phone_call';
    const isLonelyBench = chapter === 'act3' || chapter === 'act4' || chapter === 'act5';

    if (isEmbrace) {
      rootRef.current.position.lerp(new THREE.Vector3(0, 0, -27.22), 0.08);
      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, Math.PI, 0.1);
    } else if (isTogether) {
      // Sitting peacefully on the park bench beside Melissa
      rootRef.current.position.set(3.25, 0.18, 2.75);
      rootRef.current.rotation.y = -Math.PI / 2;
    } else if (isLonelyBench) {
      // Alone on the bench in rain / mist / letter
      rootRef.current.position.set(3.25, 0.18, 3.15);
      rootRef.current.rotation.y = -Math.PI / 2;
    } else {
      // Interactive player-controlled position
      const shiverX = isPraying ? Math.sin(t * 36) * 0.014 : 0;
      const shiverZ = isPraying ? Math.cos(t * 31) * 0.014 : 0;
      rootRef.current.position.set(
        positionRef.current.x + shiverX,
        positionRef.current.y,
        positionRef.current.z + shiverZ,
      );
      rootRef.current.rotation.y = rotationYRef.current;
    }

    const walkCycle = speed > 0.2 && !isEmbrace && !isTogether && !isLonelyBench ? t * (speed > 5 ? 13 : 8.5) : 0;
    const strideAmp = speed > 0.2 && !isEmbrace && !isTogether && !isLonelyBench ? Math.min(speed / 6.5, 1) * 0.65 : 0;

    if (leftLegRef.current && rightLegRef.current) {
      if (isTogether || isLonelyBench) {
        leftLegRef.current.rotation.x = -1.25;
        rightLegRef.current.rotation.x = -1.25;
      } else {
        leftLegRef.current.rotation.x = Math.sin(walkCycle) * strideAmp;
        rightLegRef.current.rotation.x = -Math.sin(walkCycle) * strideAmp;
      }
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (isEmbrace) {
        // Arms wrapping gently forward in an embrace
        leftArmRef.current.rotation.x = -1.12;
        leftArmRef.current.rotation.z = -0.35;
        rightArmRef.current.rotation.x = -1.12;
        rightArmRef.current.rotation.z = 0.35;
      } else if (isPhoneCall) {
        // Holding phone to ear
        rightArmRef.current.rotation.x = -2.15;
        rightArmRef.current.rotation.z = 0.22;
        leftArmRef.current.rotation.x = -0.15;
        leftArmRef.current.rotation.z = 0;
      } else if (isPraying) {
        // Hands raised slightly near chest, trembling
        leftArmRef.current.rotation.x = -0.75 + Math.sin(t * 24) * 0.03;
        leftArmRef.current.rotation.z = -0.25;
        rightArmRef.current.rotation.x = -0.75 + Math.cos(t * 24) * 0.03;
        rightArmRef.current.rotation.z = 0.25;
      } else {
        leftArmRef.current.rotation.x = -Math.sin(walkCycle) * strideAmp * 0.8;
        leftArmRef.current.rotation.z = 0.08;
        rightArmRef.current.rotation.x = Math.sin(walkCycle) * strideAmp * 0.8;
        rightArmRef.current.rotation.z = -0.08;
      }
    }

    if (headRef.current) {
      headRef.current.rotation.x = isPraying ? -0.18 : isLonelyBench ? 0.16 : Math.sin(t * 1.4) * 0.03;
      headRef.current.rotation.y = isTogether ? -0.22 : 0;
    }

    if (phoneRef.current) {
      phoneRef.current.visible = isPhoneCall || (chapter === 'act2' && act2Phase === 'arrive_park');
    }
  });

  if (!visible) return null;

  return (
    <group ref={rootRef} castShadow>
      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.14, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.095, 0.56, 6, 12]} />
        <meshStandardMaterial color="#1f2538" roughness={0.85} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.14, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.095, 0.56, 6, 12]} />
        <meshStandardMaterial color="#1f2538" roughness={0.85} />
      </mesh>

      {/* Torso / Spring Jacket */}
      <mesh position={[0, 1.06, 0]} castShadow>
        <capsuleGeometry args={[0.24, 0.44, 8, 16]} />
        <meshStandardMaterial color="#2c3e59" roughness={0.72} />
      </mesh>
      {/* Inner cream sweater collar */}
      <mesh position={[0, 1.35, 0.05]}>
        <cylinderGeometry args={[0.13, 0.17, 0.12, 14]} />
        <meshStandardMaterial color="#e8dfd5" roughness={0.8} />
      </mesh>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.31, 1.28, 0]}>
        <mesh position={[0, -0.26, 0]} castShadow>
          <capsuleGeometry args={[0.075, 0.42, 6, 10]} />
          <meshStandardMaterial color="#273750" roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.52, 0]}>
          <sphereGeometry args={[0.068, 10, 10]} />
          <meshStandardMaterial color="#e8be9e" roughness={0.7} />
        </mesh>
      </group>

      {/* Right Arm + Glowing Smartphone */}
      <group ref={rightArmRef} position={[0.31, 1.28, 0]}>
        <mesh position={[0, -0.26, 0]} castShadow>
          <capsuleGeometry args={[0.075, 0.42, 6, 10]} />
          <meshStandardMaterial color="#273750" roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.52, 0]}>
          <sphereGeometry args={[0.068, 10, 10]} />
          <meshStandardMaterial color="#e8be9e" roughness={0.7} />
        </mesh>
        <mesh ref={phoneRef} position={[0, -0.54, 0.08]} visible={false}>
          <boxGeometry args={[0.07, 0.13, 0.015]} />
          <meshStandardMaterial color="#111827" emissive="#93c5fd" emissiveIntensity={1.6} />
        </mesh>
      </group>

      {/* Head & Hair */}
      <group ref={headRef} position={[0, 1.56, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.2, 18, 18]} />
          <meshStandardMaterial color="#ecc3a5" roughness={0.68} />
        </mesh>
        {/* Styled dark hair cap */}
        <mesh position={[0, 0.06, -0.02]} castShadow>
          <sphereGeometry args={[0.212, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
          <meshStandardMaterial color="#19141b" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

interface MelissaAvatarProps {
  chapter: ChapterId;
  act2Phase: Act2Phase;
}

/**
 * Expressive stylized 3D character for Melissa.
 * Appears bathed in radiant golden sunset at the far end of the park corridor during Act II,
 * waves softly, embraces Shayan with warm golden light, and sits with him on the bench.
 */
export function MelissaCharacter({ chapter, act2Phase }: MelissaAvatarProps) {
  const rootRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const auraRef = useRef<THREE.Mesh>(null);

  const visible =
    chapter === 'act2' &&
    (act2Phase === 'run_to_melissa' ||
      act2Phase === 'embrace_cutscene' ||
      act2Phase === 'park_together');

  useFrame((state) => {
    if (!rootRef.current || !visible) return;
    const t = state.clock.elapsedTime;
    const isEmbrace = act2Phase === 'embrace_cutscene';
    const isTogether = act2Phase === 'park_together';

    if (isEmbrace) {
      rootRef.current.position.lerp(new THREE.Vector3(0, 0, -27.72), 0.08);
      rootRef.current.rotation.y = 0; // Facing +Z toward Shayan
    } else if (isTogether) {
      rootRef.current.position.set(3.25, 0.18, 3.55);
      rootRef.current.rotation.y = -Math.PI / 2;
    } else {
      // Standing at the end of the park corridor ("از انتهای راهروی پارک، چهره‌ای را دید...")
      rootRef.current.position.set(0, 0, -28.6);
      rootRef.current.rotation.y = 0;
    }

    if (leftLegRef.current && rightLegRef.current) {
      if (isTogether) {
        leftLegRef.current.rotation.x = -1.25;
        rightLegRef.current.rotation.x = -1.25;
      } else {
        leftLegRef.current.rotation.x = 0;
        rightLegRef.current.rotation.x = 0;
      }
    }

    if (leftArmRef.current && rightArmRef.current) {
      if (isEmbrace) {
        leftArmRef.current.rotation.x = -1.1;
        leftArmRef.current.rotation.z = -0.32;
        rightArmRef.current.rotation.x = -1.1;
        rightArmRef.current.rotation.z = 0.32;
      } else if (act2Phase === 'run_to_melissa') {
        // Gentle inviting wave
        rightArmRef.current.rotation.x = -2.35;
        rightArmRef.current.rotation.z = -0.35 + Math.sin(t * 4.5) * 0.22;
        leftArmRef.current.rotation.x = -0.1;
        leftArmRef.current.rotation.z = 0.1;
      } else {
        leftArmRef.current.rotation.x = -0.2;
        leftArmRef.current.rotation.z = 0.08;
        rightArmRef.current.rotation.x = -0.2;
        rightArmRef.current.rotation.z = -0.08;
      }
    }

    if (auraRef.current) {
      const s = isEmbrace ? 2.4 + Math.sin(t * 2.2) * 0.25 : 1.7 + Math.sin(t * 2.5) * 0.18;
      auraRef.current.scale.set(s, s * 1.4, s);
    }
  });

  if (!visible) return null;

  return (
    <group ref={rootRef} position={[0, 0, -28.6]}>
      {/* Warm golden-rose radiance behind Melissa */}
      <mesh ref={auraRef} position={[0, 1.3, -0.2]}>
        <sphereGeometry args={[0.9, 18, 18]} />
        <meshBasicMaterial
          color="#ffd5a6"
          transparent
          opacity={act2Phase === 'embrace_cutscene' ? 0.26 : 0.18}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        position={[0, 1.8, 0.6]}
        color="#ffd4a8"
        intensity={act2Phase === 'embrace_cutscene' ? 4.5 : 3.2}
        distance={14}
      />

      {/* Legs */}
      <mesh ref={leftLegRef} position={[-0.12, 0.4, 0]} castShadow>
        <capsuleGeometry args={[0.08, 0.52, 6, 12]} />
        <meshStandardMaterial color="#2a2130" roughness={0.85} />
      </mesh>
      <mesh ref={rightLegRef} position={[0.12, 0.4, 0]} castShadow>
        <capsuleGeometry args={[0.08, 0.52, 6, 12]} />
        <meshStandardMaterial color="#2a2130" roughness={0.85} />
      </mesh>

      {/* Flowing Spring Coat / Dress */}
      <mesh position={[0, 0.92, 0]} castShadow>
        <coneGeometry args={[0.34, 0.92, 16]} />
        <meshStandardMaterial color="#b94c6c" roughness={0.68} />
      </mesh>
      <mesh position={[0, 1.12, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.34, 8, 14]} />
        <meshStandardMaterial color="#c95b7a" roughness={0.65} />
      </mesh>
      {/* Cream spring scarf */}
      <mesh position={[0, 1.33, 0.03]}>
        <torusGeometry args={[0.14, 0.05, 8, 18]} />
        <meshStandardMaterial color="#fceee7" roughness={0.8} />
      </mesh>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.25, 1.24, 0]}>
        <mesh position={[0, -0.23, 0]} castShadow>
          <capsuleGeometry args={[0.064, 0.38, 6, 10]} />
          <meshStandardMaterial color="#c95b7a" roughness={0.68} />
        </mesh>
        <mesh position={[0, -0.46, 0]}>
          <sphereGeometry args={[0.058, 10, 10]} />
          <meshStandardMaterial color="#f2cbb0" roughness={0.68} />
        </mesh>
      </group>

      {/* Right Arm */}
      <group ref={rightArmRef} position={[0.25, 1.24, 0]}>
        <mesh position={[0, -0.23, 0]} castShadow>
          <capsuleGeometry args={[0.064, 0.38, 6, 10]} />
          <meshStandardMaterial color="#c95b7a" roughness={0.68} />
        </mesh>
        <mesh position={[0, -0.46, 0]}>
          <sphereGeometry args={[0.058, 10, 10]} />
          <meshStandardMaterial color="#f2cbb0" roughness={0.68} />
        </mesh>
      </group>

      {/* Head & Long Flowing Hair */}
      <group position={[0, 1.5, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.185, 18, 18]} />
          <meshStandardMaterial color="#f3ceb4" roughness={0.65} />
        </mesh>
        {/* Hair top */}
        <mesh position={[0, 0.04, -0.03]} castShadow>
          <sphereGeometry args={[0.198, 16, 14]} />
          <meshStandardMaterial color="#2a1b18" roughness={0.85} />
        </mesh>
        {/* Flowing back hair */}
        <mesh position={[0, -0.22, -0.14]} castShadow>
          <capsuleGeometry args={[0.14, 0.36, 8, 12]} />
          <meshStandardMaterial color="#2a1b18" roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}
