import { useState } from 'react';
import { Bookmark, BookOpen, CheckCircle2, Search } from 'lucide-react';
import { BOOK_CATEGORIES } from '../data/books.ts';
import type {
  AppLanguage,
  Book,
  BookCategory,
  LoanRecord,
  ReadingProgress,
  SortOption,
  UserProfile,
} from '../types/library.ts';
import { BookCoverArtwork } from './BookCoverArtwork.tsx';

interface UserCatalogViewProps {
  language: AppLanguage;
  books: Book[];
  allBooksCount: number;
  userProfile: UserProfile;
  activeLoans: LoanRecord[];
  unpaidFineTotal: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: BookCategory;
  onCategoryChange: (c: BookCategory) => void;
  sortBy: SortOption;
  onSortChange: (s: SortOption) => void;
  bookmarkedIds: string[];
  progressMap: Record<string, ReadingProgress>;
  onToggleBookmark: (bookId: string) => void;
  onSelectDetail: (book: Book) => void;
  onReadBook: (book: Book) => void;
  onBorrowBook: (book: Book) => void;
  onNavigateLoans: () => void;
  onNavigateFines: () => void;
  verificationTicket?: string;
  isEphemeralServerless?: boolean;
  onResendVerification: () => void;
  onApplyActivationCode: (code: string) => Promise<void>;
}

export function UserCatalogView({
  language,
  books,
  allBooksCount,
  userProfile,
  activeLoans,
  unpaidFineTotal,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  sortBy,
  onSortChange,
  bookmarkedIds,
  onToggleBookmark,
  onSelectDetail,
  onReadBook,
  onBorrowBook,
  onNavigateLoans,
  onNavigateFines,
  verificationTicket,
  onResendVerification,
  onApplyActivationCode,
}: UserCatalogViewProps) {
  const isEn = language === 'en';
  const [actCode, setActCode] = useState('');
  const [actError, setActError] = useState<string | null>(null);

  const activeBorrowedCount = activeLoans.filter(
    (l) => l.status !== 'dikembalikan'
  ).length;

  return (
    <div className="space-y-6">
      {userProfile.status === 'menunggu_konfirmasi' && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2.5 text-xs text-amber-950">
          <p className="font-semibold">
            {isEn
              ? 'Account awaiting admin confirmation before borrowing physical/loan slots.'
              : 'Akun menunggu konfirmasi admin sebelum dapat meminjam buku.'}
          </p>
          {verificationTicket && (
            <p className="font-mono text-[11px] bg-white p-2 rounded border border-amber-200 break-all">
              Kode Pendaftaran: {verificationTicket}
            </p>
          )}
          <div className="flex flex-wrap gap-2 items-center">
            <button
              type="button"
              onClick={onResendVerification}
              className="px-3 py-1.5 bg-amber-600 text-white rounded-lg font-semibold cursor-pointer"
            >
              {isEn ? 'Resend Request' : 'Kirim Ulang Verifikasi'}
            </button>
            <input
              type="text"
              value={actCode}
              onChange={(e) => setActCode(e.target.value)}
              placeholder="Tempel kode aktivasi PNA-..."
              className="h-8 px-2.5 bg-white border border-amber-300 rounded-lg text-xs"
            />
            <button
              type="button"
              onClick={async () => {
                setActError(null);
                try {
                  await onApplyActivationCode(actCode);
                  setActCode('');
                } catch (err) {
                  setActError(
                    err instanceof Error ? err.message : 'Kode aktivasi invalid'
                  );
                }
              }}
              className="px-3 py-1.5 bg-[#B5536E] text-white rounded-lg font-semibold cursor-pointer"
            >
              Aktifkan
            </button>
          </div>
          {actError && <p className="text-red-700 font-medium">{actError}</p>}
        </div>
      )}

      {/* Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#EEDCE2] rounded-2xl p-4">
          <p className="text-xs text-[#8C767F]">
            {isEn ? 'Catalog Books' : 'Total Koleksi'}
          </p>
          <p className="text-2xl font-bold text-[#2D2226] tabular-nums mt-1">
            {allBooksCount}
          </p>
        </div>
        <button
          type="button"
          onClick={onNavigateLoans}
          className="text-left bg-white border border-[#EEDCE2] hover:border-[#B5536E] rounded-2xl p-4 cursor-pointer"
        >
          <p className="text-xs text-[#8C767F]">
            {isEn ? 'Active Loans' : 'Pinjaman Aktif'}
          </p>
          <p className="text-2xl font-bold text-[#2D2226] tabular-nums mt-1">
            {activeBorrowedCount}
          </p>
        </button>
        <button
          type="button"
          onClick={onNavigateFines}
          className="text-left bg-white border border-[#EEDCE2] hover:border-[#B5536E] rounded-2xl p-4 cursor-pointer"
        >
          <p className="text-xs text-[#8C767F]">
            {isEn ? 'Unpaid Fines' : 'Tagihan Denda'}
          </p>
          <p className="text-2xl font-bold text-[#B5536E] tabular-nums mt-1">
            Rp {unpaidFineTotal.toLocaleString('id-ID')}
          </p>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#EEDCE2] rounded-2xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8C767F] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={
              isEn
                ? 'Search title, author, category...'
                : 'Cari judul, penulis, kategori...'
            }
            className="w-full h-10 pl-9 pr-3 text-sm rounded-xl border border-[#EEDCE2] focus:border-[#B5536E] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value as BookCategory)}
            className="h-10 px-3 text-xs font-semibold rounded-xl border border-[#EEDCE2] bg-white"
          >
            {BOOK_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="h-10 px-3 text-xs font-semibold rounded-xl border border-[#EEDCE2] bg-white"
          >
            <option value="terbaru">{isEn ? 'Newest' : 'Terbaru'}</option>
            <option value="populer">{isEn ? 'Popular' : 'Terpopuler'}</option>
            <option value="judul">{isEn ? 'Title A-Z' : 'Judul A-Z'}</option>
          </select>
        </div>
      </div>

      {/* Books Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {books.map((book) => {
          const isSaved = bookmarkedIds.includes(book.id);
          const isBorrowed = activeLoans.some(
            (l) => l.bookId === book.id && l.status !== 'dikembalikan'
          );
          return (
            <article
              key={book.id}
              className="bg-white border border-[#EEDCE2] rounded-2xl overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => onSelectDetail(book)}
                className="aspect-[3/4] w-full overflow-hidden bg-[#FAF2F4] cursor-pointer"
              >
                <BookCoverArtwork book={book} />
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold text-[#B5536E]">
                    {book.category}
                  </p>
                  <h3 className="font-serif text-base font-bold text-[#2D2226] line-clamp-2 mt-0.5">
                    {book.title}
                  </h3>
                  <p className="text-xs text-[#6E5A62] mt-1 truncate">
                    {book.author}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#F4EAEE]">
                  <button
                    type="button"
                    onClick={() => onReadBook(book)}
                    className="flex-1 py-2 rounded-xl bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Read' : 'Baca'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={
                      isBorrowed ||
                      book.availableStock <= 0 ||
                      userProfile.status !== 'aktif'
                    }
                    onClick={() => onBorrowBook(book)}
                    className="px-3 py-2 rounded-xl border border-[#EEDCE2] text-xs font-semibold text-[#7D3148] hover:bg-[#FAF2F4] disabled:opacity-45 cursor-pointer"
                  >
                    {isBorrowed ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : isEn ? (
                      'Borrow'
                    ) : (
                      'Pinjam'
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleBookmark(book.id)}
                    aria-label="Toggle Bookmark"
                    className={`p-2 rounded-xl border cursor-pointer ${
                      isSaved
                        ? 'bg-[#FAF2F4] border-[#B5536E] text-[#B5536E]'
                        : 'border-[#EEDCE2] text-[#8C767F]'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
