import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  BookOpenText,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Heart,
  Navigation,
  Phone,
  PhoneCall,
  Sparkles,
  X,
} from 'lucide-react';
import { ACT2_ALL_PARAGRAPHS, ACT2_PHASE_NARRATION } from '@/data/storyContent';
import type { Act2Phase, InteractableTarget, ShopId } from '@/types/game';
import { cn, toPersianDigits } from '@/lib/utils';
import { audioEngine } from '@/lib/audioEngine';

interface Act2GameHUDProps {
  phase: Act2Phase;
  visitedShops: ShopId[];
  nearestInteractable: InteractableTarget | null;
  distanceToMelissa: number;
  prayerProgress: number;
  showSmsOverlay: boolean;
  joystickRef: React.MutableRefObject<{ x: number; y: number; sprint: boolean }>;
  onTriggerInteract: (target: InteractableTarget) => void;
  onAutoGuideToObjective: () => void;
  onDismissSmsAndSearchShops: () => void;
  onPrayStep: () => void;
  onAnswerPhoneCall: () => void;
  onLookDownCorridorForMelissa: () => void;
  onAdvanceFromEmbrace: () => void;
  onProceedToAct3: () => void;
}

const SHOP_LIST: { id: ShopId; name: string }[] = [
  { id: 'flower_shop', name: 'گل‌فروشی بهار' },
  { id: 'corner_cafe', name: 'کافه کتاب باران' },
  { id: 'park_kiosk', name: 'دکه گل کنار پارک' },
];

export function Act2GameHUD({
  phase,
  visitedShops,
  nearestInteractable,
  distanceToMelissa,
  prayerProgress,
  showSmsOverlay,
  joystickRef,
  onTriggerInteract,
  onAutoGuideToObjective,
  onDismissSmsAndSearchShops,
  onPrayStep,
  onAnswerPhoneCall,
  onLookDownCorridorForMelissa,
  onAdvanceFromEmbrace,
  onProceedToAct3,
}: Act2GameHUDProps) {
  const [phoneStep, setPhoneStep] = useState<'ringing' | 'answered' | 'explained'>('ringing');
  const [fullTextOpen, setFullTextOpen] = useState(false);
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const [joystickVisual, setJoystickVisual] = useState({ x: 0, y: 0 });
  const [sprintLocked, setSprintLocked] = useState(false);
  const fullTextDialogRef = useRef<HTMLDialogElement>(null);
  const padRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase === 'phone_call') {
      setPhoneStep('ringing');
    }
    setCaptionExpanded(false);
  }, [phase]);

  useEffect(() => {
    const d = fullTextDialogRef.current;
    if (!d) return;
    if (fullTextOpen && !d.open) d.showModal();
    else if (!fullTextOpen && d.open) d.close();
  }, [fullTextOpen]);

  const questInfo = (() => {
    switch (phase) {
      case 'arrive_park':
        return {
          step: 'مرحله ۱ از ۵',
          title: 'انتظار در پارک بهاری',
          desc: 'در پارک قدم بزن و کنار نیمکت چوبی بایست تا پیام ملیسا را بخوانی.',
        };
      case 'search_shops':
        return {
          step: 'مرحله ۲ از ۵',
          title: 'جست‌وجوی گل‌فروشی در خیابان',
          desc: 'از دروازه جنوبی پارک خارج شو و مغازه‌های خیابان را بگرد.',
        };
      case 'return_and_pray':
        return {
          step: 'مرحله ۳ از ۵',
          title: 'بازگشت به پارک و لحظه دعا',
          desc: 'از دروازه به میدان مرکزی پارک برگرد و کنار نشانه طلایی بایست.',
        };
      case 'phone_call':
        return {
          step: 'مرحله ۴ از ۵',
          title: 'تماس تلفنی ملیسا',
          desc: 'تلفن شایان زنگ می‌خورد... پاسخ بده!',
        };
      case 'run_to_melissa':
        return {
          step: 'مرحله ۵ از ۵',
          title: 'ملیسا در انتهای راهرو است!',
          desc: 'به سمت انتهای راهروی پارک بدو تا به ملیسا برسی.',
        };
      case 'embrace_cutscene':
        return {
          step: 'اولین دیدار',
          title: 'تمام فاصله‌ها تمام شدند',
          desc: 'بالاخره دیگر صفحه‌ای در میان نیست...',
        };
      case 'park_together':
        return {
          step: 'پایان پرده دوم',
          title: 'چند ساعتِ کاملِ خوشبختی',
          desc: 'دنیا دقیقاً همان‌جایی بود که باید می‌بود.',
        };
    }
  })();

  const narrationLines = ACT2_PHASE_NARRATION[phase];

  const updateJoystick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const angle = Math.atan2(dy, dx);
    const vx = Math.cos(angle) * clamped;
    const vy = Math.sin(angle) * clamped;
    setJoystickVisual({ x: vx, y: vy });
    joystickRef.current.x = vx / maxR;
    joystickRef.current.y = vy / maxR;
  };

  const resetJoystick = () => {
    pointerIdRef.current = null;
    setJoystickVisual({ x: 0, y: 0 });
    joystickRef.current.x = 0;
    joystickRef.current.y = 0;
  };

  const showControls =
    phase === 'arrive_park' ||
    phase === 'search_shops' ||
    phase === 'return_and_pray' ||
    phase === 'run_to_melissa';

  const isNearPrayerSpot = phase === 'return_and_pray' && nearestInteractable?.kind === 'pray';
  const showContextAction =
    nearestInteractable &&
    nearestInteractable.kind !== 'pray' &&
    nearestInteractable.kind !== 'melissa' &&
    !showSmsOverlay &&
    showControls;

  return (
    <div className="safe-bottom pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-3 pt-16 sm:p-5 sm:pt-24">
      {/* Top Quest Card (Slim & airy on mobile, detailed on desktop) */}
      <div className="flex items-start justify-between gap-2">
        <motion.aside
          key={phase}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          className="story-glass pointer-events-auto w-full max-w-[330px] rounded-2xl p-2.5 sm:max-w-sm sm:p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-300 sm:text-[11px]">
              <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {questInfo.step}
              {phase === 'search_shops' && (
                <span className="mr-1 rounded-full bg-amber-300/20 px-1.5 py-0.5 text-[10px] text-amber-100 sm:hidden">
                  {toPersianDigits(visitedShops.length)}/{toPersianDigits(3)}
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={() => setFullTextOpen(true)}
              className="inline-flex min-h-7 items-center gap-1 rounded-full border border-rose-200/20 bg-white/5 px-2.5 text-[10px] text-rose-200 transition hover:bg-white/15 sm:text-[11px]"
            >
              <BookOpenText className="h-3 w-3" aria-hidden="true" />
              <span>متن کامل</span>
            </button>
          </div>

          <h2 className="mt-0.5 text-xs font-bold text-rose-50 sm:mt-1 sm:text-base">
            {questInfo.title}
          </h2>
          <p className="mt-0.5 text-[11px] leading-relaxed text-rose-100/80 sm:mt-1 sm:text-xs">
            {questInfo.desc}
          </p>

          {/* Desktop 3-shop checklist (hidden on small mobile to preserve 3D viewport) */}
          {phase === 'search_shops' && (
            <ul className="mt-2 hidden space-y-1 border-t border-rose-200/15 pt-2 text-xs sm:block">
              {SHOP_LIST.map((s) => {
                const done = visitedShops.includes(s.id);
                return (
                  <li
                    key={s.id}
                    className={cn(
                      'flex items-center gap-1.5',
                      done ? 'text-emerald-300 line-through opacity-80' : 'text-amber-100',
                    )}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{s.name}</span>
                  </li>
                );
              })}
            </ul>
          )}

          {phase === 'run_to_melissa' && (
            <div className="mt-2 flex items-center justify-between rounded-xl border border-amber-300/35 bg-amber-300/15 px-3 py-1 text-[11px] font-bold text-amber-100 sm:text-xs">
              <span>فاصله تا ملیسا</span>
              <span>{toPersianDigits(distanceToMelissa)} متر</span>
            </div>
          )}

          {showControls && (
            <button
              type="button"
              onClick={onAutoGuideToObjective}
              className="mt-2 inline-flex min-h-8 w-full items-center justify-center gap-1.5 rounded-xl border border-amber-200/30 bg-amber-300/15 px-3 text-[11px] font-semibold text-amber-100 transition hover:bg-amber-300/25 sm:mt-2.5 sm:min-h-9 sm:text-xs"
            >
              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {phase === 'run_to_melissa'
                  ? 'دویدن خودکار به سوی ملیسا'
                  : 'هدایت خودکار به مقصد بعدی'}
              </span>
            </button>
          )}
        </motion.aside>
      </div>

      {/* Center Diegetic Interactive Overlays */}
      <div className="pointer-events-none flex flex-1 items-center justify-center py-2">
        <AnimatePresence mode="wait">
          {/* 1. Melissa's SMS Overlay */}
          {showSmsOverlay && phase === 'arrive_park' && (
            <motion.div
              key="sms-phone"
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              className="story-glass-warm pointer-events-auto max-h-[68dvh] w-full max-w-sm overflow-y-auto rounded-[1.75rem] border-amber-200/35 p-5 text-center sm:rounded-[2rem] sm:p-6"
            >
              <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-400/20 text-rose-200">
                <Sparkles className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-xs font-semibold text-amber-200">پیام جدید از ملیسا</p>
              <div className="mt-2.5 rounded-2xl border border-rose-200/20 bg-rose-950/55 p-3.5 text-right text-sm leading-7 text-rose-50">
                «شایان، توروخدا برای من گل نیاریا... نمی‌تونم گل رو با خودم ببرم خونه.»
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-rose-200/80">
                اما شایان دلش می‌خواست به هر شکلی شده، یک چیز کوچک پیدا کند تا اولین دیدارشان را زیباتر کند...
              </p>
              <button
                type="button"
                onClick={onDismissSmsAndSearchShops}
                className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-amber-300 to-rose-300 px-4 text-xs font-bold text-[#1a0b16] transition hover:brightness-105 sm:text-sm"
              >
                <span>خروج از دروازه برای پیدا کردن گل‌فروشی</span>
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </motion.div>
          )}

          {/* 2. Interactive Trembling & Prayer Mechanic */}
          {isNearPrayerSpot && (
            <motion.div
              key="prayer-mechanic"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="story-glass-warm pointer-events-auto w-full max-w-md rounded-[1.75rem] p-5 text-center sm:rounded-[2rem] sm:p-6"
            >
              <p className="text-xs font-semibold text-amber-200">لحظه انتظار در پارک</p>
              <p className="mt-1.5 text-xs leading-6 text-rose-100/90 sm:text-sm sm:leading-7">
                بدنش یخ کرده بود. دست‌هایش می‌لرزیدند. قلبش آرام نمی‌گرفت...
              </p>
              <p className="mt-1.5 text-base font-bold text-amber-100 sm:text-lg">
                «خدایا، بذار ببینمش...»
              </p>

              <div className="relative mx-auto my-4 flex h-24 w-24 items-center justify-center sm:my-5 sm:h-28 sm:w-28">
                <div className="pulse-ring absolute inset-0 rounded-full border-2 border-amber-300/60" />
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.unlock();
                    audioEngine.playHeartbeat();
                    onPrayStep();
                  }}
                  className="relative flex h-20 w-20 flex-col items-center justify-center rounded-full border border-amber-200/60 bg-gradient-to-br from-amber-300/35 via-rose-400/35 to-rose-500/35 text-amber-50 shadow-[0_0_32px_rgba(240,194,123,0.38)] transition active:scale-95 sm:h-24 sm:w-24"
                >
                  <Heart className="h-6 w-6 fill-rose-300 text-rose-200 sm:h-7 sm:w-7" aria-hidden="true" />
                  <span className="mt-1 text-[11px] font-bold">
                    {toPersianDigits(prayerProgress)}٪
                  </span>
                </button>
              </div>

              <div className="mx-auto h-2 w-48 overflow-hidden rounded-full bg-white/10 sm:w-56">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-amber-300 to-rose-400 transition-all duration-300"
                  style={{ width: `${prayerProgress}%` }}
                />
              </div>
              <p className="mt-2 text-[11px] text-rose-200/75 sm:text-xs">
                روی قلب ضربه بزن تا آرامش بگیری ({toPersianDigits(Math.ceil((100 - prayerProgress) / 34))} بار دیگر)
              </p>
            </motion.div>
          )}

          {/* 3. Incoming Phone Call from Melissa */}
          {phase === 'phone_call' && (
            <motion.div
              key="phone-call"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="story-glass-warm pointer-events-auto max-h-[68dvh] w-full max-w-sm overflow-y-auto rounded-[1.85rem] border-amber-300/40 p-5 text-center sm:rounded-[2.2rem] sm:p-6"
            >
              <div className="relative mx-auto mb-3 flex h-14 w-14 items-center justify-center sm:mb-4 sm:h-16 sm:w-16">
                {phoneStep === 'ringing' && (
                  <div className="pulse-ring absolute inset-0 rounded-full bg-emerald-400/35" />
                )}
                <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-emerald-300/50 bg-gradient-to-br from-emerald-400/30 to-amber-300/25 text-emerald-200 sm:h-16 sm:w-16">
                  {phoneStep === 'ringing' ? (
                    <PhoneCall className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
                  ) : (
                    <Phone className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
                  )}
                </div>
              </div>

              <p className="text-xs font-medium text-emerald-300">
                {phoneStep === 'ringing' ? 'تماس ورودی...' : 'در حال مکالمه'}
              </p>
              <h3 className="mt-0.5 text-xl font-extrabold text-rose-50 sm:text-2xl">ملیسا</h3>

              {phoneStep === 'ringing' && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.stopPhoneRing();
                    audioEngine.playMessageChime();
                    setPhoneStep('answered');
                    onAnswerPhoneCall();
                  }}
                  className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-400 px-5 text-sm font-bold text-slate-950 shadow-[0_0_28px_rgba(52,211,153,0.45)] transition hover:bg-emerald-300"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>پاسخ به تماس</span>
                </button>
              )}

              {phoneStep === 'answered' && (
                <div className="mt-4 space-y-3 text-right">
                  <div className="rounded-2xl border border-rose-200/20 bg-rose-950/60 p-3 text-sm text-rose-50">
                    <span className="block text-[11px] font-semibold text-rose-300">ملیسا:</span>
                    «شایان، کجایی؟»
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playMessageChime();
                      setPhoneStep('explained');
                    }}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-2xl bg-gradient-to-l from-amber-300 to-rose-300 px-4 text-xs font-bold text-[#1a0b16] transition hover:brightness-105 sm:text-sm"
                  >
                    توضیح موقعیت: «توی راهروی اصلی پارکم...»
                  </button>
                </div>
              )}

              {phoneStep === 'explained' && (
                <div className="mt-4 space-y-2.5 text-right">
                  <div className="rounded-2xl border border-amber-200/20 bg-amber-950/40 p-2.5 text-xs leading-6 text-amber-100">
                    <span className="block font-semibold text-amber-300">شایان:</span>
                    «توی راهروی اصلی پارکم، زیر درخت‌های بهاری کنار میدان منتظرتم...»
                  </div>
                  <div className="rounded-2xl border border-rose-200/20 bg-rose-950/60 p-2.5 text-xs leading-6 text-rose-50">
                    <span className="block font-semibold text-rose-300">ملیسا:</span>
                    «آها! اشتباه گرفته بودم، فکر می‌کردم جای دیگه‌ای... الان دارم میام توی راهرو!»
                  </div>
                  <button
                    type="button"
                    onClick={onLookDownCorridorForMelissa}
                    className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-amber-300 via-rose-300 to-rose-400 px-4 text-xs font-bold text-[#1a0b16] shadow-[0_0_26px_rgba(240,194,123,0.4)] transition hover:brightness-105 sm:text-sm"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>به انتهای راهروی پارک نگاه کن...</span>
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Area: Ergonomic Mobile Thumb Controls + Compact Expandable Subtitles */}
      <div className="flex flex-col gap-2 sm:gap-3">
        {/* Context Interaction Button */}
        {showContextAction && nearestInteractable && (
          <div className="pointer-events-auto flex justify-center">
            <button
              type="button"
              onClick={() => onTriggerInteract(nearestInteractable)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-amber-200/60 bg-[#1c1026]/92 px-5 py-2 text-xs font-bold text-amber-100 shadow-[0_0_28px_rgba(240,194,123,0.35)] backdrop-blur-md transition hover:scale-105 sm:text-sm"
            >
              <span className="hidden rounded-md bg-amber-300/25 px-2 py-0.5 font-mono text-xs text-amber-200 sm:inline">
                E
              </span>
              <span>{nearestInteractable.label}</span>
            </button>
          </div>
        )}

        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between md:gap-3">
          {/* Verbatim Story Subtitle Card (compact on mobile during exploration, fuller on cutscenes) */}
          <div className="story-glass pointer-events-auto w-full max-w-2xl rounded-2xl p-3 sm:rounded-3xl sm:p-5">
            {showControls && (
              <div className="mb-1 flex items-center justify-between md:hidden">
                <span className="text-[10px] font-semibold text-amber-200/90">روایت صحنه</span>
                <button
                  type="button"
                  onClick={() => setCaptionExpanded((v) => !v)}
                  className="inline-flex items-center gap-0.5 text-[10px] text-rose-200/80"
                >
                  <span>{captionExpanded ? 'جمع‌کردن' : 'بیشتر'}</span>
                  {captionExpanded ? (
                    <ChevronDown className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <ChevronUp className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
              </div>
            )}

            <div
              className={cn(
                'story-scroll space-y-1.5 overflow-y-auto pl-1 text-[12px] leading-6 text-rose-50/95 sm:space-y-2 sm:text-sm sm:leading-7',
                showControls
                  ? captionExpanded
                    ? 'max-h-36'
                    : 'max-h-14 md:max-h-32'
                  : 'max-h-40 sm:max-h-44',
              )}
            >
              {narrationLines.map((line, i) => (
                <p
                  key={i}
                  className={i === narrationLines.length - 1 ? 'font-medium text-amber-100' : ''}
                >
                  {line}
                </p>
              ))}
            </div>

            {phase === 'embrace_cutscene' && (
              <div className="mt-3 flex justify-end sm:mt-4">
                <button
                  type="button"
                  onClick={onAdvanceFromEmbrace}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-l from-amber-300 to-rose-300 px-5 text-xs font-bold text-[#1a0b16] transition hover:brightness-105"
                >
                  <span>لحظه‌های کنار هم بودن</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {phase === 'park_together' && (
              <div className="mt-3 flex justify-end sm:mt-4">
                <button
                  type="button"
                  onClick={onProceedToAct3}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-l from-amber-300 via-rose-300 to-rose-400 px-5 text-xs font-bold text-[#1a0b16] shadow-[0_0_26px_rgba(240,194,123,0.35)] transition hover:brightness-105 sm:px-6 sm:text-sm"
                >
                  <span>ادامه به پرده سوم</span>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {/* Virtual Joystick & Desktop Hint */}
          {showControls && (
            <div className="pointer-events-auto flex items-end justify-between gap-3 md:justify-end">
              <div className="hud-pill hidden rounded-2xl px-3.5 py-2.5 text-[11px] leading-5 text-rose-100/80 lg:block">
                <p className="font-semibold text-amber-200">راهنمای کنترل</p>
                <p>WASD یا جهت‌ها: حرکت</p>
                <p>کلیک روی زمین: راه رفتن خودکار</p>
                <p>Shift: دویدن · درگ: چرخش دوربین</p>
              </div>

              <p className="text-[10px] text-rose-100/70 md:hidden">
                لمس زمین: حرکت · کشیدن: چرخش دوربین
              </p>

              <div className="flex items-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const next = !sprintLocked;
                    setSprintLocked(next);
                    joystickRef.current.sprint = next;
                  }}
                  className={cn(
                    'hud-pill min-h-10 rounded-full px-3 text-[11px] font-semibold transition',
                    sprintLocked || phase === 'run_to_melissa'
                      ? 'border-amber-300/60 bg-amber-300/25 text-amber-100'
                      : 'text-rose-200/85',
                  )}
                >
                  {phase === 'run_to_melissa' || sprintLocked ? 'دویدن فعال' : 'دویدن'}
                </button>

                <div
                  ref={padRef}
                  role="application"
                  aria-label="جوی‌استیک حرکت شایان در پارک"
                  onPointerDown={(e) => {
                    audioEngine.unlock();
                    pointerIdRef.current = e.pointerId;
                    e.currentTarget.setPointerCapture(e.pointerId);
                    updateJoystick(e.clientX, e.clientY);
                  }}
                  onPointerMove={(e) => {
                    if (pointerIdRef.current === e.pointerId) {
                      updateJoystick(e.clientX, e.clientY);
                    }
                  }}
                  onPointerUp={(e) => {
                    if (pointerIdRef.current === e.pointerId) {
                      resetJoystick();
                    }
                  }}
                  onPointerCancel={resetJoystick}
                  className="joystick-pad relative flex h-20 w-20 items-center justify-center rounded-full border border-rose-200/30 bg-[#140d20]/65 backdrop-blur-md sm:h-24 sm:w-24"
                >
                  <div className="h-8 w-8 rounded-full border border-amber-200/30 bg-white/5 sm:h-9 sm:w-9" />
                  <div
                    className="absolute h-9 w-9 rounded-full border border-amber-200/70 bg-gradient-to-br from-amber-300/70 to-rose-400/70 shadow-lg sm:h-10 sm:w-10"
                    style={{
                      transform: `translate(${joystickVisual.x}px, ${joystickVisual.y}px)`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Native <dialog> with 100% Full Verbatim Act II Text */}
      <dialog
        ref={fullTextDialogRef}
        className="story-dialog pointer-events-auto"
        aria-labelledby="act2-full-text-title"
        onCancel={(e) => {
          e.preventDefault();
          setFullTextOpen(false);
        }}
        onClick={(e) => {
          if (e.target === fullTextDialogRef.current) setFullTextOpen(false);
        }}
      >
        <div className="story-glass-warm max-h-[82dvh] overflow-y-auto rounded-3xl p-5 sm:p-8">
          <div className="mb-4 flex items-center justify-between border-b border-rose-200/15 pb-3">
            <div>
              <p className="text-xs font-semibold text-amber-200">پرده دوم</p>
              <h2 id="act2-full-text-title" className="text-base font-bold text-rose-50 sm:text-xl">
                روزی که رؤیا شکل واقعی گرفت
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setFullTextOpen(false)}
              aria-label="بستن متن کامل پرده دوم"
              className="flex min-h-10 min-w-10 items-center justify-center rounded-full border border-rose-200/20 bg-white/5 text-rose-100 hover:bg-white/15"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <div className="space-y-3.5 text-sm leading-8 text-rose-50/95 sm:text-base sm:leading-9">
            {ACT2_ALL_PARAGRAPHS.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>
        </div>
      </dialog>
    </div>
  );
}
