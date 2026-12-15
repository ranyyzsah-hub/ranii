import { useState } from 'react';
import { CheckCircle2, CreditCard } from 'lucide-react';
import type {
  AppLanguage,
  Book,
  FineRecord,
  LibraryPolicySettings,
} from '../types/library.ts';

interface UserFinesViewProps {
  language: AppLanguage;
  fines: FineRecord[];
  books: Book[];
  policy: LibraryPolicySettings;
  onPayFine: (fineId: string, paymentMethod: string) => void;
}

export function UserFinesView({
  language,
  fines,
  books,
  policy,
  onPayFine,
}: UserFinesViewProps) {
  const isEn = language === 'en';
  const [method, setMethod] = useState('QRIS Pustaka');

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#EEDCE2] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6E5A62]">
        <span>
          {isEn ? 'Daily Late Fee Rate:' : 'Tarif Denda Harian:'}{' '}
          <strong className="text-[#2D2226] tabular-nums">
            Rp {policy.dailyFineRate.toLocaleString('id-ID')}/hari
          </strong>
        </span>
        <div className="flex items-center gap-2">
          <span>{isEn ? 'Payment Method:' : 'Metode Bayar:'}</span>
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className="h-8 px-2.5 border border-[#EEDCE2] rounded-lg bg-white text-xs font-medium"
          >
            <option value="QRIS Pustaka">QRIS Pustaka</option>
            <option value="Transfer Bank">Transfer Bank</option>
            <option value="Loket Perpustakaan">Loket Perpustakaan</option>
          </select>
        </div>
      </div>

      {fines.length === 0 ? (
        <div className="bg-white border border-[#EEDCE2] rounded-2xl p-10 text-center text-sm text-[#6E5A62]">
          {isEn ? 'No fine records.' : 'Tidak ada catatan denda.'}
        </div>
      ) : (
        <div className="space-y-3">
          {fines.map((fine) => {
            const book = books.find((b) => b.id === fine.bookId);
            return (
              <div
                key={fine.id}
                className="bg-white border border-[#EEDCE2] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#B5536E]">
                    {fine.id} · {fine.status.replace('_', ' ').toUpperCase()}
                  </p>
                  <h3 className="font-serif text-base font-bold text-[#2D2226]">
                    {book?.title ?? fine.bookId}
                  </h3>
                  <p className="text-xs text-[#6E5A62] tabular-nums">
                    {fine.daysLate} {isEn ? 'days late' : 'hari terlambat'} · Rp{' '}
                    {fine.amount.toLocaleString('id-ID')}
                  </p>
                </div>

                {fine.status === 'belum_lunas' ? (
                  <button
                    type="button"
                    onClick={() => onPayFine(fine.id, method)}
                    className="px-4 py-2 rounded-xl bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Pay Now' : 'Bayar Sekarang'}</span>
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{fine.paymentMethod ?? 'Lunas'}</span>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
