import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Lenis from 'lenis';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Gamepad2,
  Heart,
  Music2,
  RotateCcw,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import {
  ACT3_BEATS,
  ACT4_BEATS,
  ACT5_BEATS,
  ACT6_BEATS,
  STORY_EPILOGUE,
} from '@/data/storyContent';
import type { ChapterId, StoryBeat } from '@/types/game';
import { cn, toPersianDigits } from '@/lib/utils';
import { audioEngine } from '@/lib/audioEngine';

interface StoryActReaderProps {
  chapter: 'act3' | 'act4' | 'act5' | 'act6';
  onGoToChapter: (chapter: ChapterId) => void;
}

const CHAPTER_CONFIG: Record<
  'act3' | 'act4' | 'act5' | 'act6',
  {
    actLabel: string;
    title: string;
    beats: StoryBeat[];
    nextChapter?: ChapterId;
    nextLabel?: string;
    prevChapter: ChapterId;
    prevLabel: string;
    warmStyle?: boolean;
  }
> = {
  act3: {
    actLabel: 'پرده سوم',
    title: 'شبی که همه‌چیز تغییر کرد',
    beats: ACT3_BEATS,
    nextChapter: 'act4',
    nextLabel: 'ادامه به پرده چهارم',
    prevChapter: 'act2',
    prevLabel: 'پرده دوم',
  },
  act4: {
    actLabel: 'پرده چهارم',
    title: 'اگر می‌شد دوباره حرف زد...',
    beats: ACT4_BEATS,
    nextChapter: 'act5',
    nextLabel: 'ادامه به پرده پنجم',
    prevChapter: 'act3',
    prevLabel: 'پرده سوم',
  },
  act5: {
    actLabel: 'پرده پنجم',
    title: 'حرف‌هایی که هنوز در دل شایان مانده‌اند',
    beats: ACT5_BEATS,
    nextChapter: 'act6',
    nextLabel: 'ادامه به پرده آخر',
    prevChapter: 'act4',
    prevLabel: 'پرده چهارم',
    warmStyle: true,
  },
  act6: {
    actLabel: 'پرده آخر',
    title: 'هنوز یک فصل باقی مانده؟',
    beats: ACT6_BEATS,
    nextChapter: 'music_choice',
    nextLabel: 'انتخاب موزیک پایانی',
    prevChapter: 'act5',
    prevLabel: 'پرده پنجم',
    warmStyle: true,
  },
};

export function StoryActReader({ chapter, onGoToChapter }: StoryActReaderProps) {
  const cfg = CHAPTER_CONFIG[chapter];
  const [beatIndex, setBeatIndex] = useState(0);
  const [fullScrollMode, setFullScrollMode] = useState(false);
  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const scrollContentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setBeatIndex(0);
    setFullScrollMode(false);
  }, [chapter]);

  // Lenis smooth scroll on wheel devices while preserving native touch inertia on phones
  useEffect(() => {
    const wrapper = scrollWrapRef.current;
    const content = scrollContentRef.current;
    if (!wrapper || !content) return;

    const lenis = new Lenis({
      wrapper,
      content,
      duration: 1.0,
      smoothWheel: true,
      syncTouch: false,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [chapter, beatIndex, fullScrollMode]);

  const currentBeat = cfg.beats[beatIndex] ?? cfg.beats[0];
  const isLastBeat = beatIndex === cfg.beats.length - 1;
  const isFinalEnding = chapter === 'act6' && (isLastBeat || fullScrollMode);

  return (
    <main className="safe-bottom pointer-events-none fixed inset-0 z-20 flex flex-col justify-end px-3 pt-16 sm:items-center sm:px-6 sm:pb-8">
      <motion.section
        key={chapter}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={cn(
          'pointer-events-auto flex max-h-[calc(100dvh-5.5rem)] w-full max-w-3xl flex-col rounded-[1.6rem] p-4 sm:max-h-[80dvh] sm:rounded-[2rem] sm:p-8',
          cfg.warmStyle ? 'story-glass-warm' : 'story-glass',
        )}
      >
        {/* Header */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-rose-200/15 pb-3 sm:mb-4 sm:pb-3.5">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-amber-300/90 sm:text-xs">
              {cfg.actLabel}
              {!fullScrollMode &&
                ` · صفحه ${toPersianDigits(beatIndex + 1)} از ${toPersianDigits(cfg.beats.length)}`}
            </p>
            <h1 className="mt-0.5 text-base font-bold text-rose-50 sm:text-2xl">{cfg.title}</h1>
          </div>

          <button
            type="button"
            onClick={() => setFullScrollMode((v) => !v)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-rose-200/20 bg-white/5 px-3 text-[11px] text-rose-100 transition hover:bg-white/15 sm:px-3.5 sm:text-xs"
          >
            <ScrollText className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
            <span>{fullScrollMode ? 'صفحه‌به‌صفحه' : 'نمایش یکجا'}</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div ref={scrollWrapRef} className="story-scroll flex-1 overflow-y-auto pl-1">
          <div ref={scrollContentRef} className="py-1">
            {fullScrollMode ? (
              <div className="space-y-3.5 text-[14px] leading-8 text-rose-50/95 sm:space-y-4 sm:text-base sm:leading-9">
                {cfg.beats.map((b) => (
                  <div key={b.id} className="space-y-3.5">
                    {b.paragraphs.map((p, idx) => renderParagraph(p, idx, chapter, b.quote))}
                  </div>
                ))}
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentBeat.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.4 }}
                  className="min-h-[160px] space-y-3.5 text-[14px] leading-8 text-rose-50/95 sm:min-h-[180px] sm:space-y-4 sm:text-base sm:leading-9"
                >
                  {currentBeat.paragraphs.map((p, idx) =>
                    renderParagraph(p, idx, chapter, currentBeat.quote),
                  )}
                </motion.div>
              </AnimatePresence>
            )}

            {/* Final Epilogue Signature */}
            {isFinalEnding && (
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.7 }}
                className="mt-6 border-t border-amber-200/20 pt-5 text-center sm:mt-7 sm:pt-6"
              >
                <div className="mx-auto mb-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-rose-400/20 text-rose-200">
                  <Heart className="h-5 w-5 fill-rose-300/60" aria-hidden="true" />
                </div>
                <p
                  lang="en"
                  dir="ltr"
                  className="font-en-serif text-2xl italic tracking-wider text-amber-200 sm:text-3xl"
                >
                  {STORY_EPILOGUE.englishEnding}
                </p>
                <p className="mt-1.5 text-base font-semibold text-rose-100 sm:text-lg">
                  {STORY_EPILOGUE.persianEnding}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:mt-6 sm:gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playEmbraceChord();
                      onGoToChapter('music_choice');
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-l from-indigo-300 via-sky-200 to-amber-200 px-6 text-xs font-bold text-[#100a1c] shadow-[0_0_30px_rgba(125,211,252,0.4)] transition hover:brightness-105 sm:text-sm"
                  >
                    <Music2 className="h-4 w-4" aria-hidden="true" />
                    <span>انتخاب موزیک پایانی (Indigo Night / UP 🩵)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playEmbraceChord();
                      onGoToChapter('freeroam');
                    }}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-200/35 bg-amber-300/15 px-4 text-xs font-semibold text-amber-100 transition hover:bg-amber-300/25"
                  >
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    <span>قدم‌زدن آزاد در پارک (۳D)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onGoToChapter('act2')}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-rose-200/20 bg-white/5 px-4 text-xs font-medium text-rose-100 transition hover:bg-white/15"
                  >
                    <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                    <span>تکرار دیدار در پارک</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onGoToChapter('intro')}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-rose-200/20 bg-white/5 px-4 text-xs font-medium text-rose-100 transition hover:bg-white/15"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>از ابتدا</span>
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-rose-200/15 pt-3 sm:mt-5 sm:pt-4">
          <button
            type="button"
            onClick={() => {
              if (!fullScrollMode && beatIndex > 0) {
                setBeatIndex((i) => i - 1);
              } else {
                onGoToChapter(cfg.prevChapter);
              }
            }}
            className="inline-flex min-h-10 items-center gap-1 rounded-full border border-rose-200/20 bg-white/5 px-3.5 text-xs font-medium text-rose-100 transition hover:bg-white/10 sm:min-h-11 sm:px-4"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            <span>{!fullScrollMode && beatIndex > 0 ? 'صفحه قبل' : cfg.prevLabel}</span>
          </button>

          {!fullScrollMode && (
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {cfg.beats.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBeatIndex(i)}
                  className={cn(
                    'h-2 rounded-full transition-all',
                    i === beatIndex
                      ? 'w-5 bg-amber-300 sm:w-6'
                      : 'w-2 bg-rose-200/25 hover:bg-rose-200/50',
                  )}
                />
              ))}
            </div>
          )}

          {!fullScrollMode && !isLastBeat ? (
            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                setBeatIndex((i) => i + 1);
              }}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-gradient-to-l from-amber-300 to-rose-300 px-5 text-xs font-bold text-[#1a0b16] shadow-[0_0_22px_rgba(240,194,123,0.28)] transition hover:brightness-105 sm:min-h-11 sm:px-6 sm:text-sm"
            >
              <span>صفحه بعد</span>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : cfg.nextChapter ? (
            <button
              type="button"
              onClick={() => {
                audioEngine.unlock();
                audioEngine.playMessageChime();
                onGoToChapter(cfg.nextChapter!);
              }}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-gradient-to-l from-amber-300 via-rose-300 to-rose-400 px-4 text-xs font-bold text-[#1a0b16] shadow-[0_0_26px_rgba(240,194,123,0.35)] transition hover:brightness-105 sm:min-h-11 sm:px-6 sm:text-sm"
            >
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{cfg.nextLabel}</span>
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <span className="text-xs text-amber-200/80">پایان روایت</span>
          )}
        </div>
      </motion.section>
    </main>
  );
}

function renderParagraph(
  text: string,
  index: number,
  chapter: 'act3' | 'act4' | 'act5' | 'act6',
  isFinalQuoteBlock?: boolean,
) {
  if (text === 'ملیسا...') {
    return (
      <p key={index} className="text-lg font-bold text-amber-200 sm:text-2xl">
        {text}
      </p>
    );
  }

  if (isFinalQuoteBlock && text.startsWith('«')) {
    return (
      <blockquote
        key={index}
        className="rounded-2xl border border-amber-300/35 bg-gradient-to-l from-amber-300/15 via-rose-400/10 to-transparent p-3.5 text-sm font-bold leading-8 text-amber-100 shadow-[0_0_28px_rgba(240,194,123,0.16)] sm:p-5 sm:text-lg sm:leading-9"
      >
        {text}
      </blockquote>
    );
  }

  if (isFinalQuoteBlock && text.startsWith('این داستان را شایان نوشت')) {
    return (
      <p key={index} className="font-bold text-rose-100">
        {text}
      </p>
    );
  }

  return (
    <p
      key={index}
      className={cn(chapter === 'act5' && index === 0 ? 'text-rose-100' : 'text-rose-50/92')}
    >
      {text}
    </p>
  );
}
