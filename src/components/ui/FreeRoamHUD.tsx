import { useRef, useState } from 'react';
import { CloudRain, Music2, Pause, Play, Sparkles } from 'lucide-react';
import { audioEngine } from '@/lib/audioEngine';
import type { ChapterId, MusicChoiceId } from '@/types/game';

interface FreeRoamHUDProps {
  joystickRef: React.MutableRefObject<{ x: number; y: number; sprint: boolean }>;
  selectedMusic: MusicChoiceId | null;
  isMusicPlaying: boolean;
  onToggleMusicPlay: () => void;
  onGoToChapter: (chapter: ChapterId) => void;
}

export function FreeRoamHUD({
  joystickRef,
  selectedMusic,
  isMusicPlaying,
  onToggleMusicPlay,
  onGoToChapter,
}: FreeRoamHUDProps) {
  const [visual, setVisual] = useState({ x: 0, y: 0 });
  const padRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);

  const updateStick = (clientX: number, clientY: number) => {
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
    setVisual({ x: vx, y: vy });
    joystickRef.current.x = vx / maxR;
    joystickRef.current.y = vy / maxR;
  };

  const resetStick = () => {
    pointerIdRef.current = null;
    setVisual({ x: 0, y: 0 });
    joystickRef.current.x = 0;
    joystickRef.current.y = 0;
  };

  return (
    <div className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 px-3 sm:p-6">
      <div className="pointer-events-auto flex max-w-[245px] flex-col gap-2 sm:max-w-md">
        {selectedMusic && (
          <div className="hud-pill flex items-center justify-between gap-2 rounded-2xl px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={onToggleMusicPlay}
                aria-label={isMusicPlaying ? 'توقف موزیک' : 'پخش موزیک'}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-300/25 text-amber-100"
              >
                {isMusicPlaying ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              <span className="truncate text-xs font-semibold text-rose-50">
                {selectedMusic === 'indigo_night' ? 'Indigo Night · باران' : 'UP · قلب آبی 🩵'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onGoToChapter('music_choice')}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-200/20 bg-white/10 px-2.5 py-1 text-[10px] text-amber-100 hover:bg-white/20"
            >
              <Music2 className="h-3 w-3" aria-hidden="true" />
              <span>تغییر</span>
            </button>
          </div>
        )}

        <div className="story-glass rounded-2xl p-3 sm:p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-200 sm:text-xs">
            {selectedMusic === 'indigo_night' ? (
              <CloudRain className="h-3.5 w-3.5 shrink-0 text-indigo-200" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {selectedMusic === 'indigo_night'
                ? 'حالت آزاد سه‌بعدی · پارک بارانی'
                : selectedMusic === 'up'
                  ? 'حالت آزاد سه‌بعدی · آسمان قلب آبی 🩵'
                  : 'حالت آزاد سه‌بعدی · پارک طلوع'}
            </span>
          </p>
          <p className="mt-1 text-[11px] leading-5 text-rose-100/85 sm:text-xs sm:leading-6">
            آزادانه در پارک و خیابان قدم بزن. لمس زمین یا جوی‌استیک برای حرکت، و کشیدن صفحه برای چرخش دوربین.
          </p>
        </div>
      </div>

      <div
        ref={padRef}
        role="application"
        aria-label="جوی‌استیک گشت‌وگذار آزاد"
        onPointerDown={(e) => {
          audioEngine.unlock();
          pointerIdRef.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (pointerIdRef.current === e.pointerId) updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (pointerIdRef.current === e.pointerId) resetStick();
        }}
        onPointerCancel={resetStick}
        className="joystick-pad pointer-events-auto relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-rose-200/30 bg-[#140d20]/65 backdrop-blur-md sm:h-24 sm:w-24"
      >
        <div className="h-8 w-8 rounded-full border border-amber-200/30 bg-white/5 sm:h-9 sm:w-9" />
        <div
          className="absolute h-9 w-9 rounded-full border border-amber-200/70 bg-gradient-to-br from-amber-300/70 to-rose-400/70 shadow-lg sm:h-10 sm:w-10"
          style={{ transform: `translate(${visual.x}px, ${visual.y}px)` }}
        />
      </div>
    </div>
  );
}
