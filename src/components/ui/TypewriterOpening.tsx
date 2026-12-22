import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  FastForward,
  Gamepad2,
  Pause,
  Play,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import { ACT1_BEATS, STORY_HEADER } from '@/data/storyContent';
import { audioEngine } from '@/lib/audioEngine';
import { cn, toPersianDigits } from '@/lib/utils';

interface TypewriterOpeningProps {
  mode: 'intro' | 'act1';
  act1BeatIndex: number;
  reducedMotion: boolean;
  onStartStory: () => void;
  onAct1BeatChange: (index: number) => void;
  onProceedToAct2: () => void;
}

const INTRO_LINES = [
  STORY_HEADER.title,
  STORY_HEADER.subtitle,
  STORY_HEADER.tagline,
];

export function TypewriterOpening({
  mode,
  act1BeatIndex,
  reducedMotion,
  onStartStory,
  onAct1BeatChange,
  onProceedToAct2,
}: TypewriterOpeningProps) {
  const [introCharCount, setIntroCharCount] = useState(0);
  const [beatCharCount, setBeatCharCount] = useState(0);
  const [typingPaused, setTypingPaused] = useState(false);
  const [fastMode, setFastMode] = useState(false);
  const [showFullAct1, setShowFullAct1] = useState(false);

  const totalIntroChars = useMemo(
    () => INTRO_LINES.reduce((acc, line) => acc + line.length, 0),
    [],
  );

  const currentBeat = ACT1_BEATS[act1BeatIndex] ?? ACT1_BEATS[0];
  const totalBeatChars = useMemo(
    () => currentBeat.paragraphs.reduce((acc, p) => acc + p.length, 0),
    [currentBeat],
  );

  const introFinished = introCharCount >= totalIntroChars;
  const beatFinished = beatCharCount >= totalBeatChars;

  useEffect(() => {
    if (mode === 'intro') {
      setIntroCharCount(reducedMotion ? totalIntroChars : 0);
    }
  }, [mode, reducedMotion, totalIntroChars]);

  useEffect(() => {
    if (mode === 'act1') {
      setBeatCharCount(reducedMotion ? totalBeatChars : 0);
    }
  }, [mode, act1BeatIndex, reducedMotion, totalBeatChars]);

  // Cinematic typewriter interval for Opening Title
  useEffect(() => {
    if (mode !== 'intro' || introFinished || typingPaused) return;
    const stepMs = fastMode ? 16 : 42;
    const timer = window.setInterval(() => {
      setIntroCharCount((prev) => {
        const next = Math.min(totalIntroChars, prev + 1);
        if (next % 3 === 0) audioEngine.playTypeClick();
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [mode, introFinished, typingPaused, fastMode, totalIntroChars]);

  // Cinematic typewriter interval for Act I beats
  useEffect(() => {
    if (mode !== 'act1' || showFullAct1 || beatFinished || typingPaused) return;
    const stepMs = fastMode ? 10 : 28;
    const timer = window.setInterval(() => {
      setBeatCharCount((prev) => {
        const next = Math.min(totalBeatChars, prev + 2);
        if (next % 6 === 0) audioEngine.playTypeClick();
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [mode, showFullAct1, beatFinished, typingPaused, fastMode, totalBeatChars]);

  const getSlicedLines = (lines: string[], chars: number) => {
    let remaining = chars;
    return lines.map((line) => {
      const visible = line.slice(0, Math.max(0, remaining));
      remaining -= line.length;
      return visible;
    });
  };

  if (mode === 'intro') {
    const [typedTitle, typedSubtitle, typedTagline] = getSlicedLines(INTRO_LINES, introCharCount);

    return (
      <main className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center px-3.5 py-16 sm:p-6">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          onClick={() => {
            if (!introFinished) {
              audioEngine.unlock();
              setIntroCharCount(totalIntroChars);
            }
          }}
          className="story-glass-warm pointer-events-auto relative w-full max-w-2xl rounded-[1.75rem] p-5 text-center sm:rounded-[2rem] sm:p-10"
        >
          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center rounded-2xl border border-amber-200/30 bg-gradient-to-br from-rose-400/25 to-amber-300/20 text-amber-200 shadow-[0_0_24px_rgba(240,194,123,0.22)] sm:mb-5 sm:h-11 sm:w-11">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>

          <p className="mb-2 text-[11px] font-medium tracking-wider text-rose-200/80 sm:text-xs">
            یک تجربه تعاملی و سه‌بعدی
          </p>

          <h1
            className="min-h-[2.4rem] bg-gradient-to-l from-amber-100 via-rose-100 to-amber-200 bg-clip-text text-[1.45rem] font-extrabold leading-snug text-transparent sm:min-h-[3.5rem] sm:text-4xl"
            aria-label={STORY_HEADER.title}
          >
            {typedTitle}
            {!introFinished && typedSubtitle.length === 0 && (
              <span className="type-caret" aria-hidden="true" />
            )}
          </h1>

          <p className="mt-2.5 min-h-[1.6rem] text-sm font-medium text-rose-200 sm:mt-3 sm:min-h-[1.8rem] sm:text-xl">
            {typedSubtitle}
            {!introFinished && typedSubtitle.length > 0 && typedTagline.length === 0 && (
              <span className="type-caret" aria-hidden="true" />
            )}
          </p>

          <p
            lang="en"
            dir="ltr"
            className="font-en-serif mt-2.5 min-h-[1.6rem] text-sm italic tracking-wide text-amber-200/85 sm:mt-3 sm:min-h-[1.8rem] sm:text-xl"
          >
            {typedTagline}
            {!introFinished && typedTagline.length > 0 && (
              <span className="type-caret" aria-hidden="true" />
            )}
          </p>

          {!introFinished ? (
            <div className="mt-6 flex items-center justify-center gap-3 sm:mt-7">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  audioEngine.unlock();
                  setIntroCharCount(totalIntroChars);
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-200/35 bg-amber-300/15 px-5 py-2 text-xs font-semibold text-amber-100 transition hover:bg-amber-300/25"
              >
                <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
                <span>نمایش کامل</span>
              </button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="mt-6 flex flex-col items-center gap-3 border-t border-rose-200/15 pt-5 sm:mt-7 sm:pt-6"
            >
              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.playMessageChime();
                  onStartStory();
                }}
                className="inline-flex min-h-12 w-full max-w-xs items-center justify-center gap-2 rounded-full bg-gradient-to-l from-amber-300 via-rose-300 to-rose-400 px-7 py-3 text-sm font-bold text-[#1a0b16] shadow-[0_0_32px_rgba(240,194,123,0.4)] transition hover:brightness-105 active:scale-[0.98] sm:text-base"
              >
                <span>شروع روایت</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  onProceedToAct2();
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-300/10 px-4 py-1.5 text-xs text-amber-200 transition hover:bg-amber-300/20"
              >
                <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ورود مستقیم به پارک سه‌بعدی (پرده دوم)</span>
              </button>
            </motion.div>
          )}
        </motion.section>
      </main>
    );
  }

  // ACT I — Cinematic Typed Narrative ("پرده اول: شبی که هیچ‌کس منتظر عشق نبود")
  const slicedParagraphs = getSlicedLines(currentBeat.paragraphs, beatCharCount);
  const isLastBeat = act1BeatIndex === ACT1_BEATS.length - 1;

  return (
    <main className="safe-bottom pointer-events-none fixed inset-0 z-20 flex flex-col justify-end px-3 pt-16 sm:items-center sm:px-6 sm:pb-8">
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="story-glass pointer-events-auto flex max-h-[calc(100dvh-5.5rem)] w-full max-w-3xl flex-col rounded-[1.6rem] p-4 sm:max-h-[78dvh] sm:rounded-[2rem] sm:p-8"
        aria-live="polite"
      >
        {/* Act I Header & Controls */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-rose-200/15 pb-3 sm:mb-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-amber-300/90 sm:text-xs">
              پرده اول · بخش {toPersianDigits(act1BeatIndex + 1)} از {toPersianDigits(ACT1_BEATS.length)}
            </p>
            <h1 className="mt-0.5 text-base font-bold text-rose-50 sm:text-xl">
              شبی که هیچ‌کس منتظر عشق نبود
            </h1>
          </div>

          <div className="flex items-center gap-1.5">
            {!showFullAct1 && (
              <>
                <button
                  type="button"
                  onClick={() => setTypingPaused((p) => !p)}
                  aria-label={typingPaused ? 'ادامه تایپ متن' : 'توقف تایپ متن'}
                  className="flex min-h-9 items-center gap-1 rounded-full border border-rose-200/20 bg-white/5 px-2.5 text-[11px] text-rose-100 transition hover:bg-white/10 sm:px-3 sm:text-xs"
                >
                  {typingPaused ? (
                    <>
                      <Play className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                      <span>ادامه</span>
                    </>
                  ) : (
                    <>
                      <Pause className="h-3.5 w-3.5 text-rose-200" aria-hidden="true" />
                      <span>مکث</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setFastMode((f) => !f)}
                  className={cn(
                    'flex min-h-9 items-center gap-1 rounded-full border px-2.5 text-[11px] transition sm:px-3 sm:text-xs',
                    fastMode
                      ? 'border-amber-300/50 bg-amber-300/20 text-amber-100'
                      : 'border-rose-200/20 bg-white/5 text-rose-100 hover:bg-white/10',
                  )}
                >
                  <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{fastMode ? 'تند' : 'عادی'}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowFullAct1((v) => !v)}
              className="flex min-h-9 items-center gap-1 rounded-full border border-rose-200/20 bg-white/5 px-2.5 text-[11px] text-rose-100 transition hover:bg-white/10 sm:px-3 sm:text-xs"
            >
              <ScrollText className="h-3.5 w-3.5 text-amber-200" aria-hidden="true" />
              <span>{showFullAct1 ? 'حالت تایپ' : 'کل پرده'}</span>
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div
          className="story-scroll flex-1 overflow-y-auto pl-1"
          onClick={() => {
            if (!showFullAct1 && !beatFinished) {
              setBeatCharCount(totalBeatChars);
            }
          }}
        >
          {showFullAct1 ? (
            <div className="space-y-3.5 py-1 text-[14px] leading-8 text-rose-50/95 sm:space-y-4 sm:text-base sm:leading-9">
              {ACT1_BEATS.flatMap((b) => b.paragraphs).map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={currentBeat.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.35 }}
                className="min-h-[155px] space-y-3 py-1 text-[14px] leading-8 text-rose-50/95 sm:min-h-[200px] sm:space-y-3.5 sm:text-base sm:leading-9"
              >
                {slicedParagraphs.map((text, idx) => {
                  const original = currentBeat.paragraphs[idx];
                  if (text.length === 0) return null;
                  const isActiveLine = !beatFinished && text.length < original.length;
                  return (
                    <p key={idx} className={idx === 0 ? 'font-medium text-amber-100' : ''}>
                      {text}
                      {isActiveLine && <span className="type-caret" aria-hidden="true" />}
                    </p>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-rose-200/15 pt-3 sm:mt-5 sm:pt-4">
          <div className="flex items-center gap-2">
            {!showFullAct1 && act1BeatIndex > 0 && (
              <button
                type="button"
                onClick={() => onAct1BeatChange(act1BeatIndex - 1)}
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-rose-200/20 bg-white/5 px-3.5 text-xs font-medium text-rose-100 transition hover:bg-white/10 sm:min-h-11 sm:px-4"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                <span>قبلی</span>
              </button>
            )}
            {!showFullAct1 && !beatFinished && (
              <button
                type="button"
                onClick={() => setBeatCharCount(totalBeatChars)}
                className="inline-flex min-h-10 items-center gap-1 rounded-full border border-amber-200/25 bg-amber-300/10 px-3.5 text-xs font-medium text-amber-100 transition hover:bg-amber-300/20 sm:min-h-11 sm:px-4"
              >
                <span>نمایش فوری</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!showFullAct1 && !isLastBeat ? (
              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  if (!beatFinished) {
                    setBeatCharCount(totalBeatChars);
                  } else {
                    onAct1BeatChange(act1BeatIndex + 1);
                  }
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-gradient-to-l from-amber-300 to-rose-300 px-5 text-xs font-bold text-[#1a0b16] shadow-[0_0_24px_rgba(240,194,123,0.28)] transition hover:brightness-105 sm:min-h-11 sm:px-6 sm:text-sm"
              >
                <span>ادامه روایت</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.playMessageChime();
                  onProceedToAct2();
                }}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-gradient-to-l from-amber-300 via-rose-300 to-rose-400 px-4 text-xs font-bold text-[#1a0b16] shadow-[0_0_30px_rgba(240,194,123,0.4)] transition hover:brightness-105 sm:min-h-11 sm:px-6 sm:text-sm"
              >
                <Gamepad2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>ورود به پرده دوم: پارک (۳D)</span>
              </button>
            )}
          </div>
        </div>
      </motion.section>
    </main>
  );
}
