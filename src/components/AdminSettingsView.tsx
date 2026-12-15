import { FormEvent, useState } from 'react';
import { RefreshCw, RotateCcw } from 'lucide-react';
import type {
  AdminProfile,
  AppPreferences,
  LibraryPolicySettings,
  PublicAccount,
} from '../types/library.ts';

interface AdminSettingsViewProps {
  appPreferences: AppPreferences;
  policy: LibraryPolicySettings;
  adminProfile: AdminProfile;
  adminInviteCode?: string;
  allAccounts: PublicAccount[];
  currentAccountId: string;
  onSaveSettings: (
    policy: LibraryPolicySettings,
    appPreferences: AppPreferences
  ) => Promise<void> | void;
  onUpdateCredentials: (payload: {
    newUsername: string;
    newPassword?: string;
  }) => Promise<void>;
  onRotateAdminInviteCode: () => Promise<void> | void;
  onNotify: (msg: string) => void;
  onResetAllData: () => Promise<void> | void;
}

export function AdminSettingsView({
  appPreferences,
  policy,
  adminInviteCode,
  onSaveSettings,
  onRotateAdminInviteCode,
  onResetAllData,
}: AdminSettingsViewProps) {
  const [nextPolicy, setNextPolicy] = useState<LibraryPolicySettings>(policy);
  const [nextPrefs, setNextPrefs] = useState<AppPreferences>(appPreferences);
  const [confirmReset, setConfirmReset] = useState(false);

  const isEn = nextPrefs.language === 'en';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onSaveSettings(nextPolicy, nextPrefs);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#EEDCE2] rounded-2xl p-5 space-y-4 text-xs"
      >
        <h3 className="font-serif text-base font-bold text-[#2D2226]">
          {isEn
            ? 'Library Policy & Display Preferences'
            : 'Kebijakan Perpustakaan & Tampilan'}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold mb-1">
              {isEn ? 'Library Name' : 'Nama Perpustakaan'}
            </label>
            <input
              type="text"
              value={nextPolicy.libraryName}
              onChange={(e) =>
                setNextPolicy({ ...nextPolicy, libraryName: e.target.value })
              }
              className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">
              {isEn ? 'Support Email' : 'Email Dukungan'}
            </label>
            <input
              type="email"
              value={nextPolicy.supportEmail}
              onChange={(e) =>
                setNextPolicy({ ...nextPolicy, supportEmail: e.target.value })
              }
              className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">
              {isEn ? 'Daily Fine Rate (Rp)' : 'Tarif Denda Harian (Rp)'}
            </label>
            <input
              type="number"
              min={0}
              value={nextPolicy.dailyFineRate}
              onChange={(e) =>
                setNextPolicy({
                  ...nextPolicy,
                  dailyFineRate: Number(e.target.value) || 0,
                })
              }
              className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
            />
          </div>
          <div>
            <label className="block font-semibold mb-1">
              {isEn ? 'Max Loan Duration (Days)' : 'Maksimal Durasi Pinjam (Hari)'}
            </label>
            <input
              type="number"
              min={1}
              value={nextPolicy.maxLoanDays}
              onChange={(e) =>
                setNextPolicy({
                  ...nextPolicy,
                  maxLoanDays: Number(e.target.value) || 14,
                })
              }
              className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={nextPolicy.autoApproveLoans}
            onChange={(e) =>
              setNextPolicy({
                ...nextPolicy,
                autoApproveLoans: e.target.checked,
              })
            }
            className="accent-[#B5536E]"
          />
          <span>
            {isEn
              ? 'Automatically approve member borrowing requests'
              : 'Setujui otomatis permohonan pinjaman anggota aktif'}
          </span>
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#F4EAEE]">
          <div>
            <label className="block font-semibold mb-1">
              {isEn ? 'Language' : 'Bahasa'}
            </label>
            <select
              value={nextPrefs.language}
              onChange={(e) =>
                setNextPrefs({
                  ...nextPrefs,
                  language: e.target.value as 'id' | 'en',
                })
              }
              className="w-full h-9 px-2.5 border border-[#EEDCE2] rounded-xl bg-white"
            >
              <option value="id">Bahasa Indonesia</option>
              <option value="en">English</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">
              {isEn ? 'Theme' : 'Tema'}
            </label>
            <select
              value={nextPrefs.theme}
              onChange={(e) =>
                setNextPrefs({
                  ...nextPrefs,
                  theme: e.target.value as AppPreferences['theme'],
                })
              }
              className="w-full h-9 px-2.5 border border-[#EEDCE2] rounded-xl bg-white"
            >
              <option value="pink">Rosewood</option>
              <option value="krem">{isEn ? 'Warm Cream' : 'Krem Hangat'}</option>
              <option value="malam">{isEn ? 'Night' : 'Malam'}</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">
              {isEn ? 'Font Size' : 'Ukuran Font'}
            </label>
            <select
              value={nextPrefs.fontSize}
              onChange={(e) =>
                setNextPrefs({
                  ...nextPrefs,
                  fontSize: e.target.value as AppPreferences['fontSize'],
                })
              }
              className="w-full h-9 px-2.5 border border-[#EEDCE2] rounded-xl bg-white"
            >
              <option value="kecil">{isEn ? 'Small' : 'Kecil'}</option>
              <option value="sedang">{isEn ? 'Medium' : 'Sedang'}</option>
              <option value="besar">{isEn ? 'Large' : 'Besar'}</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 bg-[#B5536E] hover:bg-[#9E435C] text-white font-semibold rounded-xl cursor-pointer"
        >
          {isEn ? 'Save Settings' : 'Simpan Pengaturan'}
        </button>
      </form>

      <div className="bg-white border border-[#EEDCE2] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div>
          <p className="font-semibold text-[#2D2226]">
            {isEn ? 'Admin Registration Invite Code' : 'Kode Undangan Admin Baru'}
          </p>
          <p className="font-mono text-sm font-bold text-[#B5536E] mt-1">
            {adminInviteCode ?? '••••••••'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void onRotateAdminInviteCode()}
          className="px-3.5 py-2 border border-[#EEDCE2] hover:border-[#B5536E] text-[#7D3148] font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{isEn ? 'Rotate Code' : 'Perbarui Token'}</span>
        </button>
      </div>

      <div className="bg-red-50 border border-red-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div>
          <p className="font-bold text-red-900">
            {isEn ? 'Reset Library Seed Data' : 'Kembalikan Data Awal Perpustakaan'}
          </p>
          <p className="text-red-700 mt-0.5">
            {isEn
              ? 'Restores books, members, loans, and fines back to defaults.'
              : 'Mengembalikan koleksi buku, anggota, pinjaman, dan denda ke kondisi awal.'}
          </p>
        </div>
        {confirmReset ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 bg-white border border-red-200 rounded-xl text-red-700 cursor-pointer"
            >
              {isEn ? 'Cancel' : 'Batal'}
            </button>
            <button
              type="button"
              onClick={async () => {
                await onResetAllData();
                setConfirmReset(false);
              }}
              className="px-3.5 py-1.5 bg-red-600 text-white font-semibold rounded-xl cursor-pointer"
            >
              {isEn ? 'Confirm Reset' : 'Ya, Reset'}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isEn ? 'Reset Data' : 'Reset Data'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
