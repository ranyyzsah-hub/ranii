import { useState } from 'react';
import { CheckCircle2, ShoppingBag, Trash2, X } from 'lucide-react';
import { Book, Language } from '../data/libraryData';
import { BookCoverArtwork } from './BookCoverArtwork';

interface ReadingBagDrawerProps {
  open: boolean;
  language: Language;
  items: Book[];
  onClose: () => void;
  onRemoveItem: (id: string) => void;
  onClearBag: () => void;
}

export function ReadingBagDrawer({
  open,
  language,
  items,
  onClose,
  onRemoveItem,
  onClearBag,
}: ReadingBagDrawerProps) {
  const [passCode, setPassCode] = useState<string | null>(null);

  if (!open) return null;

  const handleCheckoutGuest = () => {
    const code = `GUEST-${Math.floor(100000 + Math.random() * 900000)}`;
    setPassCode(code);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55"
      role="dialog"
      aria-modal="true"
      aria-label="Guest Reading Bag"
    >
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-[#2b2b2b] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#f7941d]" />
            <h2 className="font-display text-base font-bold">
              {language === 'en'
                ? `Guest Reading Bag (${items.length})`
                : `Tas Baca Tamu (${items.length})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setPassCode(null);
              onClose();
            }}
            aria-label="Close Reading Bag"
            className="p-1.5 text-neutral-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {passCode ? (
            <div className="bg-emerald-50 border border-emerald-200 p-5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                <CheckCircle2 className="w-5 h-5" />
                <span>
                  {language === 'en'
                    ? 'Guest Reading Pass Ready'
                    : 'Akses Baca Tamu Siap Digunakan'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-emerald-900 leading-relaxed">
                {language === 'en'
                  ? `Pass Reference ${passCode} — You may download or read all ${items.length} selected titles immediately without creating an account.`
                  : `Kode Referensi ${passCode} — Anda dapat langsung membaca ${items.length} buku pilihan tanpa perlu login atau mendaftar akun.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClearBag();
                  setPassCode(null);
                  onClose();
                }}
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                {language === 'en' ? 'Done & Clear Bag' : 'Selesai & Kosongkan Tas'}
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center space-y-2">
              <p className="text-sm font-medium text-neutral-700">
                {language === 'en'
                  ? 'Your guest reading bag is empty.'
                  : 'Tas baca Anda masih kosong.'}
              </p>
              <p className="text-xs text-neutral-500">
                {language === 'en'
                  ? 'Click "Add to Cart" on any book to collect titles without logging in.'
                  : 'Klik "Tambah ke Tas" pada buku mana saja tanpa perlu login.'}
              </p>
            </div>
          ) : (
            items.map((book) => (
              <div
                key={book.id}
                className="flex items-start gap-3.5 pb-4 border-b border-neutral-200"
              >
                <div className="w-14 aspect-[3/4] shrink-0 bg-neutral-100 border border-neutral-200 overflow-hidden">
                  <BookCoverArtwork book={book} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-neutral-800 truncate">
                    {book.title}
                  </h3>
                  <p className="text-xs text-neutral-500 truncate mt-0.5">
                    {book.authorFirst} {book.authorLast} · {book.format}
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-1 tabular-nums">
                    {book.publisher} · {book.year}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveItem(book.id)}
                  aria-label={`Remove ${book.title}`}
                  className="p-1.5 text-neutral-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Drawer Footer */}
        {!passCode && items.length > 0 && (
          <div className="p-6 border-t border-neutral-200 bg-neutral-50 space-y-3">
            <div className="flex items-center justify-between text-xs text-neutral-600">
              <span>
                {language === 'en' ? 'Access Mode' : 'Mode Akses'}
              </span>
              <span className="font-semibold text-neutral-900">
                {language === 'en' ? 'Free Guest Pass (No Login)' : 'Akses Tamu Gratis'}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckoutGuest}
              className="w-full py-3 bg-[#f7941d] hover:bg-[#e58512] text-white text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer"
            >
              {language === 'en'
                ? 'Generate Guest Reading Pass'
                : 'Buat Akses Baca Tamu'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
