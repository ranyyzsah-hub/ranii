import { FormEvent, useState } from 'react';
import { apiSendAccountOtp, apiVerifyAccountOtp } from '../services/libraryApi.ts';
import type {
  AdminProfile,
  AppLanguage,
  PublicAccount,
} from '../types/library.ts';

interface AdminProfileViewProps {
  language: AppLanguage;
  profile: AdminProfile;
  totalBooksCount: number;
  totalLoansHandled: number;
  totalMembersCount: number;
  allAccounts: PublicAccount[];
  currentAccountId: string;
  onSaveProfile: (profile: AdminProfile) => Promise<void> | void;
  onUpdateCredentials: (payload: {
    newUsername: string;
    newPassword?: string;
  }) => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AdminProfileView({
  language,
  profile,
  totalBooksCount,
  totalLoansHandled,
  totalMembersCount,
  onSaveProfile,
  onUpdateCredentials,
  onNotify,
}: AdminProfileViewProps) {
  const isEn = language === 'en';
  const [form, setForm] = useState<AdminProfile>(profile);
  const [otpInput, setOtpInput] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [newUsername, setNewUsername] = useState(profile.username);
  const [newPassword, setNewPassword] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await onSaveProfile(form);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Gagal menyimpan profil admin.'
      );
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="bg-white border border-[#EEDCE2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#B5536E]">
            {profile.staffCode} · {profile.roleTitle}
          </p>
          <h3 className="font-serif text-xl font-bold text-[#2D2226]">
            {profile.name}
          </h3>
          <p className="text-xs text-[#6E5A62]">@{profile.username}</p>
        </div>

        <div className="flex gap-5 text-center">
          <div>
            <p className="text-lg font-bold tabular-nums">{totalBooksCount}</p>
            <p className="text-[11px] text-[#8C767F]">
              {isEn ? 'Books' : 'Buku'}
            </p>
          </div>
          <div>
            <p className="text-lg font-bold tabular-nums">{totalLoansHandled}</p>
            <p className="text-[11px] text-[#8C767F]">
              {isEn ? 'Loans' : 'Sirkulasi'}
            </p>
          </div>
          <div>
            <p className="text-lg font-bold tabular-nums">{totalMembersCount}</p>
            <p className="text-[11px] text-[#8C767F]">
              {isEn ? 'Members' : 'Anggota'}
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#EEDCE2] rounded-2xl p-5 space-y-4 text-xs"
      >
        <h4 className="font-serif text-base font-bold text-[#2D2226]">
          {isEn ? 'Librarian Details' : 'Identitas Pustakawan'}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Nama Pustakawan"
            className="h-9 px-3 border border-[#EEDCE2] rounded-xl"
          />
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email"
            className="h-9 px-3 border border-[#EEDCE2] rounded-xl"
          />
          <input
            type="text"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Telepon"
            className="h-9 px-3 border border-[#EEDCE2] rounded-xl"
          />
          <input
            type="text"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            placeholder="Divisi"
            className="h-9 px-3 border border-[#EEDCE2] rounded-xl"
          />
        </div>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          className="w-full p-3 border border-[#EEDCE2] rounded-xl"
        />
        <button
          type="submit"
          className="px-5 py-2.5 bg-[#B5536E] hover:bg-[#9E435C] text-white font-semibold rounded-xl cursor-pointer"
        >
          {isEn ? 'Save Profile' : 'Simpan Profil'}
        </button>
      </form>

      <div className="bg-white border border-[#EEDCE2] rounded-2xl p-5 space-y-3 text-xs">
        <h4 className="font-serif text-base font-bold text-[#2D2226]">
          {isEn ? 'Admin Credentials' : 'Keamanan Kredensial Admin'}
        </h4>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={async () => {
              try {
                const res = await apiSendAccountOtp(profile.email);
                onNotify(
                  `OTP dikirim ke ${res.email} (preview: ${res.previewCode})`
                );
              } catch (err) {
                onNotify(
                  err instanceof Error ? err.message : 'Gagal kirim OTP'
                );
              }
            }}
            className="px-3 py-1.5 bg-[#FAF2F4] text-[#7D3148] font-semibold rounded-xl border border-[#EEDCE2] cursor-pointer"
          >
            Kirim OTP ke {profile.email}
          </button>
          <input
            type="text"
            value={otpInput}
            onChange={(e) => setOtpInput(e.target.value)}
            placeholder="OTP 6 digit"
            className="h-8 px-2.5 border border-[#EEDCE2] rounded-xl"
          />
          <button
            type="button"
            onClick={async () => {
              try {
                await apiVerifyAccountOtp(otpInput);
                setOtpVerified(true);
                onNotify('Email admin terverifikasi.');
              } catch (err) {
                onNotify(
                  err instanceof Error ? err.message : 'Kode OTP salah'
                );
              }
            }}
            className="px-3 py-1.5 bg-[#B5536E] text-white font-semibold rounded-xl cursor-pointer"
          >
            Verifikasi
          </button>
        </div>

        {otpVerified && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder="Username baru"
              className="h-9 px-3 border border-[#EEDCE2] rounded-xl"
            />
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Sandi baru (opsional)"
              className="h-9 px-3 border border-[#EEDCE2] rounded-xl"
            />
            <button
              type="button"
              onClick={async () => {
                try {
                  await onUpdateCredentials({
                    newUsername,
                    newPassword: newPassword || undefined,
                  });
                } catch (err) {
                  onNotify(
                    err instanceof Error
                      ? err.message
                      : 'Gagal memperbarui kredensial'
                  );
                }
              }}
              className="h-9 bg-neutral-900 text-white font-semibold rounded-xl cursor-pointer"
            >
              Simpan Kredensial
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
