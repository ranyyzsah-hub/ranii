import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  Plus,
  RefreshCw,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import type {
  AppLanguage,
  Book,
  FineRecord,
  LoanRecord,
  MemberRecord,
} from '../types/library.ts';

interface AdminLoansViewProps {
  language: AppLanguage;
  loans: LoanRecord[];
  books: Book[];
  members: MemberRecord[];
  maxLoanDays: number;
  onCreateManualLoan: (
    memberId: string,
    bookId: string,
    durationDays: number,
    notes: string
  ) => Promise<void> | void;
  onApproveLoan: (loanId: string) => Promise<void> | void;
  onReturnLoan: (loanId: string) => Promise<void> | void;
  onExtendLoan: (loanId: string) => Promise<void> | void;
  onSimulateOverdue: (loanId: string) => Promise<void> | void;
}

export function AdminLoansView({
  language,
  loans,
  books,
  members,
  maxLoanDays,
  onCreateManualLoan,
  onApproveLoan,
  onReturnLoan,
  onExtendLoan,
  onSimulateOverdue,
}: AdminLoansViewProps) {
  const isEn = language === 'en';
  const activeMembers = members.filter((m) => m.status === 'aktif');
  const availableBooks = books.filter((b) => b.availableStock > 0);

  const [memberId, setMemberId] = useState(activeMembers[0]?.id ?? '');
  const [bookId, setBookId] = useState(availableBooks[0]?.id ?? '');
  const [durationDays, setDurationDays] = useState(Math.min(7, maxLoanDays));
  const [notes, setNotes] = useState('');

  const handleManualSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const chosenMember = memberId || activeMembers[0]?.id;
    const chosenBook = bookId || availableBooks[0]?.id;
    if (!chosenMember || !chosenBook) return;
    await onCreateManualLoan(chosenMember, chosenBook, durationDays, notes);
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleManualSubmit}
        className="bg-white border border-[#EEDCE2] rounded-2xl p-5 space-y-4"
      >
        <h3 className="font-serif text-base font-bold text-[#2D2226]">
          {isEn ? 'Record Manual Counter Loan' : 'Catat Peminjaman Meja Sirkulasi'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <select
            value={memberId || activeMembers[0]?.id || ''}
            onChange={(e) => setMemberId(e.target.value)}
            className="h-9 px-3 border border-[#EEDCE2] rounded-xl bg-white"
          >
            {activeMembers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.memberCode})
              </option>
            ))}
          </select>
          <select
            value={bookId || availableBooks[0]?.id || ''}
            onChange={(e) => setBookId(e.target.value)}
            className="h-9 px-3 border border-[#EEDCE2] rounded-xl bg-white"
          >
            {availableBooks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title} ({b.availableStock} stok)
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            max={maxLoanDays}
            value={durationDays}
            onChange={(e) => setDurationDays(Number(e.target.value) || 7)}
            className="h-9 px-3 border border-[#EEDCE2] rounded-xl"
          />
          <button
            type="submit"
            disabled={activeMembers.length === 0 || availableBooks.length === 0}
            className="h-9 px-4 bg-[#B5536E] hover:bg-[#9E435C] text-white font-semibold rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{isEn ? 'Create Loan' : 'Catat Pinjaman'}</span>
          </button>
        </div>
        <input
          type="text"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={
            isEn ? 'Optional desk notes...' : 'Catatan layanan opsional...'
          }
          className="w-full h-9 px-3 text-xs border border-[#EEDCE2] rounded-xl"
        />
      </form>

      <div className="bg-white border border-[#EEDCE2] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF2F4] text-[#6E5A62] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-semibold">
                  {isEn ? 'Member' : 'Anggota'}
                </th>
                <th className="px-4 py-3 font-semibold">
                  {isEn ? 'Book' : 'Buku'}
                </th>
                <th className="px-4 py-3 font-semibold">
                  {isEn ? 'Period' : 'Periode'}
                </th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">
                  {isEn ? 'Actions' : 'Aksi'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EAEE]">
              {loans.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-[#8C767F]"
                  >
                    {isEn ? 'No loans recorded yet.' : 'Belum ada data peminjaman.'}
                  </td>
                </tr>
              ) : (
                loans.map((loan) => {
                  const book = books.find((b) => b.id === loan.bookId);
                  return (
                    <tr key={loan.id}>
                      <td className="px-4 py-3 font-medium text-[#2D2226]">
                        {loan.memberName}
                      </td>
                      <td className="px-4 py-3 text-[#6E5A62]">
                        {book?.title ?? loan.bookId}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#6E5A62] whitespace-nowrap">
                        {loan.borrowDate} → {loan.dueDate}
                      </td>
                      <td className="px-4 py-3 font-semibold uppercase whitespace-nowrap">
                        {loan.status}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {loan.status === 'menunggu' && (
                            <button
                              type="button"
                              onClick={() => void onApproveLoan(loan.id)}
                              className="px-2.5 py-1 bg-[#B5536E] text-white rounded-lg font-semibold cursor-pointer"
                            >
                              {isEn ? 'Approve' : 'Setujui'}
                            </button>
                          )}
                          {(loan.status === 'dipinjam' ||
                            loan.status === 'terlambat') && (
                            <>
                              <button
                                type="button"
                                onClick={() => void onExtendLoan(loan.id)}
                                className="px-2.5 py-1 border border-[#EEDCE2] rounded-lg text-[#7D3148] cursor-pointer"
                              >
                                +7d
                              </button>
                              {loan.status === 'dipinjam' && (
                                <button
                                  type="button"
                                  onClick={() => void onSimulateOverdue(loan.id)}
                                  className="px-2.5 py-1 border border-amber-300 text-amber-800 bg-amber-50 rounded-lg cursor-pointer"
                                >
                                  {isEn ? 'Overdue' : 'Telat'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => void onReturnLoan(loan.id)}
                                className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg font-semibold cursor-pointer"
                              >
                                {isEn ? 'Return' : 'Kembali'}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface AdminFinesViewProps {
  language: AppLanguage;
  fines: FineRecord[];
  books: Book[];
  onMarkFinePaid: (fineId: string) => Promise<void> | void;
  onWaiveFine: (fineId: string) => Promise<void> | void;
}

export function AdminFinesView({
  language,
  fines,
  books,
  onMarkFinePaid,
  onWaiveFine,
}: AdminFinesViewProps) {
  const isEn = language === 'en';
  return (
    <div className="bg-white border border-[#EEDCE2] rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF2F4] text-[#6E5A62] uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3 font-semibold">
                {isEn ? 'Member' : 'Anggota'}
              </th>
              <th className="px-4 py-3 font-semibold">
                {isEn ? 'Book' : 'Buku'}
              </th>
              <th className="px-4 py-3 font-semibold">
                {isEn ? 'Amount' : 'Nominal'}
              </th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">
                {isEn ? 'Actions' : 'Aksi'}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F4EAEE]">
            {fines.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-[#8C767F]"
                >
                  {isEn ? 'No fine records found.' : 'Belum ada catatan denda.'}
                </td>
              </tr>
            ) : (
              fines.map((fine) => {
                const book = books.find((b) => b.id === fine.bookId);
                return (
                  <tr key={fine.id}>
                    <td className="px-4 py-3 font-medium text-[#2D2226]">
                      {fine.memberName}
                    </td>
                    <td className="px-4 py-3 text-[#6E5A62]">
                      {book?.title ?? fine.bookId} ({fine.daysLate} hr)
                    </td>
                    <td className="px-4 py-3 tabular-nums font-bold">
                      Rp {fine.amount.toLocaleString('id-ID')}
                    </td>
                    <td className="px-4 py-3 uppercase font-semibold">
                      {fine.status}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {fine.status === 'belum_lunas' ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void onMarkFinePaid(fine.id)}
                            className="px-2.5 py-1 bg-[#B5536E] text-white rounded-lg font-semibold cursor-pointer"
                          >
                            {isEn ? 'Mark Paid' : 'Lunasi'}
                          </button>
                          <button
                            type="button"
                            onClick={() => void onWaiveFine(fine.id)}
                            className="px-2.5 py-1 border border-[#EEDCE2] rounded-lg text-[#6E5A62] cursor-pointer"
                          >
                            {isEn ? 'Waive' : 'Bebaskan'}
                          </button>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Settled' : 'Selesai'}</span>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface AdminMembersViewProps {
  language: AppLanguage;
  members: MemberRecord[];
  isEphemeralServerless: boolean;
  onAddMember: (name: string, email: string) => Promise<void> | void;
  onActivateMember: (
    memberId: string
  ) => Promise<string | undefined> | string | undefined;
  onSuspendMember: (
    memberId: string
  ) => Promise<string | undefined> | string | undefined;
  onDeleteMember: (memberId: string) => Promise<void> | void;
  onImportMemberTicket: (ticket: string) => Promise<string | undefined>;
  onRefreshSync: () => Promise<void> | void;
}

export function AdminMembersView({
  language,
  members,
  isEphemeralServerless,
  onAddMember,
  onActivateMember,
  onSuspendMember,
  onDeleteMember,
  onImportMemberTicket,
  onRefreshSync,
}: AdminMembersViewProps) {
  const isEn = language === 'en';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [ticketInput, setTicketInput] = useState('');
  const [latestActivationCode, setLatestActivationCode] = useState<
    string | null
  >(null);
  const [ticketError, setTicketError] = useState<string | null>(null);

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    await onAddMember(name.trim(), email.trim());
    setName('');
    setEmail('');
  };

  const handleImport = async (e: FormEvent) => {
    e.preventDefault();
    setTicketError(null);
    try {
      const code = await onImportMemberTicket(ticketInput.trim());
      setTicketInput('');
      if (code) setLatestActivationCode(code);
    } catch (err) {
      setTicketError(
        err instanceof Error ? err.message : 'Gagal memproses tiket anggota.'
      );
    }
  };

  return (
    <div className="space-y-6">
      {latestActivationCode && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs text-emerald-900">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 shrink-0" />
            <span>
              {isEn ? 'Generated Activation Code:' : 'Kode Aktivasi Anggota:'}{' '}
              <strong className="font-mono">{latestActivationCode}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setLatestActivationCode(null)}
            className="underline cursor-pointer"
          >
            {isEn ? 'Dismiss' : 'Tutup'}
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleAdd}
          className="bg-white border border-[#EEDCE2] rounded-2xl p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-bold text-[#2D2226]">
              {isEn ? 'Register Member' : 'Daftarkan Anggota Baru'}
            </h3>
            <button
              type="button"
              onClick={() => void onRefreshSync()}
              className="text-xs text-[#7D3148] hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isEn ? 'Refresh' : 'Segarkan'}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama lengkap"
              className="h-9 px-3 border border-[#EEDCE2] rounded-xl"
            />
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email anggota"
              className="h-9 px-3 border border-[#EEDCE2] rounded-xl"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            {isEn ? 'Add Active Member' : 'Tambah Anggota Aktif'}
          </button>
        </form>

        <form
          onSubmit={handleImport}
          className="bg-white border border-[#EEDCE2] rounded-2xl p-5 space-y-3"
        >
          <h3 className="font-serif text-base font-bold text-[#2D2226]">
            {isEn
              ? 'Cross-Device Member Ticket Import'
              : 'Impor Tiket Pendaftaran Anggota'}
          </h3>
          {isEphemeralServerless && (
            <p className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded-lg">
              Mode serverless aktif: tempel tiket anggota untuk aktivasi cepat.
            </p>
          )}
          <div className="flex gap-2 text-xs">
            <input
              type="text"
              value={ticketInput}
              onChange={(e) => setTicketInput(e.target.value)}
              placeholder="PN-REG-..."
              className="flex-1 h-9 px-3 border border-[#EEDCE2] rounded-xl font-mono"
            />
            <button
              type="submit"
              className="px-4 h-9 bg-neutral-900 text-white font-semibold rounded-xl cursor-pointer"
            >
              {isEn ? 'Import' : 'Impor'}
            </button>
          </div>
          {ticketError && <p className="text-xs text-red-600">{ticketError}</p>}
        </form>
      </div>

      <div className="bg-white border border-[#EEDCE2] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF2F4] text-[#6E5A62] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-semibold">
                  {isEn ? 'Member' : 'Anggota'}
                </th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">
                  {isEn ? 'Loans' : 'Pinjaman'}
                </th>
                <th className="px-4 py-3 font-semibold text-right">
                  {isEn ? 'Actions' : 'Aksi'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EAEE]">
              {members.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#2D2226]">{m.name}</p>
                    <p className="text-[11px] text-[#8C767F]">
                      {m.memberCode} {m.username ? `· @${m.username}` : ''}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-[#6E5A62]">{m.email}</td>
                  <td className="px-4 py-3 font-semibold uppercase">
                    {m.status}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {m.activeLoansCount}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      {m.status !== 'aktif' && (
                        <button
                          type="button"
                          onClick={async () => {
                            const code = await onActivateMember(m.id);
                            if (code) setLatestActivationCode(code);
                          }}
                          className="px-2.5 py-1 bg-[#B5536E] text-white rounded-lg font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Activate' : 'Aktifkan'}</span>
                        </button>
                      )}
                      {m.status === 'aktif' && (
                        <button
                          type="button"
                          onClick={() => void onSuspendMember(m.id)}
                          className="px-2.5 py-1 border border-[#EEDCE2] text-[#7D3148] rounded-lg inline-flex items-center gap-1 cursor-pointer"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>{isEn ? 'Suspend' : 'Tangguhkan'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void onDeleteMember(m.id)}
                        aria-label={`Delete ${m.name}`}
                        className="p-1.5 rounded-lg border border-[#EEDCE2] text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
