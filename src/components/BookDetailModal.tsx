import { Bookmark, BookOpen, Calendar, Check, X } from 'lucide-react';
import type {
  AppLanguage,
  Book,
  MemberStatus,
  ReadingProgress,
} from '../types/library.ts';
import { BookCoverArtwork } from './BookCoverArtwork.tsx';

interface BookDetailModalProps {
  language: AppLanguage;
  accountStatus?: MemberStatus;
  book: Book | null;
  isBookmarked: boolean;
  isBorrowedByUser: boolean;
  progress?: ReadingProgress;
  guestMode?: boolean;
  onClose: () => void;
  onToggleBookmark: (bookId: string) => void;
  onBorrowBook: (book: Book) => void;
  onReadChapter: (book: Book, chapterIndex?: number) => void;
}

export function BookDetailModal({
  language,
  accountStatus = 'aktif',
  book,
  isBookmarked,
  isBorrowedByUser,
  progress,
  guestMode = false,
  onClose,
  onToggleBookmark,
  onBorrowBook,
  onReadChapter,
}: BookDetailModalProps) {
  if (!book) return null;
  const isEn = language === 'en';
  const resumeIdx = progress?.chapterIndex ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border border-[#EEDCE2]">
        <div className="px-6 py-4 border-b border-[#F4EAEE] flex items-center justify-between">
          <span className="text-xs font-semibold text-[#8C767F]">
            {book.catalogNumber} · {book.category}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 text-[#8C767F] hover:text-[#2D2226] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-4 aspect-[3/4] w-full max-w-[230px] mx-auto rounded-xl overflow-hidden border border-[#EEDCE2]">
            <BookCoverArtwork book={book} />
          </div>

          <div className="md:col-span-8 space-y-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#2D2226]">
                {book.title}
              </h2>
              <p className="text-sm text-[#6E5A62] mt-1">{book.subtitle}</p>
              <p className="text-xs font-semibold text-[#B5536E] mt-2">
                {book.author} · {book.publisher} ({book.year})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E5A62] pb-3 border-b border-[#F4EAEE]">
              <span className="tabular-nums">
                {book.pages} {isEn ? 'pages' : 'hlm'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">ISBN {book.isbn}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {isEn ? 'Available' : 'Tersedia'}: {book.availableStock}/{book.stock}
              </span>
            </div>

            <blockquote className="text-sm italic text-[#5C4951] bg-[#FAF2F4] p-3.5 rounded-xl">
              “{book.featuredQuote}”
            </blockquote>

            <p className="text-sm text-[#3F3136] leading-relaxed">
              {book.synopsis}
            </p>

            {book.chapters.length > 0 && (
              <div className="space-y-2 pt-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#8C767F]">
                  {isEn ? 'Chapters' : 'Daftar Bab'} ({book.chapters.length})
                </p>
                <div className="space-y-1.5">
                  {book.chapters.map((ch, idx) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => onReadChapter(book, idx)}
                      className="w-full text-left px-3.5 py-2 rounded-xl border border-[#F4EAEE] hover:border-[#B5536E] flex items-center justify-between text-xs cursor-pointer"
                    >
                      <span className="font-medium text-[#2D2226] truncate">
                        {ch.number}: {ch.title}
                      </span>
                      <span className="text-[#8C767F] shrink-0 ml-2 tabular-nums">
                        {ch.readingTimeMinutes} {isEn ? 'min' : 'mnt'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[#F4EAEE] flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onReadChapter(book, resumeIdx)}
                className="px-4 py-2.5 rounded-xl bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>
                  {isEn ? 'Read Digital Edition' : 'Baca Edisi Digital'}
                </span>
              </button>

              {!guestMode && (
                <>
                  <button
                    type="button"
                    disabled={
                      isBorrowedByUser ||
                      book.availableStock <= 0 ||
                      accountStatus !== 'aktif'
                    }
                    onClick={() => onBorrowBook(book)}
                    className="px-4 py-2.5 rounded-xl border border-[#EEDCE2] text-xs font-semibold text-[#7D3148] hover:bg-[#FAF2F4] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isBorrowedByUser ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>{isEn ? 'Borrowed' : 'Sedang Dipinjam'}</span>
                      </>
                    ) : (
                      <>
                        <Calendar className="w-4 h-4" />
                        <span>{isEn ? 'Borrow Book' : 'Pinjam Buku'}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleBookmark(book.id)}
                    className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      isBookmarked
                        ? 'bg-[#FAF2F4] border-[#B5536E] text-[#B5536E]'
                        : 'border-[#EEDCE2] text-[#6E5A62]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" />
                    <span>
                      {isBookmarked
                        ? isEn
                          ? 'Saved'
                          : 'Tersimpan'
                        : isEn
                          ? 'Save'
                          : 'Simpan'}
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
