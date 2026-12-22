import { BookOpen, Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { CHAPTERS } from '@/data/storyContent';
import type { ChapterId } from '@/types/game';
import { cn } from '@/lib/utils';

interface TopHUDProps {
  chapter: ChapterId;
  muted: boolean;
  reducedMotion: boolean;
  onToggleMute: () => void;
  onToggleReducedMotion: () => void;
  onOpenChapterMenu: () => void;
  onJumpToChapter: (id: ChapterId) => void;
}

export function TopHUD({
  chapter,
  muted,
  reducedMotion,
  onToggleMute,
  onToggleReducedMotion,
  onOpenChapterMenu,
  onJumpToChapter,
}: TopHUDProps) {
  const currentMeta =
    CHAPTERS.find((c) => c.id === chapter) ?? {
      id: 'freeroam' as const,
      order: 7,
      actLabel: 'حالت آزاد سه‌بعدی',
      title: 'پارک طلوع بهاری',
      subtitle: 'قدم‌زدن آزاد در راهروی پارک',
    };

  return (
    <header className="safe-top pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-2 px-3 sm:px-5 sm:pt-5">
      {/* Right side (RTL start): Current Chapter & Progress Dots */}
      <div className="pointer-events-auto flex min-w-0 flex-col gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onOpenChapterMenu}
          className="hud-pill group flex min-h-10 items-center gap-2 rounded-full px-3 py-1.5 text-right transition hover:border-amber-200/40 hover:bg-[#1e142e]/85 sm:min-h-11 sm:gap-3 sm:px-4 sm:py-2"
          aria-label="باز کردن فهرست پرده‌های داستان"
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-400/30 to-amber-300/30 text-amber-200 sm:h-7 sm:w-7">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="text-[10px] font-medium text-rose-200/80 sm:text-[11px]">
              {currentMeta.actLabel}
            </span>
            <span className="max-w-[138px] truncate text-[11px] font-semibold text-rose-50 sm:max-w-[260px] sm:text-sm">
              {currentMeta.title}
            </span>
          </span>
        </button>

        {/* Compact Interactive Chapter Progress Track */}
        <nav
          aria-label="مسیر پرده‌های داستان"
          className="hud-pill hidden items-center gap-1.5 self-start rounded-full px-3 py-1.5 sm:flex"
        >
          {CHAPTERS.map((c) => {
            const isActive = c.id === chapter;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onJumpToChapter(c.id)}
                aria-label={`رفتن به ${c.actLabel}: ${c.title}`}
                aria-current={isActive ? 'step' : undefined}
                className={cn(
                  'h-2 rounded-full transition-all duration-300',
                  isActive
                    ? 'w-7 bg-gradient-to-l from-amber-300 to-rose-400 shadow-[0_0_10px_rgba(240,194,123,0.6)]'
                    : 'w-2 bg-rose-100/25 hover:bg-rose-100/60',
                )}
              />
            );
          })}
        </nav>
      </div>

      {/* Left side (RTL end): Utility Controls */}
      <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
        {chapter === 'freeroam' && (
          <button
            type="button"
            onClick={() => onJumpToChapter('act6')}
            className="hud-pill flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium text-amber-100 transition hover:border-amber-200/50 sm:min-h-11 sm:px-3.5 sm:text-xs"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
            <span className="hidden xs:inline sm:inline">صفحه پایانی</span>
          </button>
        )}

        <button
          type="button"
          onClick={onToggleReducedMotion}
          aria-label={reducedMotion ? 'فعال کردن حرکت کامل صحنه' : 'آرام کردن حرکت صحنه'}
          className="hud-pill flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs text-rose-100/85 transition hover:border-rose-200/40 hover:text-white sm:min-h-11 sm:min-w-11 sm:px-3"
        >
          {reducedMotion ? (
            <>
              <Play className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span className="hidden md:inline">حرکت آرام</span>
            </>
          ) : (
            <>
              <Pause className="h-3.5 w-3.5 text-rose-200" aria-hidden="true" />
              <span className="hidden md:inline">توقف انیمیشن</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'روشن کردن موسیقی و صدا' : 'بی‌صدا کردن موسیقی و صدا'}
          className="hud-pill flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs text-rose-100/85 transition hover:border-amber-200/40 hover:text-white sm:min-h-11 sm:min-w-11 sm:px-3"
        >
          {muted ? (
            <VolumeX className="h-4 w-4 text-rose-300/70" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4 text-amber-300" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">{muted ? 'بی‌صدا' : 'صدا'}</span>
        </button>
      </div>
    </header>
  );
}
