import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Plus,
  Receipt,
  UserCheck,
  Users,
} from 'lucide-react';
import type {
  AdminNavTab,
  AppLanguage,
  Book,
  FineRecord,
  LoanRecord,
  MemberRecord,
} from '../types/library.ts';

interface AdminDashboardViewProps {
  language: AppLanguage;
  books: Book[];
  loans: LoanRecord[];
  fines: FineRecord[];
  membersCount: number;
  pendingMembers: MemberRecord[];
  onNavigateTab: (tab: AdminNavTab) => void;
  onQuickAddBook: () => void;
  onApproveLoan: (loanId: string) => void;
  onReturnLoan: (loanId: string) => void;
  onActivateMember: (memberId: string) => void | Promise<string | undefined>;
}

export function AdminDashboardView({
  language,
  books,
  loans,
  fines,
  membersCount,
  pendingMembers,
  onNavigateTab,
  onQuickAddBook,
  onApproveLoan,
  onReturnLoan,
  onActivateMember,
}: AdminDashboardViewProps) {
  const isEn = language === 'en';
  const activeLoans = loans.filter(
    (l) => l.status === 'dipinjam' || l.status === 'terlambat'
  );
  const pendingLoans = loans.filter((l) => l.status === 'menunggu');
  const unpaidFinesTotal = fines
    .filter((f) => f.status === 'belum_lunas')
    .reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigateTab('buku')}
          className="text-left bg-white border border-[#EEDCE2] hover:border-[#B5536E] rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#8C767F]">
              {isEn ? 'Total Titles' : 'Total Judul Buku'}
            </span>
            <BookOpen className="w-4 h-4 text-[#B5536E]" />
          </div>
          <p className="text-2xl font-bold tabular-nums text-[#2D2226]">
            {books.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('peminjaman')}
          className="text-left bg-white border border-[#EEDCE2] hover:border-[#B5536E] rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#8C767F]">
              {isEn ? 'Active Loans' : 'Pinjaman Aktif'}
            </span>
            <ClipboardList className="w-4 h-4 text-[#B5536E]" />
          </div>
          <p className="text-2xl font-bold tabular-nums text-[#2D2226]">
            {activeLoans.length}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('denda')}
          className="text-left bg-white border border-[#EEDCE2] hover:border-[#B5536E] rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#8C767F]">
              {isEn ? 'Unpaid Fines' : 'Tagihan Denda'}
            </span>
            <Receipt className="w-4 h-4 text-[#B5536E]" />
          </div>
          <p className="text-2xl font-bold tabular-nums text-[#2D2226]">
            Rp {unpaidFinesTotal.toLocaleString('id-ID')}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('anggota')}
          className="text-left bg-white border border-[#EEDCE2] hover:border-[#B5536E] rounded-2xl p-5 transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#8C767F]">
              {isEn ? 'Registered Members' : 'Anggota Terdaftar'}
            </span>
            <Users className="w-4 h-4 text-[#B5536E]" />
          </div>
          <p className="text-2xl font-bold tabular-nums text-[#2D2226]">
            {membersCount}
          </p>
        </button>
      </div>

      {/* Quick Actions */}
      <div className="bg-white border border-[#EEDCE2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-serif text-lg font-bold text-[#2D2226]">
            {isEn ? 'Librarian Operations Desk' : 'Meja Operasional Pustakawan'}
          </h3>
          <p className="text-xs text-[#6E5A62] mt-0.5">
            {isEn
              ? 'Manage catalog titles, confirm waiting members, and process loans.'
              : 'Kelola koleksi buku, konfirmasi anggota baru, serta verifikasi sirkulasi.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onQuickAddBook}
          className="px-4 py-2.5 bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{isEn ? 'Add New Book' : 'Tambah Buku Baru'}</span>
        </button>
      </div>

      {/* Queues Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Member Confirmations */}
        <div className="bg-white border border-[#EEDCE2] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-serif text-base font-bold text-[#2D2226] flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#B5536E]" />
              <span>
                {isEn ? 'Pending Member Queue' : 'Antrean Konfirmasi Anggota'}
              </span>
            </h4>
            <button
              type="button"
              onClick={() => onNavigateTab('anggota')}
              className="text-xs font-semibold text-[#B5536E] hover:underline cursor-pointer"
            >
              {isEn ? 'View All' : 'Lihat Semua'}
            </button>
          </div>

          {pendingMembers.length === 0 ? (
            <p className="text-xs text-[#8C767F] py-6 text-center">
              {isEn
                ? 'All member registrations are confirmed.'
                : 'Tidak ada pendaftaran anggota yang menunggu konfirmasi.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {pendingMembers.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-xl border border-[#F4EAEE] bg-[#FDF9FA] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#2D2226] truncate">
                      {m.name}
                    </p>
                    <p className="text-xs text-[#6E5A62] truncate">
                      {m.memberCode} · {m.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void onActivateMember(m.id)}
                    className="px-3 py-1.5 bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-semibold rounded-lg shrink-0 cursor-pointer"
                  >
                    {isEn ? 'Activate' : 'Aktifkan'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Loan Action Queue */}
        <div className="bg-white border border-[#EEDCE2] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-serif text-base font-bold text-[#2D2226] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#B5536E]" />
              <span>
                {isEn
                  ? 'Loans Requiring Attention'
                  : 'Sirkulasi Pinjaman Terbaru'}
              </span>
            </h4>
            <button
              type="button"
              onClick={() => onNavigateTab('peminjaman')}
              className="text-xs font-semibold text-[#B5536E] hover:underline cursor-pointer"
            >
              {isEn ? 'Manage Loans' : 'Kelola Pinjaman'}
            </button>
          </div>

          {pendingLoans.length === 0 && activeLoans.length === 0 ? (
            <p className="text-xs text-[#8C767F] py-6 text-center">
              {isEn
                ? 'No pending or active loans right now.'
                : 'Belum ada transaksi peminjaman aktif saat ini.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {[...pendingLoans, ...activeLoans].slice(0, 4).map((loan) => {
                const book = books.find((b) => b.id === loan.bookId);
                return (
                  <div
                    key={loan.id}
                    className="p-3 rounded-xl border border-[#F4EAEE] bg-[#FDF9FA] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#2D2226] truncate">
                        {book?.title ?? loan.bookId}
                      </p>
                      <p className="text-xs text-[#6E5A62] truncate">
                        {loan.memberName} ·{' '}
                        <span className="font-medium uppercase">
                          {loan.status}
                        </span>
                      </p>
                    </div>
                    {loan.status === 'menunggu' ? (
                      <button
                        type="button"
                        onClick={() => onApproveLoan(loan.id)}
                        className="px-3 py-1.5 bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-semibold rounded-lg shrink-0 cursor-pointer"
                      >
                        {isEn ? 'Approve' : 'Setujui'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onReturnLoan(loan.id)}
                        className="px-3 py-1.5 bg-white border border-[#EEDCE2] hover:border-[#B5536E] text-[#7D3148] text-xs font-semibold rounded-lg shrink-0 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isEn ? 'Return' : 'Kembalikan'}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
