import { BookOpen, Trash2 } from 'lucide-react';
import type {
  AppLanguage,
  Book,
  ReadingHistoryLog,
  ReadingProgress,
} from '../types/library.ts';

interface UserHistoryViewProps {
  language: AppLanguage;
  books: Book[];
  progressMap: Record<string, ReadingProgress>;
  historyLogs: ReadingHistoryLog[];
  onReadBook: (book: Book, chapterIndex?: number) => void;
  onClearHistory: () => void;
  onBrowseCatalog: () => void;
}

export function UserHistoryView({
  language,
  books,
  progressMap,
  historyLogs,
  onReadBook,
  onClearHistory,
  onBrowseCatalog,
}: UserHistoryViewProps) {
  const isEn = language === 'en';

  if (historyLogs.length === 0) {
    return (
      <div className="bg-white border border-[#EEDCE2] rounded-2xl p-10 text-center space-y-3">
        <p className="text-sm text-[#6E5A62]">
          {isEn ? 'No reading history recorded.' : 'Belum ada historis membaca.'}
        </p>
        <button
          type="button"
          onClick={onBrowseCatalog}
          className="px-4 py-2 bg-[#B5536E] text-white text-xs font-semibold rounded-xl cursor-pointer"
        >
          {isEn ? 'Browse Books' : 'Buka Katalog'}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onClearHistory}
          className="px-3.5 py-2 rounded-xl border border-[#EEDCE2] text-xs font-semibold text-[#7D3148] hover:bg-[#FAF2F4] inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{isEn ? 'Clear History' : 'Bersihkan Historis'}</span>
        </button>
      </div>

      <div className="space-y-3">
        {historyLogs.map((log) => {
          const book = books.find((b) => b.id === log.bookId);
          return (
            <div
              key={log.id}
              className="bg-white border border-[#EEDCE2] rounded-2xl p-4 flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#B5536E]">
                  {log.chapterNumber} · {log.durationMinutes} mnt
                </p>
                <h3 className="font-serif text-base font-bold text-[#2D2226] truncate">
                  {book?.title ?? log.bookId}
                </h3>
                <p className="text-xs text-[#6E5A62] truncate">
                  {log.chapterTitle}
                </p>
              </div>
              {book && (
                <button
                  type="button"
                  onClick={() =>
                    onReadBook(book, progressMap[book.id]?.chapterIndex ?? 0)
                  }
                  className="px-3.5 py-2 rounded-xl bg-[#B5536E] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Resume' : 'Lanjut'}</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
