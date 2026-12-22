import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Toaster, toast } from 'sonner';
import { ACT1_BEATS, CHAPTERS, STORY_HEADER } from '@/data/storyContent';
import type {
  Act2Phase,
  ChapterId,
  InteractableTarget,
  MusicChoiceId,
  ShopId,
  Vec3Tuple,
} from '@/types/game';
import { audioEngine } from '@/lib/audioEngine';
import { TopHUD } from '@/components/ui/TopHUD';
import { ChapterMenuDialog } from '@/components/ui/ChapterMenuDialog';
import { TypewriterOpening } from '@/components/ui/TypewriterOpening';
import { Act2GameHUD } from '@/components/ui/Act2GameHUD';
import { StoryActReader } from '@/components/ui/StoryActReader';
import { MusicChoiceShowcase } from '@/components/ui/MusicChoiceShowcase';
import { FreeRoamHUD } from '@/components/ui/FreeRoamHUD';

// Lazy-load the entire Three.js / React Three Fiber 3D world asynchronously so the opening
// title paints instantly (~80 KB gzipped initial load) without waiting for WebGL chunks!
const WorldCanvas = lazy(() => import('@/components/scene/WorldCanvas'));

const SHOP_MESSAGES: Record<ShopId, string> = {
  flower_shop: 'گل‌فروشی بهار بسته بود... هیچ شاخه گلی پشت ویترین نبود.',
  corner_cafe: 'کافه کتاب باران هم چیزی که شایان دنبالش بود نداشت...',
  park_kiosk: 'دکه گل کنار پارک هم تعطیل بود.',
};

const MUSIC_TRACKS: Record<MusicChoiceId, { src: string; title: string }> = {
  indigo_night: {
    src: './audio/indigo-night.mp3',
    title: 'Indigo Night — تم باران',
  },
  up: {
    src: './audio/up-married-life.mp3',
    title: 'UP — قلب آبی 🩵',
  },
};

function buildRouteThroughGate(from: Vec3Tuple, to: Vec3Tuple): Vec3Tuple[] {
  const fromInPark = from.z < 18.2;
  const fromInStreet = from.z > 19.0;
  const toInPark = to.z < 18.2;
  const toInStreet = to.z > 19.0;

  if (fromInPark && toInStreet) {
    return [
      { x: 0, y: 0, z: 17.2 },
      { x: 0, y: 0, z: 20.5 },
      { ...to },
    ];
  }
  if (fromInStreet && toInPark) {
    return [
      { x: 0, y: 0, z: 20.5 },
      { x: 0, y: 0, z: 17.0 },
      { ...to },
    ];
  }
  return [{ ...to }];
}

export function App() {
  const [chapter, setChapter] = useState<ChapterId>('intro');
  const [act1BeatIndex, setAct1BeatIndex] = useState(0);
  const [sparkBurstCount, setSparkBurstCount] = useState(0);
  const [mount3D, setMount3D] = useState(false);

  // Act II Interactive 3D Game State
  const [act2Phase, setAct2Phase] = useState<Act2Phase>('arrive_park');
  const [visitedShops, setVisitedShops] = useState<ShopId[]>([]);
  const [showSmsOverlay, setShowSmsOverlay] = useState(false);
  const [prayerProgress, setPrayerProgress] = useState(0);
  const [distanceToMelissa, setDistanceToMelissa] = useState(30);
  const [nearestInteractable, setNearestInteractable] = useState<InteractableTarget | null>(null);
  const [clickWaypoints, setClickWaypoints] = useState<Vec3Tuple[]>([]);
  const [pendingInteractId, setPendingInteractId] = useState<string | null>(null);

  // Post-Story Dual-Music Choice & MP3 Player State
  const [selectedMusic, setSelectedMusic] = useState<MusicChoiceId | null>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [musicTime, setMusicTime] = useState(0);
  const [musicDuration, setMusicDuration] = useState(0);
  const audioElRef = useRef<HTMLAudioElement>(null);

  // Global UI & Accessibility Preferences
  const [menuOpen, setMenuOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // High-frequency 3D refs (plain JS tuples — zero Three.js dependency in main bundle!)
  const playerPosRef = useRef<Vec3Tuple>({ x: 0, y: 0, z: 10.5 });
  const playerRotYRef = useRef(Math.PI);
  const playerSpeedRef = useRef(0);
  const cameraYawRef = useRef(0);
  const joystickRef = useRef({ x: 0, y: 0, sprint: false });
  const transitionVeilRef = useRef<HTMLDivElement>(null);

  // Defer mounting the 3D engine slightly past first paint so the Intro screen opens instantaneously
  useEffect(() => {
    const timer = window.setTimeout(() => setMount3D(true), 220);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const meta = CHAPTERS.find((c) => c.id === chapter);
    if (meta) {
      document.title = `${meta.actLabel}: ${meta.title} | ${STORY_HEADER.subtitle}`;
    } else {
      document.title = `پارک طلوع (حالت آزاد سه‌بعدی) | ${STORY_HEADER.subtitle}`;
    }
    audioEngine.setChapterMood(chapter, selectedMusic);
  }, [chapter, selectedMusic]);

  useEffect(() => {
    if (chapter !== 'act2' || act2Phase !== 'return_and_pray') {
      audioEngine.stopHeartbeatLoop();
    }
    if (chapter !== 'act2' || act2Phase !== 'phone_call') {
      audioEngine.stopPhoneRing();
    }
  }, [chapter, act2Phase]);

  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.muted = muted;
    }
  }, [muted]);

  useEffect(() => {
    audioEngine.setExternalMusicState(isMusicPlaying, selectedMusic);
  }, [isMusicPlaying, selectedMusic]);

  useEffect(() => {
    return () => audioEngine.dispose();
  }, []);

  const stopExternalMusic = useCallback(() => {
    const el = audioElRef.current;
    if (el) {
      el.pause();
    }
    setIsMusicPlaying(false);
    audioEngine.setExternalMusicState(false, selectedMusic);
  }, [selectedMusic]);

  const handleSelectMusic = useCallback(
    (choice: MusicChoiceId) => {
      audioEngine.unlock();
      const el = audioElRef.current;
      if (!el) return;

      if (selectedMusic === choice) {
        if (el.paused) {
          void el.play().catch(() => {});
          setIsMusicPlaying(true);
        } else {
          el.pause();
          setIsMusicPlaying(false);
        }
        return;
      }

      setSelectedMusic(choice);
      audioEngine.setChapterMood(chapter, choice);
      audioEngine.setExternalMusicState(true, choice);
      el.src = MUSIC_TRACKS[choice].src;
      el.currentTime = 0;
      el.volume = 0.85;
      el.muted = muted;
      void el
        .play()
        .then(() => {
          setIsMusicPlaying(true);
          toast.success(`در حال پخش: ${MUSIC_TRACKS[choice].title}`);
        })
        .catch(() => {
          setIsMusicPlaying(false);
        });
    },
    [chapter, muted, selectedMusic],
  );

  const handleToggleMusicPlay = useCallback(() => {
    const el = audioElRef.current;
    if (!el || !selectedMusic) return;
    if (el.paused) {
      audioEngine.unlock();
      void el.play().catch(() => {});
      setIsMusicPlaying(true);
    } else {
      el.pause();
      setIsMusicPlaying(false);
    }
  }, [selectedMusic]);

  const handleSeekMusic = useCallback((time: number) => {
    const el = audioElRef.current;
    if (!el) return;
    el.currentTime = time;
    setMusicTime(time);
  }, []);

  const animateChapterVeil = useCallback(() => {
    if (reducedMotion || !transitionVeilRef.current) return;
    gsap.fromTo(
      transitionVeilRef.current,
      { opacity: 0.72 },
      { opacity: 0, duration: 0.85, ease: 'power2.out' },
    );
  }, [reducedMotion]);

  const clearWaypoints = useCallback(() => {
    setClickWaypoints([]);
    setPendingInteractId(null);
  }, []);

  const shiftWaypoint = useCallback(() => {
    setClickWaypoints((prev) => prev.slice(1));
  }, []);

  const resetAct2 = useCallback(() => {
    playerPosRef.current = { x: 0, y: 0, z: 10.5 };
    playerRotYRef.current = Math.PI;
    cameraYawRef.current = 0;
    playerSpeedRef.current = 0;
    setAct2Phase('arrive_park');
    setVisitedShops([]);
    setShowSmsOverlay(false);
    setPrayerProgress(0);
    setDistanceToMelissa(30);
    setNearestInteractable(null);
    setClickWaypoints([]);
    setPendingInteractId(null);
  }, []);

  const goToChapter = useCallback(
    (next: ChapterId) => {
      audioEngine.unlock();
      setMount3D(true);
      animateChapterVeil();
      clearWaypoints();
      setNearestInteractable(null);

      if (next !== 'music_choice' && next !== 'freeroam') {
        stopExternalMusic();
      }

      if (next === 'act1') {
        setAct1BeatIndex(0);
      } else if (next === 'act2') {
        resetAct2();
      } else if (next === 'freeroam') {
        playerPosRef.current = { x: 0, y: 0, z: 6 };
        playerRotYRef.current = Math.PI;
        cameraYawRef.current = 0;
      }
      setChapter(next);
    },
    [animateChapterVeil, clearWaypoints, resetAct2, stopExternalMusic],
  );

  const interactables = useMemo<InteractableTarget[]>(() => {
    if (chapter !== 'act2') return [];
    return [
      {
        id: 'bench',
        label: 'بررسی پیام ملیسا کنار نیمکت',
        position: [3.0, 0, 3.1],
        radius: 3.1,
        active: act2Phase === 'arrive_park' && !showSmsOverlay,
        kind: 'bench',
      },
      {
        id: 'flower_shop',
        label: 'بررسی گل‌فروشی بهار',
        position: [-9.5, 0, 23.0],
        radius: 3.5,
        active: act2Phase === 'search_shops' && !visitedShops.includes('flower_shop'),
        kind: 'shop',
      },
      {
        id: 'corner_cafe',
        label: 'پرس‌وجو از کافه کتاب باران',
        position: [0.5, 0, 23.0],
        radius: 3.5,
        active: act2Phase === 'search_shops' && !visitedShops.includes('corner_cafe'),
        kind: 'shop',
      },
      {
        id: 'park_kiosk',
        label: 'بررسی دکه گل کنار پارک',
        position: [10.5, 0, 23.0],
        radius: 3.5,
        active: act2Phase === 'search_shops' && !visitedShops.includes('park_kiosk'),
        kind: 'shop',
      },
      {
        id: 'pray_spot',
        label: 'بازگشت به مرکز پارک و دعا کردن',
        position: [0, 0, 1.5],
        radius: 3.2,
        active: act2Phase === 'return_and_pray',
        kind: 'pray',
      },
      {
        id: 'melissa',
        label: 'ملیسا (بدو به سمتش!)',
        position: [0, 0, -28.6],
        radius: 3.2,
        active: act2Phase === 'run_to_melissa',
        kind: 'melissa',
      },
    ];
  }, [chapter, act2Phase, visitedShops, showSmsOverlay]);

  const handleTriggerInteract = useCallback(
    (target: InteractableTarget) => {
      audioEngine.unlock();
      if (target.kind === 'bench' && act2Phase === 'arrive_park') {
        audioEngine.playMessageChime();
        setShowSmsOverlay(true);
        return;
      }

      if (target.kind === 'shop' && act2Phase === 'search_shops') {
        const shopId = target.id as ShopId;
        if (visitedShops.includes(shopId)) return;

        const nextVisited = [...visitedShops, shopId];
        setVisitedShops(nextVisited);
        audioEngine.playMessageChime();
        toast(SHOP_MESSAGES[shopId]);

        if (nextVisited.length >= 3) {
          window.setTimeout(() => {
            toast.info('تمام شهر را گشت، اما چیزی پیدا نکرد... به پارک برگرد.');
            setAct2Phase('return_and_pray');
          }, 900);
        }
        return;
      }

      if (target.kind === 'pray' && act2Phase === 'return_and_pray') {
        audioEngine.startHeartbeatLoop();
        return;
      }

      if (target.kind === 'melissa' && act2Phase === 'run_to_melissa') {
        setPendingInteractId(null);
        setClickWaypoints([{ x: 0, y: 0, z: -28.2 }]);
      }
    },
    [act2Phase, visitedShops],
  );

  const handleSelectInteractable = useCallback(
    (target: InteractableTarget) => {
      audioEngine.unlock();
      const d = Math.hypot(
        playerPosRef.current.x - target.position[0],
        playerPosRef.current.z - target.position[2],
      );
      if (d <= target.radius + 0.8 && target.kind !== 'melissa') {
        clearWaypoints();
        handleTriggerInteract(target);
        return;
      }

      const route = buildRouteThroughGate(playerPosRef.current, {
        x: target.position[0],
        y: target.position[1],
        z: target.position[2],
      });
      setClickWaypoints(route);
      setPendingInteractId(target.id);
    },
    [clearWaypoints, handleTriggerInteract],
  );

  const handleAutoGuideToObjective = useCallback(() => {
    const activeTarget = interactables.find((i) => i.active);
    if (!activeTarget) return;
    handleSelectInteractable(activeTarget);
  }, [interactables, handleSelectInteractable]);

  const handleGroundClick = useCallback((pt: Vec3Tuple) => {
    audioEngine.unlock();
    setPendingInteractId(null);
    setClickWaypoints(buildRouteThroughGate(playerPosRef.current, pt));
  }, []);

  const handleDismissSmsAndSearchShops = useCallback(() => {
    setShowSmsOverlay(false);
    setAct2Phase('search_shops');
    toast('از دروازه جنوبی پارک خارج شو و خیابان را بگرد.');
  }, []);

  const handlePrayStep = useCallback(() => {
    setPrayerProgress((prev) => {
      const next = Math.min(100, prev + 34);
      if (next >= 100) {
        audioEngine.stopHeartbeatLoop();
        window.setTimeout(() => {
          setAct2Phase('phone_call');
          audioEngine.startPhoneRing();
          toast.success('تلفن شایان زنگ می‌خورد: ملیسا!');
        }, 420);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (
      chapter === 'act2' &&
      act2Phase === 'return_and_pray' &&
      nearestInteractable?.kind === 'pray'
    ) {
      audioEngine.startHeartbeatLoop();
    } else {
      audioEngine.stopHeartbeatLoop();
    }
  }, [chapter, act2Phase, nearestInteractable]);

  const handleLookDownCorridorForMelissa = useCallback(() => {
    audioEngine.stopPhoneRing();
    audioEngine.playMessageChime();
    playerPosRef.current = { x: 0, y: 0, z: 1.5 };
    playerRotYRef.current = Math.PI;
    cameraYawRef.current = 0;
    setDistanceToMelissa(30);
    setAct2Phase('run_to_melissa');
    toast.success('ملیسا در انتهای راهروی پارک ایستاده است! بدو به سمتش!');
  }, []);

  const handleReachMelissa = useCallback(() => {
    audioEngine.playEmbraceChord();
    setAct2Phase('embrace_cutscene');
    toast.success('بالاخره فاصله‌ها تمام شدند...');
  }, []);

  const act1Mood = ACT1_BEATS[act1BeatIndex]?.mood ?? 'night';

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden select-none">
      {/* Instant Lightweight CSS Starry Spring Sky visible at 0ms while 3D streams in */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,#291642_0%,#120a21_52%,#080510_100%)]"
      />

      {/* Global HTML5 Audio Element for Real Epilogue MP3 Tracks */}
      <audio
        ref={audioElRef}
        loop
        preload="none"
        onTimeUpdate={(e) => setMusicTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setMusicDuration(e.currentTarget.duration)}
        onPlay={() => setIsMusicPlaying(true)}
        onPause={() => setIsMusicPlaying(false)}
      />

      {/* Async Lazy-Loaded 3D World */}
      {mount3D && (
        <Suspense
          fallback={
            chapter === 'act2' || chapter === 'freeroam' ? (
              <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
                <div className="hud-pill rounded-full px-5 py-2.5 text-xs font-medium text-amber-100">
                  در حال آماده‌سازی دنیای سه‌بعدی پارک...
                </div>
              </div>
            ) : null
          }
        >
          <WorldCanvas
            chapter={chapter}
            act1Mood={act1Mood}
            act2Phase={act2Phase}
            selectedMusic={selectedMusic}
            sparkBurstCount={sparkBurstCount}
            visitedShops={visitedShops}
            interactables={interactables}
            playerPosRef={playerPosRef}
            playerRotYRef={playerRotYRef}
            playerSpeedRef={playerSpeedRef}
            cameraYawRef={cameraYawRef}
            joystickRef={joystickRef}
            clickWaypoints={clickWaypoints}
            pendingInteractId={pendingInteractId}
            onGroundClick={handleGroundClick}
            onShiftWaypoint={shiftWaypoint}
            onClearWaypoints={clearWaypoints}
            onSelectInteractable={handleSelectInteractable}
            onNearestInteractableChange={setNearestInteractable}
            onTriggerInteract={handleTriggerInteract}
            onReachMelissa={handleReachMelissa}
            onDistanceToMelissa={setDistanceToMelissa}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      )}

      {/* GSAP Smooth Chapter Cross-Fade Veil */}
      <div
        ref={transitionVeilRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 bg-[#0b0812] opacity-0"
      />

      {/* Persistent Minimal Top HUD */}
      <TopHUD
        chapter={chapter}
        muted={muted}
        reducedMotion={reducedMotion}
        onToggleMute={() => setMuted(audioEngine.toggleMute())}
        onToggleReducedMotion={() => setReducedMotion((r) => !r)}
        onOpenChapterMenu={() => setMenuOpen(true)}
        onJumpToChapter={goToChapter}
      />

      {/* Chapter UI Layers */}
      {(chapter === 'intro' || chapter === 'act1') && (
        <TypewriterOpening
          mode={chapter}
          act1BeatIndex={act1BeatIndex}
          reducedMotion={reducedMotion}
          onStartStory={() => {
            setSparkBurstCount((c) => c + 1);
            goToChapter('act1');
          }}
          onAct1BeatChange={setAct1BeatIndex}
          onProceedToAct2={() => goToChapter('act2')}
        />
      )}

      {chapter === 'act2' && (
        <Act2GameHUD
          phase={act2Phase}
          visitedShops={visitedShops}
          nearestInteractable={nearestInteractable}
          distanceToMelissa={distanceToMelissa}
          prayerProgress={prayerProgress}
          showSmsOverlay={showSmsOverlay}
          joystickRef={joystickRef}
          onTriggerInteract={handleTriggerInteract}
          onAutoGuideToObjective={handleAutoGuideToObjective}
          onDismissSmsAndSearchShops={handleDismissSmsAndSearchShops}
          onPrayStep={handlePrayStep}
          onAnswerPhoneCall={() => {
            audioEngine.stopPhoneRing();
          }}
          onLookDownCorridorForMelissa={handleLookDownCorridorForMelissa}
          onAdvanceFromEmbrace={() => {
            audioEngine.playMessageChime();
            setAct2Phase('park_together');
          }}
          onProceedToAct3={() => goToChapter('act3')}
        />
      )}

      {(chapter === 'act3' ||
        chapter === 'act4' ||
        chapter === 'act5' ||
        chapter === 'act6') && (
        <StoryActReader chapter={chapter} onGoToChapter={goToChapter} />
      )}

      {chapter === 'music_choice' && (
        <MusicChoiceShowcase
          selectedMusic={selectedMusic}
          isPlaying={isMusicPlaying}
          currentTime={musicTime}
          duration={musicDuration}
          onSelectMusic={handleSelectMusic}
          onTogglePlay={handleToggleMusicPlay}
          onSeek={handleSeekMusic}
          onGoToChapter={goToChapter}
        />
      )}

      {chapter === 'freeroam' && (
        <FreeRoamHUD
          joystickRef={joystickRef}
          selectedMusic={selectedMusic}
          isMusicPlaying={isMusicPlaying}
          onToggleMusicPlay={handleToggleMusicPlay}
          onGoToChapter={goToChapter}
        />
      )}

      {/* Native <dialog> Chapter Selector */}
      <ChapterMenuDialog
        open={menuOpen}
        currentChapter={chapter}
        onClose={() => setMenuOpen(false)}
        onSelectChapter={goToChapter}
      />

      {/* Sonner Notifications */}
      <Toaster
        position="top-center"
        dir="rtl"
        toastOptions={{
          style: {
            background: 'rgba(22, 13, 32, 0.92)',
            color: '#fdf2f8',
            border: '1px solid rgba(240, 194, 123, 0.3)',
            backdropFilter: 'blur(12px)',
            fontFamily: 'Vazirmatn, sans-serif',
          },
        }}
      />
    </div>
  );
}

export default App;
