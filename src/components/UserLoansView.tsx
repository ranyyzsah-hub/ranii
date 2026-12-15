import { useState } from 'react';
import { BookOpen, Calendar, RotateCcw } from 'lucide-react';
import type {
  AppLanguage,
  Book,
  LibraryPolicySettings,
  LoanRecord,
  MemberStatus,
} from '../types/library.ts';

interface UserLoansViewProps {
  language: AppLanguage;
  accountStatus: MemberStatus;
  verificationRequestedAt?: string;
  joinedAt: string;
  verificationResendCount?: number;
  loans: LoanRecord[];
  books: Book[];
  policy: LibraryPolicySettings;
  verificationTicket?: string;
  isEphemeralServerless?: boolean;
  onExtendLoan: (loanId: string) => void;
  onReturnLoan: (loanId: string) => void;
  onReadBook: (book: Book) => void;
  onBrowseCatalog: () => void;
  onResendVerification: () => void;
  onApplyActivationCode: (code: string) => Promise<void>;
}

export function UserLoansView({
  language,
  accountStatus,
  loans,
  books,
  verificationTicket,
  onExtendLoan,
  onReturnLoan,
  onReadBook,
  onBrowseCatalog,
  onResendVerification,
  onApplyActivationCode,
}: UserLoansViewProps) {
  const isEn = language === 'en';
  const [actCode, setActCode] = useState('');
  const [actError, setActError] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      {accountStatus === 'menunggu_konfirmasi' && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2 text-xs text-amber-950">
          <p className="font-semibold">
            {isEn
              ? 'Your account is waiting for admin confirmation.'
              : 'Akun Anda menunggu konfirmasi admin.'}
          </p>
          {verificationTicket && (
            <p className="font-mono text-[11px] bg-white p-2 rounded border border-amber-200 break-all">
              {verificationTicket}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onResendVerification}
              className="px-3 py-1.5 bg-amber-600 text-white rounded-lg font-semibold cursor-pointer"
            >
              {isEn ? 'Resend Verification' : 'Kirim Ulang'}
            </button>
            <input
              type="text"
              value={actCode}
              onChange={(e) => setActCode(e.target.value)}
              placeholder="PNA-..."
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
                    err instanceof Error ? err.message : 'Gagal aktivasi'
                  );
                }
              }}
              className="px-3 py-1.5 bg-[#B5536E] text-white rounded-lg font-semibold cursor-pointer"
            >
              {isEn ? 'Activate' : 'Aktifkan'}
            </button>
          </div>
          {actError && <p className="text-red-700">{actError}</p>}
        </div>
      )}

      {loans.length === 0 ? (
        <div className="bg-white border border-[#EEDCE2] rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm text-[#6E5A62]">
            {isEn ? 'You have no loan records yet.' : 'Belum ada riwayat peminjaman.'}
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="px-4 py-2 bg-[#B5536E] text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            {isEn ? 'Browse Catalog' : 'Jelajahi Katalog'}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {loans.map((loan) => {
            const book = books.find((b) => b.id === loan.bookId);
            return (
              <div
                key={loan.id}
                className="bg-white border border-[#EEDCE2] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-[#B5536E]">
                    {loan.id} · {loan.status.toUpperCase()}
                  </p>
                  <h3 className="font-serif text-base font-bold text-[#2D2226]">
                    {book?.title ?? loan.bookId}
                  </h3>
                  <p className="text-xs text-[#6E5A62] flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>
                      {loan.borrowDate} → {loan.dueDate}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {book && (
                    <button
                      type="button"
                      onClick={() => onReadBook(book)}
                      className="px-3 py-1.5 rounded-xl bg-[#FAF2F4] text-[#7D3148] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{isEn ? 'Read' : 'Baca'}</span>
                    </button>
                  )}
                  {loan.status !== 'dikembalikan' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onExtendLoan(loan.id)}
                        className="px-3 py-1.5 rounded-xl border border-[#EEDCE2] text-xs font-semibold text-[#5C4951] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>+7 {isEn ? 'Days' : 'Hari'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onReturnLoan(loan.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#B5536E] text-white text-xs font-semibold cursor-pointer"
                      >
                        {isEn ? 'Return' : 'Kembalikan'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
