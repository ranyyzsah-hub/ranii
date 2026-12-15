import { useState } from 'react';
import { BookOpen, Check, ShoppingBag, X } from 'lucide-react';
import { Book, Language } from '../data/libraryData';
import { BookCoverArtwork } from './BookCoverArtwork';

interface BookDetailModalProps {
  book: Book | null;
  language: Language;
  inCart: boolean;
  onClose: () => void;
  onAddToCart: (book: Book) => void;
}

export function BookDetailModal({
  book,
  language,
  inCart,
  onClose,
  onAddToCart,
}: BookDetailModalProps) {
  const [readingSample, setReadingSample] = useState(false);

  if (!book) return null;

  const authorFull = [book.authorFirst, book.authorMiddle, book.authorLast]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-detail-title"
    >
      <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl border border-neutral-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-neutral-50">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            {book.category} · {book.format}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Book Preview"
            className="p-1.5 text-neutral-500 hover:text-neutral-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Cover Column */}
          <div className="md:col-span-4 aspect-[3/4] w-full max-w-[240px] mx-auto bg-neutral-100 border border-neutral-200 overflow-hidden">
            <BookCoverArtwork book={book} />
          </div>

          {/* Info & Sample Reader Column */}
          <div className="md:col-span-8 flex flex-col">
            <h2
              id="book-detail-title"
              className="font-display text-2xl font-bold text-neutral-900 leading-tight"
            >
              {book.title}
            </h2>
            <p className="text-sm font-medium text-[#c76d06] mt-1">
              {language === 'en' ? 'By' : 'Oleh'} {authorFull}
            </p>

            {/* Unboxed Metadata Line */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500 mt-3 pb-4 border-b border-neutral-200">
              <span>{book.publisher}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{book.year}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {book.pages} {language === 'en' ? 'pages' : 'halaman'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">ISBN {book.isbn}</span>
            </div>

            {readingSample ? (
              <div className="mt-4 bg-amber-50/50 border border-amber-200/80 p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#c76d06]">
                    {language === 'en'
                      ? 'Guest Sample Reader (No Login Needed)'
                      : 'Pratinjau Baca Tamu (Tanpa Login)'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setReadingSample(false)}
                    className="text-xs font-semibold text-neutral-600 hover:text-neutral-900 cursor-pointer"
                  >
                    {language === 'en' ? 'Back to Summary' : 'Kembali ke Ringkasan'}
                  </button>
                </div>
                <p
                  className="text-sm sm:text-base text-neutral-800 leading-relaxed"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  {book.sampleExcerpt}
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
                  {language === 'en' ? 'Synopsis' : 'Sinopsis'}
                </h3>
                <p className="text-sm text-neutral-700 leading-relaxed">
                  {book.synopsis}
                </p>
              </div>
            )}

            {/* Primary Actions */}
            <div className="mt-6 pt-4 border-t border-neutral-200 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onAddToCart(book)}
                className={`px-5 py-2.5 text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer inline-flex items-center gap-2 ${
                  inCart
                    ? 'bg-neutral-900 text-white'
                    : 'bg-[#f7941d] hover:bg-[#e58512] text-white'
                }`}
              >
                {inCart ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>
                      {language === 'en' ? 'Added to Reading Bag' : 'Sudah di Tas Baca'}
                    </span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {language === 'en' ? 'Add to Reading Bag' : 'Tambah ke Tas Baca'}
                    </span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setReadingSample((prev) => !prev)}
                className="px-5 py-2.5 text-xs font-bold tracking-wider uppercase border border-neutral-300 text-neutral-800 hover:border-[#f7941d] hover:text-[#f7941d] transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                <span>
                  {readingSample
                    ? language === 'en'
                      ? 'Hide Sample'
                      : 'Tutup Pratinjau'
                    : language === 'en'
                      ? 'Read Sample Chapter'
                      : 'Baca Pratinjau Gratis'}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
