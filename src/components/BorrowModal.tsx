import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import type {
  AppLanguage,
  Book,
  LibraryPolicySettings,
} from '../types/library.ts';

interface BorrowModalProps {
  language: AppLanguage;
  book: Book | null;
  policy: LibraryPolicySettings;
  onClose: () => void;
  onConfirmBorrow: (book: Book, durationDays: number, notes: string) => void;
}

export function BorrowModal({
  language,
  book,
  policy,
  onClose,
  onConfirmBorrow,
}: BorrowModalProps) {
  const [durationDays, setDurationDays] = useState(
    Math.min(7, policy.maxLoanDays)
  );
  const [notes, setNotes] = useState('');

  if (!book) return null;
  const isEn = language === 'en';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onConfirmBorrow(book, durationDays, notes);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white w-full max-w-md rounded-2xl border border-[#EEDCE2] shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#F4EAEE] flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-[#2D2226]">
            {isEn ? 'Borrow Book' : 'Pinjam Buku'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#8C767F] hover:text-[#2D2226] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="bg-[#FAF2F4] p-3.5 rounded-xl">
            <p className="text-sm font-bold text-[#2D2226]">{book.title}</p>
            <p className="text-xs text-[#6E5A62]">{book.author}</p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5C4951] mb-1">
              {isEn
                ? `Loan Duration (max ${policy.maxLoanDays} days)`
                : `Durasi Pinjam (maks ${policy.maxLoanDays} hari)`}
            </label>
            <input
              type="number"
              min={1}
              max={policy.maxLoanDays}
              value={durationDays}
              onChange={(e) => setDurationDays(Number(e.target.value) || 7)}
              className="w-full h-10 px-3 text-sm rounded-xl border border-[#EEDCE2]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5C4951] mb-1">
              {isEn ? 'Notes (Optional)' : 'Catatan (Opsional)'}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={isEn ? 'Purpose of reading...' : 'Keperluan membaca...'}
              className="w-full p-3 text-sm rounded-xl border border-[#EEDCE2]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#6E5A62] border border-[#EEDCE2] rounded-xl cursor-pointer"
            >
              {isEn ? 'Cancel' : 'Batal'}
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold bg-[#B5536E] hover:bg-[#9E435C] text-white rounded-xl cursor-pointer"
            >
              {isEn ? 'Confirm Borrow' : 'Konfirmasi Pinjam'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
