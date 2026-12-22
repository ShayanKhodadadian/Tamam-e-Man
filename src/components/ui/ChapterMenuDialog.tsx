import { useEffect, useRef } from 'react';
import { Compass, Gamepad2, Sparkles, X } from 'lucide-react';
import { CHAPTERS, STORY_HEADER } from '@/data/storyContent';
import type { ChapterId } from '@/types/game';
import { cn } from '@/lib/utils';

interface ChapterMenuDialogProps {
  open: boolean;
  currentChapter: ChapterId;
  onClose: () => void;
  onSelectChapter: (chapter: ChapterId) => void;
}

/**
 * Native <dialog> modal following Modern Web Guidance accessibility standards:
 * browser-managed focus trapping, Escape key handling, and automatic inert background.
 */
export function ChapterMenuDialog({
  open,
  currentChapter,
  onClose,
  onSelectChapter,
}: ChapterMenuDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="story-dialog"
      aria-labelledby="chapter-menu-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
    >
      <div className="story-glass-warm max-h-[85vh] overflow-y-auto rounded-3xl p-5 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4 border-b border-rose-200/15 pb-4">
          <div>
            <p className="text-xs font-medium tracking-wide text-amber-200/80">
              {STORY_HEADER.subtitle}
            </p>
            <h2 id="chapter-menu-title" className="mt-1 text-xl font-bold text-rose-50 sm:text-2xl">
              فهرست پرده‌های روایت
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن فهرست پرده‌ها"
            className="flex min-h-10 min-w-10 items-center justify-center rounded-full border border-rose-200/20 bg-white/5 text-rose-100 transition hover:bg-white/15"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ul className="space-y-2.5">
          {CHAPTERS.map((ch) => {
            const isActive = ch.id === currentChapter;
            return (
              <li key={ch.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectChapter(ch.id);
                    onClose();
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-right transition',
                    isActive
                      ? 'border-amber-300/60 bg-gradient-to-l from-amber-300/15 via-rose-400/15 to-transparent'
                      : 'border-rose-200/10 bg-white/[0.03] hover:border-rose-200/30 hover:bg-white/[0.07]',
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-amber-300/90">
                        {ch.actLabel}
                      </span>
                      {ch.isInteractive3D && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/40 bg-amber-400/15 px-2.5 py-0.5 text-[11px] font-medium text-amber-200">
                          <Gamepad2 className="h-3 w-3" aria-hidden="true" />
                          بازی تعاملی سه‌بعدی
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-sm font-bold text-rose-50 sm:text-base">{ch.title}</p>
                    <p className="mt-0.5 text-xs text-rose-200/70">{ch.subtitle}</p>
                  </div>
                  {isActive && (
                    <Sparkles className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}

          <li className="pt-2">
            <button
              type="button"
              onClick={() => {
                onSelectChapter('freeroam');
                onClose();
              }}
              className={cn(
                'flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-right transition',
                currentChapter === 'freeroam'
                  ? 'border-amber-300/60 bg-amber-300/15'
                  : 'border-rose-200/15 bg-rose-500/10 hover:border-amber-200/40 hover:bg-rose-500/15',
              )}
            >
              <div>
                <p className="text-xs font-semibold text-amber-200">حالت آزاد سه‌بعدی</p>
                <p className="mt-0.5 text-sm font-bold text-rose-50">
                  قدم‌زدن آزاد در راهروی پارک طلوع
                </p>
                <p className="mt-0.5 text-xs text-rose-200/75">
                  گشت‌وگذار بدون محدودیت در پارک بهاری و خیابان‌های اطراف
                </p>
              </div>
              <Compass className="h-5 w-5 shrink-0 text-amber-200" aria-hidden="true" />
            </button>
          </li>
        </ul>
      </div>
    </dialog>
  );
}
