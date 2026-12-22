import { motion } from 'motion/react';
import {
  CloudRain,
  Compass,
  Music2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { ChapterId, MusicChoiceId } from '@/types/game';
import { cn, toPersianDigits } from '@/lib/utils';

interface MusicChoiceShowcaseProps {
  selectedMusic: MusicChoiceId | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onSelectMusic: (choice: MusicChoiceId) => void;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onGoToChapter: (chapter: ChapterId) => void;
}

const RAIN_DROPS = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 94}%`,
  height: `${28 + (i % 4) * 14}px`,
  duration: `${0.85 + (i % 5) * 0.22}s`,
  delay: `${(i % 7) * 0.18}s`,
}));

const FLOATING_HEARTS = [
  { id: 0, left: '16%', bottom: '28%', duration: '3.4s', delay: '0s', size: 'text-base sm:text-lg' },
  { id: 1, left: '72%', bottom: '36%', duration: '4.1s', delay: '0.9s', size: 'text-sm sm:text-base' },
  { id: 2, left: '44%', bottom: '24%', duration: '3.7s', delay: '1.6s', size: 'text-lg sm:text-xl' },
  { id: 3, left: '28%', bottom: '46%', duration: '4.5s', delay: '2.1s', size: 'text-xs sm:text-sm' },
  { id: 4, left: '62%', bottom: '20%', duration: '3.9s', delay: '0.5s', size: 'text-base sm:text-lg' },
];

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '۰۰:۰۰';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${toPersianDigits(String(m).padStart(2, '0'))}:${toPersianDigits(String(s).padStart(2, '0'))}`;
}

export function MusicChoiceShowcase({
  selectedMusic,
  isPlaying,
  currentTime,
  duration,
  onSelectMusic,
  onTogglePlay,
  onSeek,
  onGoToChapter,
}: MusicChoiceShowcaseProps) {
  const isUpSelected = selectedMusic === 'up';
  const isIndigoSelected = selectedMusic === 'indigo_night';

  return (
    <main className="safe-bottom pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center px-3 pt-16 sm:px-6 sm:pt-20">
      <motion.section
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.65, ease: 'easeOut' }}
        className="story-glass pointer-events-auto flex max-h-[calc(100dvh-5.25rem)] w-full max-w-4xl flex-col overflow-hidden rounded-[1.75rem] p-3.5 sm:rounded-[2.2rem] sm:p-6"
      >
        {/* Header */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-center sm:mb-4 sm:text-right">
          <div className="w-full sm:w-auto">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-200 sm:text-xs">
              <Music2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>پایان روایت · انتخاب حس‌وحال لحظه</span>
            </p>
            <h1 className="mt-0.5 text-base font-extrabold text-rose-50 sm:text-2xl">
              کدام موزیک را برای این لحظه انتخاب می‌کنی؟
            </h1>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={() => onGoToChapter('freeroam')}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-amber-200/35 bg-amber-300/15 px-3.5 text-xs font-semibold text-amber-100 transition hover:bg-amber-300/25"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>قدم‌زدن در پارک سه‌بعدی</span>
            </button>
            <button
              type="button"
              onClick={() => onGoToChapter('intro')}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-rose-200/20 bg-white/5 px-3.5 text-xs text-rose-100 transition hover:bg-white/15"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>از ابتدا</span>
            </button>
          </div>
        </div>

        {/*
          Unified Split Visual Artwork Frame:
          Uses dir="ltr" explicitly so:
            - Physical LEFT side (سمت چپ) = UP (Married Life) with Blue Heart Sticker 🩵
            - Physical RIGHT side (سمت راست) = Indigo Night (Tamino) with Rain Theme
        */}
        <div
          dir="ltr"
          className="relative grid min-h-[250px] flex-1 grid-cols-2 overflow-hidden rounded-[1.35rem] border border-white/20 shadow-[0_20px_50px_rgba(0,0,0,0.55)] sm:min-h-[360px] sm:rounded-[1.6rem]"
        >
          {/* Glowing vertical split seam in the center */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-20 w-[2px] -translate-x-1/2 bg-gradient-to-b from-sky-200/40 via-white/75 to-indigo-300/45 shadow-[0_0_16px_rgba(255,255,255,0.6)]"
          />

          {/* ================= PHYSICAL LEFT (سمت چپ): UP + 🩵 ================= */}
          <button
            type="button"
            onClick={() => onSelectMusic('up')}
            aria-pressed={isUpSelected}
            aria-label="انتخاب موزیک UP با استیکر قلب آبی"
            className={cn(
              'group relative flex h-full w-full flex-col justify-between overflow-hidden text-left transition-all duration-500 focus-visible:z-30',
              isUpSelected
                ? 'ring-2 ring-inset ring-sky-300/90 brightness-105'
                : selectedMusic !== null
                  ? 'opacity-75 hover:opacity-100'
                  : 'hover:brightness-105',
            )}
          >
            {/* Painterly UP Artwork */}
            <img
              src="./images/up-blue-heart.jpg"
              alt="تصویر آسمان آبی و پارک بهاری برای موزیک UP"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
            {/* Sky-blue soft atmospheric gradient */}
            <div
              aria-hidden="true"
              className={cn(
                'absolute inset-0 transition-opacity duration-500',
                isUpSelected
                  ? 'bg-gradient-to-t from-[#082442]/92 via-[#0f345c]/30 to-sky-300/15'
                  : 'bg-gradient-to-t from-[#091c33]/88 via-[#0e2645]/35 to-transparent',
              )}
            />

            {/* Floating 🩵 light-blue heart particles */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {FLOATING_HEARTS.map((h) => (
                <span
                  key={h.id}
                  className={cn('blue-heart-float select-none drop-shadow-[0_0_10px_rgba(125,211,252,0.8)]', h.size)}
                  style={{
                    left: h.left,
                    bottom: h.bottom,
                    animationDuration: h.duration,
                    animationDelay: h.delay,
                    opacity: isUpSelected ? 0.95 : 0.6,
                  }}
                >
                  🩵
                </span>
              ))}
            </div>

            {/* Top Blue Heart Sticker Badge */}
            <div className="relative z-10 flex items-center justify-between p-2.5 sm:p-4">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/50 bg-sky-950/60 px-2.5 py-1 text-xs font-bold text-sky-100 shadow-[0_0_20px_rgba(125,211,252,0.35)] backdrop-blur-md sm:px-3.5 sm:py-1.5 sm:text-sm">
                <span className="text-base leading-none sm:text-xl" aria-hidden="true">
                  🩵
                </span>
                <span dir="rtl" className="text-[10px] sm:text-xs">
                  سمت چپ
                </span>
              </span>

              {isUpSelected && (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-300 text-slate-950 shadow-[0_0_18px_rgba(125,211,252,0.85)] sm:h-9 sm:w-9">
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  )}
                </span>
              )}
            </div>

            {/* Bottom Title & Sticker Callout */}
            <div dir="rtl" className="relative z-10 p-3 text-right sm:p-5">
              <div className="mb-1 text-2xl leading-none drop-shadow-[0_0_14px_rgba(125,211,252,0.8)] sm:mb-2 sm:text-4xl">
                🩵
              </div>
              <p lang="en" dir="ltr" className="font-en-serif text-left text-xl font-semibold tracking-wide text-sky-50 sm:text-3xl">
                UP
              </p>
              <p lang="en" dir="ltr" className="text-left text-[10px] text-sky-200/85 sm:text-xs">
                Married Life · Michael Giacchino
              </p>
              <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-sky-200/40 bg-sky-400/20 px-2.5 py-1 text-[10px] font-semibold text-sky-100 backdrop-blur-sm sm:mt-3 sm:px-3 sm:text-xs">
                <Sparkles className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{isUpSelected && isPlaying ? 'در حال پخش...' : 'پخش با تم قلب آبی'}</span>
              </div>
            </div>
          </button>

          {/* ================= PHYSICAL RIGHT (سمت راست): Indigo Night + تم باران ================= */}
          <button
            type="button"
            onClick={() => onSelectMusic('indigo_night')}
            aria-pressed={isIndigoSelected}
            aria-label="انتخاب موزیک Indigo Night با تم باران"
            className={cn(
              'group relative flex h-full w-full flex-col justify-between overflow-hidden text-right transition-all duration-500 focus-visible:z-30',
              isIndigoSelected
                ? 'ring-2 ring-inset ring-indigo-300/90 brightness-110'
                : selectedMusic !== null
                  ? 'opacity-75 hover:opacity-100'
                  : 'hover:brightness-105',
            )}
          >
            {/* Painterly Indigo Rain Artwork */}
            <img
              src="./images/indigo-night-rain.jpg"
              alt="تصویر پارک بارانی نیمه‌شب برای موزیک Indigo Night"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
            />
            {/* Deep indigo rain mist gradient */}
            <div
              aria-hidden="true"
              className={cn(
                'absolute inset-0 transition-opacity duration-500',
                isIndigoSelected
                  ? 'bg-gradient-to-t from-[#070a21]/95 via-[#131947]/35 to-indigo-400/15'
                  : 'bg-gradient-to-t from-[#06091c]/90 via-[#111538]/40 to-transparent',
              )}
            />

            {/* Animated Falling Rain Streaks Overlay */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              {RAIN_DROPS.map((drop) => (
                <span
                  key={drop.id}
                  className="indigo-rain-drop"
                  style={{
                    left: drop.left,
                    height: drop.height,
                    animationDuration: drop.duration,
                    animationDelay: drop.delay,
                    opacity: isIndigoSelected ? 0.85 : 0.45,
                  }}
                />
              ))}
            </div>

            {/* Top Rain Theme Badge */}
            <div className="relative z-10 flex items-center justify-between p-2.5 sm:p-4">
              {isIndigoSelected ? (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-300 text-slate-950 shadow-[0_0_18px_rgba(165,180,252,0.85)] sm:h-9 sm:w-9">
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  ) : (
                    <Play className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  )}
                </span>
              ) : (
                <span />
              )}

              <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200/45 bg-indigo-950/70 px-2.5 py-1 text-xs font-bold text-indigo-100 shadow-[0_0_20px_rgba(129,140,248,0.35)] backdrop-blur-md sm:px-3.5 sm:py-1.5 sm:text-sm">
                <span dir="rtl" className="text-[10px] sm:text-xs">
                  سمت راست
                </span>
                <CloudRain className="h-3.5 w-3.5 text-indigo-200 sm:h-4 sm:w-4" aria-hidden="true" />
              </span>
            </div>

            {/* Bottom Title & Rain Theme Callout */}
            <div dir="rtl" className="relative z-10 p-3 text-right sm:p-5">
              <div className="mb-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-indigo-400/25 text-indigo-100 backdrop-blur-sm sm:mb-2 sm:h-10 sm:w-10">
                <CloudRain className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </div>
              <p lang="en" dir="ltr" className="font-en-serif text-right text-xl font-semibold tracking-wide text-indigo-50 sm:text-3xl">
                Indigo Night
              </p>
              <p lang="en" dir="ltr" className="text-right text-[10px] text-indigo-200/85 sm:text-xs">
                Tamino · Rain Theme
              </p>
              <div className="mt-2 inline-flex items-center gap-1 rounded-full border border-indigo-200/40 bg-indigo-400/20 px-2.5 py-1 text-[10px] font-semibold text-indigo-100 backdrop-blur-sm sm:mt-3 sm:px-3 sm:text-xs">
                <CloudRain className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{isIndigoSelected && isPlaying ? 'در حال پخش...' : 'پخش با تم باران'}</span>
              </div>
            </div>
          </button>
        </div>

        {/* Live Music Player Dock + Mobile Footer Actions */}
        <div className="mt-3 flex flex-col gap-2.5 sm:mt-4">
          {selectedMusic ? (
            <div
              className={cn(
                'flex flex-col gap-2 rounded-2xl border p-3 sm:flex-row sm:items-center sm:gap-4 sm:px-4',
                isIndigoSelected
                  ? 'border-indigo-300/35 bg-indigo-950/55'
                  : 'border-sky-300/35 bg-sky-950/55',
              )}
            >
              <div className="flex items-center justify-between gap-3 sm:min-w-[180px]">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    aria-label={isPlaying ? 'توقف موزیک' : 'پخش موزیک'}
                    className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-950 transition hover:brightness-110',
                      isIndigoSelected ? 'bg-indigo-300' : 'bg-sky-300',
                    )}
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                  <div className="leading-tight">
                    <p className="text-xs font-bold text-white sm:text-sm">
                      {isIndigoSelected ? 'Indigo Night — تم باران' : 'UP — قلب آبی 🩵'}
                    </p>
                    <p className="text-[11px] text-rose-100/75">
                      {isIndigoSelected ? 'Tamino' : 'Michael Giacchino'}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] tabular-nums text-rose-100/80 sm:hidden">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <div className="flex flex-1 items-center gap-2.5" dir="ltr">
                <span className="hidden text-xs tabular-nums text-rose-100/75 sm:inline">
                  {formatTime(currentTime)}
                </span>
                <label htmlFor="epilogue-music-seek" className="visually-hidden">
                  نوار زمان موزیک
                </label>
                <input
                  id="epilogue-music-seek"
                  type="range"
                  min={0}
                  max={Math.max(1, duration || 1)}
                  step={0.5}
                  value={Math.min(currentTime, duration || 1)}
                  onChange={(e) => onSeek(Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer accent-amber-300"
                />
                <span className="hidden text-xs tabular-nums text-rose-100/75 sm:inline">
                  {formatTime(duration)}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-center text-xs text-rose-100/80">
              روی یکی از دو سمت تصویر ضربه بزن تا موزیک و اتمسفر سه‌بعدی پارک تغییر کند.
            </p>
          )}

          {/* Mobile Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => onGoToChapter('freeroam')}
              className="inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-full border border-amber-200/35 bg-amber-300/15 px-3 text-xs font-semibold text-amber-100"
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>قدم‌زدن در پارک (۳D)</span>
            </button>
            <button
              type="button"
              onClick={() => onGoToChapter('intro')}
              className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-rose-200/20 bg-white/5 px-4 text-xs text-rose-100"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>از ابتدا</span>
            </button>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
