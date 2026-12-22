import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { Act2Phase, ChapterId, MusicChoiceId } from '@/types/game';

interface AtmosphereControllerProps {
  chapter: ChapterId;
  act1Mood?: string;
  act2Phase: Act2Phase;
  selectedMusic: MusicChoiceId | null;
}

interface MoodPalette {
  bg: string;
  fog: string;
  fogNear: number;
  fogFar: number;
  ambientColor: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  sunPos: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  skyTop: string;
  skyHorizon: string;
  starOpacity: number;
  orbColor: string;
  orbPos: [number, number, number];
  orbScale: number;
}

function getTargetPalette(
  chapter: ChapterId,
  act1Mood: string | undefined,
  act2Phase: Act2Phase,
  selectedMusic: MusicChoiceId | null,
): MoodPalette {
  // Post-Story Dual-Music 3D Themes (also applies during Free-Roam if a song is active!)
  if (
    chapter === 'music_choice' ||
    (chapter === 'freeroam' && selectedMusic !== null)
  ) {
    if (selectedMusic === 'indigo_night') {
      return {
        bg: '#090d24',
        fog: '#11183b',
        fogNear: 12,
        fogFar: 62,
        ambientColor: '#6d7fd6',
        ambientIntensity: 0.42,
        sunColor: '#98aef7',
        sunIntensity: 0.72,
        sunPos: [-12, 24, -18],
        hemiSky: '#222d6b',
        hemiGround: '#090d1f',
        hemiIntensity: 0.48,
        skyTop: '#06081a',
        skyHorizon: '#232c66',
        starOpacity: 0.6,
        orbColor: '#c7d6ff',
        orbPos: [-10, 24, -54],
        orbScale: 2.9,
      };
    }
    if (selectedMusic === 'up') {
      return {
        bg: '#4e8bc2',
        fog: '#7bbbe8',
        fogNear: 22,
        fogFar: 98,
        ambientColor: '#d9f0ff',
        ambientIntensity: 0.85,
        sunColor: '#ffebc2',
        sunIntensity: 2.05,
        sunPos: [10, 22, -32],
        hemiSky: '#87cefa',
        hemiGround: '#3e536b',
        hemiIntensity: 0.9,
        skyTop: '#2466a8',
        skyHorizon: '#bae6fd',
        starOpacity: 0.12,
        orbColor: '#fff5d6',
        orbPos: [8, 19, -56],
        orbScale: 4.8,
      };
    }
    // Awaiting choice: serene indigo-rose twilight over corridor
    return {
      bg: '#161430',
      fog: '#26204a',
      fogNear: 18,
      fogFar: 86,
      ambientColor: '#a6a1de',
      ambientIntensity: 0.56,
      sunColor: '#ffd4b8',
      sunIntensity: 1.05,
      sunPos: [0, 18, -36],
      hemiSky: '#3b4280',
      hemiGround: '#1a1429',
      hemiIntensity: 0.62,
      skyTop: '#0c0e26',
      skyHorizon: '#463870',
      starOpacity: 0.75,
      orbColor: '#e6e8ff',
      orbPos: [0, 16, -56],
      orbScale: 3.9,
    };
  }

  if (chapter === 'intro') {
    return {
      bg: '#0b0818',
      fog: '#120d26',
      fogNear: 20,
      fogFar: 90,
      ambientColor: '#6d5ea8',
      ambientIntensity: 0.45,
      sunColor: '#c9b6ff',
      sunIntensity: 0.8,
      sunPos: [15, 28, -22],
      hemiSky: '#2e2459',
      hemiGround: '#120c1e',
      hemiIntensity: 0.55,
      skyTop: '#080614',
      skyHorizon: '#23163d',
      starOpacity: 1,
      orbColor: '#f5ebff',
      orbPos: [16, 26, -54],
      orbScale: 3.1,
    };
  }

  if (chapter === 'act1') {
    if (act1Mood === 'secret') {
      return {
        bg: '#0b0a17',
        fog: '#141126',
        fogNear: 15,
        fogFar: 74,
        ambientColor: '#56648b',
        ambientIntensity: 0.36,
        sunColor: '#9eb6db',
        sunIntensity: 0.65,
        sunPos: [-12, 24, -20],
        hemiSky: '#1c243d',
        hemiGround: '#0d0c16',
        hemiIntensity: 0.4,
        skyTop: '#070914',
        skyHorizon: '#1c1d36',
        starOpacity: 0.78,
        orbColor: '#d7e3ff',
        orbPos: [12, 24, -52],
        orbScale: 2.6,
      };
    }
    if (act1Mood === 'closeness') {
      return {
        bg: '#160d24',
        fog: '#291538',
        fogNear: 18,
        fogFar: 86,
        ambientColor: '#c48cb3',
        ambientIntensity: 0.52,
        sunColor: '#f7c59f',
        sunIntensity: 0.95,
        sunPos: [10, 22, -28],
        hemiSky: '#4a2459',
        hemiGround: '#1b1124',
        hemiIntensity: 0.6,
        skyTop: '#100820',
        skyHorizon: '#422048',
        starOpacity: 0.9,
        orbColor: '#ffe7d4',
        orbPos: [12, 22, -52],
        orbScale: 3.3,
      };
    }
    return {
      bg: '#0f0a1f',
      fog: '#1c1333',
      fogNear: 18,
      fogFar: 88,
      ambientColor: '#8d74bd',
      ambientIntensity: 0.48,
      sunColor: '#e8b9d5',
      sunIntensity: 0.85,
      sunPos: [14, 26, -24],
      hemiSky: '#37235c',
      hemiGround: '#140d20',
      hemiIntensity: 0.58,
      skyTop: '#090617',
      skyHorizon: '#2f1947',
      starOpacity: 0.95,
      orbColor: '#fff1f5',
      orbPos: [14, 25, -52],
      orbScale: 3.0,
    };
  }

  if (chapter === 'act2') {
    if (act2Phase === 'arrive_park' || act2Phase === 'search_shops') {
      return {
        bg: '#f2b88f',
        fog: '#e7a98a',
        fogNear: 26,
        fogFar: 98,
        ambientColor: '#ffdcb8',
        ambientIntensity: 0.82,
        sunColor: '#fff0cc',
        sunIntensity: 2.15,
        sunPos: [18, 30, -18],
        hemiSky: '#98c7ea',
        hemiGround: '#594238',
        hemiIntensity: 0.88,
        skyTop: '#4e84c4',
        skyHorizon: '#f8cba6',
        starOpacity: 0,
        orbColor: '#fff4d1',
        orbPos: [14, 24, -56],
        orbScale: 4.1,
      };
    }
    if (act2Phase === 'return_and_pray' || act2Phase === 'phone_call') {
      return {
        bg: '#c87366',
        fog: '#b66968',
        fogNear: 22,
        fogFar: 88,
        ambientColor: '#f3b19c',
        ambientIntensity: 0.68,
        sunColor: '#ffbe7d',
        sunIntensity: 1.85,
        sunPos: [4, 16, -34],
        hemiSky: '#7e5a8c',
        hemiGround: '#3e242a',
        hemiIntensity: 0.72,
        skyTop: '#312b5e',
        skyHorizon: '#e88b72',
        starOpacity: 0.15,
        orbColor: '#ffd18c',
        orbPos: [2, 13, -58],
        orbScale: 4.8,
      };
    }
    if (act2Phase === 'run_to_melissa' || act2Phase === 'embrace_cutscene') {
      return {
        bg: '#d97a6c',
        fog: '#d18276',
        fogNear: 20,
        fogFar: 92,
        ambientColor: '#ffc8a8',
        ambientIntensity: 0.85,
        sunColor: '#ffd28e',
        sunIntensity: 2.45,
        sunPos: [0, 12, -40],
        hemiSky: '#b06488',
        hemiGround: '#4a262d',
        hemiIntensity: 0.82,
        skyTop: '#412354',
        skyHorizon: '#f8a57d',
        starOpacity: 0.2,
        orbColor: '#ffe0a3',
        orbPos: [0, 9.5, -56],
        orbScale: 5.8,
      };
    }
    return {
      bg: '#2c1936',
      fog: '#3d2244',
      fogNear: 18,
      fogFar: 84,
      ambientColor: '#df9db5',
      ambientIntensity: 0.6,
      sunColor: '#ffbc8c',
      sunIntensity: 1.35,
      sunPos: [-6, 12, -32],
      hemiSky: '#5c3163',
      hemiGround: '#241422',
      hemiIntensity: 0.62,
      skyTop: '#1a102b',
      skyHorizon: '#8a4463',
      starOpacity: 0.65,
      orbColor: '#ffd6b0',
      orbPos: [-4, 11, -56],
      orbScale: 4.2,
    };
  }

  if (chapter === 'act3') {
    return {
      bg: '#0a0f1d',
      fog: '#0f1629',
      fogNear: 12,
      fogFar: 60,
      ambientColor: '#5a739c',
      ambientIntensity: 0.34,
      sunColor: '#7ea2d6',
      sunIntensity: 0.55,
      sunPos: [-14, 24, -10],
      hemiSky: '#1b2c4c',
      hemiGround: '#0a0d14',
      hemiIntensity: 0.35,
      skyTop: '#060913',
      skyHorizon: '#162138',
      starOpacity: 0.25,
      orbColor: '#a6c0e6',
      orbPos: [-16, 26, -54],
      orbScale: 2.2,
    };
  }

  if (chapter === 'act4') {
    return {
      bg: '#141226',
      fog: '#211c3a',
      fogNear: 14,
      fogFar: 70,
      ambientColor: '#9180ba',
      ambientIntensity: 0.45,
      sunColor: '#eab38c',
      sunIntensity: 0.78,
      sunPos: [8, 16, -24],
      hemiSky: '#2f2957',
      hemiGround: '#17111f',
      hemiIntensity: 0.48,
      skyTop: '#0d0b1c',
      skyHorizon: '#35274f',
      starOpacity: 0.68,
      orbColor: '#f5cfa3',
      orbPos: [10, 17, -56],
      orbScale: 3.1,
    };
  }

  if (chapter === 'act5') {
    return {
      bg: '#180c1c',
      fog: '#28132b',
      fogNear: 16,
      fogFar: 78,
      ambientColor: '#cf8ca8',
      ambientIntensity: 0.52,
      sunColor: '#f5c094',
      sunIntensity: 0.95,
      sunPos: [4, 15, -30],
      hemiSky: '#4e2046',
      hemiGround: '#1a0c16',
      hemiIntensity: 0.55,
      skyTop: '#120718',
      skyHorizon: '#56213e',
      starOpacity: 0.85,
      orbColor: '#ffd4b8',
      orbPos: [5, 16, -56],
      orbScale: 3.8,
    };
  }

  // act6 & default freeroam
  return {
    bg: '#4b2d4c',
    fog: '#784863',
    fogNear: 20,
    fogFar: 94,
    ambientColor: '#ffd1bc',
    ambientIntensity: 0.74,
    sunColor: '#ffd89e',
    sunIntensity: 1.95,
    sunPos: [0, 14, -38],
    hemiSky: '#9d6b94',
    hemiGround: '#3b2430',
    hemiIntensity: 0.78,
    skyTop: '#262354',
    skyHorizon: '#f2a490',
    starOpacity: 0.35,
    orbColor: '#ffe3b3',
    orbPos: [0, 11.5, -56],
    orbScale: 5.2,
  };
}

export function AtmosphereController({
  chapter,
  act1Mood,
  act2Phase,
  selectedMusic,
}: AtmosphereControllerProps) {
  const { scene } = useThree();
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const orbRef = useRef<THREE.Mesh>(null);
  const orbMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const skyUniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color('#080614') },
      uHorizonColor: { value: new THREE.Color('#23163d') },
    }),
    [],
  );

  const tmpColor = useMemo(() => new THREE.Color(), []);
  const tmpVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05) * 1.8;
    const p = getTargetPalette(chapter, act1Mood, act2Phase, selectedMusic);

    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(tmpColor.set(p.bg), dt);
    } else {
      scene.background = new THREE.Color(p.bg);
    }

    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(tmpColor.set(p.fog), dt);
      scene.fog.near = THREE.MathUtils.lerp(scene.fog.near, p.fogNear, dt);
      scene.fog.far = THREE.MathUtils.lerp(scene.fog.far, p.fogFar, dt);
    }

    skyUniforms.uTopColor.value.lerp(tmpColor.set(p.skyTop), dt);
    skyUniforms.uHorizonColor.value.lerp(tmpColor.set(p.skyHorizon), dt);

    if (ambientRef.current) {
      ambientRef.current.color.lerp(tmpColor.set(p.ambientColor), dt);
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        p.ambientIntensity,
        dt,
      );
    }

    if (sunRef.current) {
      sunRef.current.color.lerp(tmpColor.set(p.sunColor), dt);
      sunRef.current.intensity = THREE.MathUtils.lerp(sunRef.current.intensity, p.sunIntensity, dt);
      sunRef.current.position.lerp(tmpVec.set(...p.sunPos), dt);
    }

    if (hemiRef.current) {
      hemiRef.current.color.lerp(tmpColor.set(p.hemiSky), dt);
      hemiRef.current.groundColor.lerp(tmpColor.set(p.hemiGround), dt);
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        hemiRef.current.intensity,
        p.hemiIntensity,
        dt,
      );
    }

    if (orbRef.current && orbMatRef.current) {
      orbRef.current.position.lerp(tmpVec.set(...p.orbPos), dt);
      const s = THREE.MathUtils.lerp(orbRef.current.scale.x, p.orbScale, dt);
      orbRef.current.scale.set(s, s, s);
      orbMatRef.current.color.lerp(tmpColor.set(p.orbColor), dt);
    }
  });

  const paletteNow = getTargetPalette(chapter, act1Mood, act2Phase, selectedMusic);
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <>
      <fog attach="fog" args={['#120d26', 20, 90]} />
      <ambientLight ref={ambientRef} intensity={0.5} color="#8d74bd" />
      <hemisphereLight ref={hemiRef} args={['#37235c', '#140d20', 0.55]} />
      <directionalLight
        ref={sunRef}
        position={[14, 26, -24]}
        intensity={1.1}
        castShadow
        shadow-mapSize={isMobile ? [512, 512] : [1024, 1024]}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
        shadow-camera-near={1}
        shadow-camera-far={95}
        shadow-bias={-0.0005}
      />

      {/* Gradient Sky Dome */}
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[120, 32, 24]} />
        <shaderMaterial
          side={THREE.BackSide}
          depthWrite={false}
          uniforms={skyUniforms}
          vertexShader={`
            varying vec3 vWorldPosition;
            void main() {
              vec4 worldPosition = modelMatrix * vec4(position, 1.0);
              vWorldPosition = worldPosition.xyz;
              gl_Position = projectionMatrix * viewMatrix * worldPosition;
            }
          `}
          fragmentShader={`
            uniform vec3 uTopColor;
            uniform vec3 uHorizonColor;
            varying vec3 vWorldPosition;
            void main() {
              float h = normalize(vWorldPosition).y;
              float factor = pow(clamp(h * 1.35 + 0.12, 0.0, 1.0), 0.72);
              vec3 col = mix(uHorizonColor, uTopColor, factor);
              gl_FragColor = vec4(col, 1.0);
            }
          `}
        />
      </mesh>

      {/* Sun / Spring Moon Orb */}
      <mesh ref={orbRef} position={[14, 25, -52]}>
        <sphereGeometry args={[1, 24, 24]} />
        <meshBasicMaterial ref={orbMatRef} color="#fff1f5" toneMapped={false} />
      </mesh>

      <mesh position={paletteNow.orbPos} scale={paletteNow.orbScale * 2.1}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial
          color={paletteNow.orbColor}
          transparent
          opacity={0.14}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {paletteNow.starOpacity > 0.05 && (
        <Stars
          radius={78}
          depth={34}
          count={isMobile ? 650 : 1200}
          factor={3.2}
          saturation={0.3}
          fade
          speed={0.35}
        />
      )}
    </>
  );
}
