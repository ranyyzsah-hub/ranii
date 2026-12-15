import { BookOpen, Trash2 } from 'lucide-react';
import type { AppLanguage, Book, ReadingProgress } from '../types/library.ts';
import { BookCoverArtwork } from './BookCoverArtwork.tsx';

interface UserShelfViewProps {
  language: AppLanguage;
  books: Book[];
  bookmarkedIds: string[];
  progressMap: Record<string, ReadingProgress>;
  onReadBook: (book: Book, chapterIndex?: number) => void;
  onRemoveBookmark: (bookId: string) => void;
  onBrowseCatalog: () => void;
}

export function UserShelfView({
  language,
  books,
  bookmarkedIds,
  progressMap,
  onReadBook,
  onRemoveBookmark,
  onBrowseCatalog,
}: UserShelfViewProps) {
  const isEn = language === 'en';
  const savedBooks = books.filter((b) => bookmarkedIds.includes(b.id));

  if (savedBooks.length === 0) {
    return (
      <div className="bg-white border border-[#EEDCE2] rounded-2xl p-10 text-center space-y-3">
        <p className="text-sm text-[#6E5A62]">
          {isEn
            ? 'Your saved reading shelf is empty.'
            : 'Rak buku tersimpan Anda masih kosong.'}
        </p>
        <button
          type="button"
          onClick={onBrowseCatalog}
          className="px-4 py-2 bg-[#B5536E] text-white text-xs font-semibold rounded-xl cursor-pointer"
        >
          {isEn ? 'Explore Catalog' : 'Jelajahi Katalog'}
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {savedBooks.map((book) => {
        const prog = progressMap[book.id];
        return (
          <article
            key={book.id}
            className="bg-white border border-[#EEDCE2] rounded-2xl overflow-hidden flex flex-col"
          >
            <div className="aspect-[3/4] overflow-hidden bg-[#FAF2F4]">
              <BookCoverArtwork book={book} />
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <h3 className="font-serif text-base font-bold text-[#2D2226] line-clamp-2">
                  {book.title}
                </h3>
                <p className="text-xs text-[#6E5A62] mt-1">{book.author}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onReadBook(book, prog?.chapterIndex ?? 0)}
                  className="flex-1 py-2 bg-[#B5536E] text-white text-xs font-semibold rounded-xl inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Read' : 'Baca'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveBookmark(book.id)}
                  aria-label="Hapus dari rak"
                  className="p-2 rounded-xl border border-[#EEDCE2] text-[#8C767F] hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
