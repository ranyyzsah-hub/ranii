import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import type {
  AppLanguage,
  Book,
  ReaderSettings,
} from '../types/library.ts';

interface BookReaderProps {
  language: AppLanguage;
  book: Book;
  chapterIndex: number;
  isBookmarked: boolean;
  settings: ReaderSettings;
  completedChapters: string[];
  guestMode?: boolean;
  onClose: () => void;
  onChangeChapter: (index: number) => void;
  onMarkChapterComplete: (chapterId: string) => void;
  onToggleBookmark: () => void;
  onUpdateSettings: (settings: ReaderSettings) => void;
}

export function BookReader({
  language,
  book,
  chapterIndex,
  isBookmarked,
  settings,
  completedChapters,
  guestMode = false,
  onClose,
  onChangeChapter,
  onMarkChapterComplete,
  onToggleBookmark,
  onUpdateSettings,
}: BookReaderProps) {
  const isEn = language === 'en';
  const chapter = book.chapters[chapterIndex] ?? book.chapters[0];

  const themeClass =
    settings.theme === 'malam'
      ? 'bg-[#1D1A1C] text-[#EDE6E8]'
      : settings.theme === 'terang'
        ? 'bg-white text-[#222222]'
        : 'bg-[#FBF6F0] text-[#2D2226]';

  const sizeClass =
    settings.fontSize === 'kecil'
      ? 'text-sm leading-relaxed'
      : settings.fontSize === 'besar'
        ? 'text-lg leading-loose'
        : 'text-base leading-relaxed';

  const fontClass =
    settings.fontFamily === 'sans' ? 'font-sans' : 'font-serif';

  if (!chapter) return null;

  const isDone = completedChapters.includes(chapter.id);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col ${themeClass}`}
      role="dialog"
      aria-modal="true"
    >
      {/* Top Reader Toolbar */}
      <div className="px-4 sm:px-8 h-14 border-b border-current/10 flex items-center justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <p className="text-xs font-bold truncate">{book.title}</p>
          <p className="text-[11px] opacity-70 truncate">
            {chapter.number} · {chapter.title}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Theme toggle */}
          <div className="hidden sm:inline-flex items-center gap-1 border border-current/15 rounded-lg p-0.5 text-[11px]">
            {(['hangat', 'terang', 'malam'] as const).map((th) => (
              <button
                key={th}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, theme: th })}
                className={`px-2 py-1 rounded capitalize cursor-pointer ${
                  settings.theme === th
                    ? 'bg-[#B5536E] text-white'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                {th}
              </button>
            ))}
          </div>

          {/* Font size */}
          <div className="hidden md:inline-flex items-center gap-1 border border-current/15 rounded-lg p-0.5 text-[11px]">
            {(['kecil', 'sedang', 'besar'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onUpdateSettings({ ...settings, fontSize: sz })}
                className={`px-2 py-1 rounded capitalize cursor-pointer ${
                  settings.fontSize === sz
                    ? 'bg-[#B5536E] text-white'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                {sz === 'kecil' ? 'A-' : sz === 'besar' ? 'A+' : 'A'}
              </button>
            ))}
          </div>

          {!guestMode && (
            <button
              type="button"
              onClick={onToggleBookmark}
              aria-label="Toggle Bookmark"
              className={`p-2 rounded-lg border border-current/15 cursor-pointer ${
                isBookmarked ? 'text-[#B5536E]' : 'opacity-75'
              }`}
            >
              <Bookmark className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Reader"
            className="p-2 rounded-lg border border-current/15 hover:opacity-80 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Reading Body */}
      <div className="flex-1 overflow-y-auto px-5 sm:px-8 py-10">
        <article className={`max-w-2xl mx-auto space-y-6 ${fontClass}`}>
          <header className="space-y-2 pb-6 border-b border-current/10">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#B5536E]">
              {chapter.number} · {chapter.readingTimeMinutes} {isEn ? 'min read' : 'menit baca'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold leading-snug">
              {chapter.title}
            </h1>
          </header>

          <div className={`space-y-5 ${sizeClass}`}>
            {chapter.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {chapter.editorNote && (
            <aside className="p-4 rounded-xl border border-current/15 text-xs opacity-80">
              {chapter.editorNote}
            </aside>
          )}

          {!guestMode && (
            <div className="pt-4">
              <button
                type="button"
                onClick={() => onMarkChapterComplete(chapter.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 cursor-pointer ${
                  isDone
                    ? 'bg-emerald-600 text-white'
                    : 'border border-current/20 hover:border-[#B5536E]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {isDone
                    ? isEn
                      ? 'Chapter Completed'
                      : 'Bab Selesai Dibaca'
                    : isEn
                      ? 'Mark Chapter Complete'
                      : 'Tandai Bab Selesai'}
                </span>
              </button>
            </div>
          )}
        </article>
      </div>

      {/* Bottom Chapter Navigation */}
      <div className="px-4 sm:px-8 h-14 border-t border-current/10 flex items-center justify-between shrink-0">
        <button
          type="button"
          disabled={chapterIndex <= 0}
          onClick={() => onChangeChapter(chapterIndex - 1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold disabled:opacity-35 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{isEn ? 'Previous Chapter' : 'Bab Sebelumnya'}</span>
        </button>

        <span className="text-xs opacity-70 tabular-nums">
          {chapterIndex + 1} / {book.chapters.length}
        </span>

        <button
          type="button"
          disabled={chapterIndex >= book.chapters.length - 1}
          onClick={() => onChangeChapter(chapterIndex + 1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold disabled:opacity-35 cursor-pointer"
        >
          <span>{isEn ? 'Next Chapter' : 'Bab Berikutnya'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
