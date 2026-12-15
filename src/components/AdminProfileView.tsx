import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { Camera, Eye, EyeOff, SlidersHorizontal, Trash2 } from 'lucide-react';
import { apiSendAccountOtp, apiVerifyAccountOtp } from '../services/libraryApi.ts';
import type {
  AdminProfile,
  AppLanguage,
  PublicAccount,
} from '../types/library.ts';
import { ImageCropModal, readFileAsDataUrl } from './ImageCropModal.tsx';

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
  const [rawAvatarSource, setRawAvatarSource] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [otpInput, setOtpInput] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [newUsername, setNewUsername] = useState(profile.username);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  useEffect(() => {
    setForm(profile);
    setNewUsername(profile.username);
  }, [profile]);

  const handleSelectPhoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setRawAvatarSource(dataUrl);
      setCropSrc(dataUrl);
      setCropOpen(true);
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to read selected photo.'
            : 'Gagal membaca berkas foto.'
      );
    }
  };

  const handleConfirmAvatar = async (croppedDataUrl: string) => {
    const nextForm: AdminProfile = { ...form, avatarUrl: croppedDataUrl };
    setForm(nextForm);
    setCropOpen(false);
    try {
      await onSaveProfile(nextForm);
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to save admin photo.'
            : 'Gagal menyimpan foto profil admin.'
      );
    }
  };

  const handleRemoveAvatar = async () => {
    const nextForm: AdminProfile = { ...form, avatarUrl: '' };
    setForm(nextForm);
    setRawAvatarSource(null);
    try {
      await onSaveProfile(nextForm);
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to remove admin photo.'
            : 'Gagal menghapus foto profil admin.'
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await onSaveProfile(form);
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to save admin profile.'
            : 'Gagal menyimpan profil admin.'
      );
    }
  };

  const initials = (form.name || profile.name || 'PN')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="bg-white border border-[#EEDCE2] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              {form.avatarUrl ? (
                <img
                  src={form.avatarUrl}
                  alt={profile.name}
                  className="w-20 h-20 rounded-full object-cover border-2 border-[#EEDCE2] shadow-sm"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-[#FAF2F4] border-2 border-[#EEDCE2] text-[#B5536E] flex items-center justify-center font-serif text-xl font-bold">
                  {initials}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label={isEn ? 'Upload profile photo' : 'Unggah foto profil'}
                title={isEn ? 'Upload profile photo' : 'Unggah foto profil'}
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#B5536E] hover:bg-[#9E435C] text-white flex items-center justify-center border-2 border-white shadow cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#B5536E]">
                {profile.staffCode} · {profile.roleTitle}
              </p>
              <h3 className="font-serif text-xl font-bold text-[#2D2226] truncate">
                {profile.name}
              </h3>
              <p className="text-xs text-[#6E5A62]">@{profile.username}</p>
            </div>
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

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/*"
          onChange={handleSelectPhoto}
          className="hidden"
        />

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#F4EAEE] text-xs">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3.5 py-1.5 rounded-xl bg-[#B5536E] hover:bg-[#9E435C] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>
              {form.avatarUrl
                ? isEn
                  ? 'Change Photo'
                  : 'Ganti Foto Profil'
                : isEn
                  ? 'Upload Profile Photo'
                  : 'Upload Foto Profil'}
            </span>
          </button>

          {form.avatarUrl && (
            <>
              <button
                type="button"
                onClick={() => {
                  setCropSrc(rawAvatarSource ?? form.avatarUrl ?? null);
                  setCropOpen(true);
                }}
                className="px-3.5 py-1.5 rounded-xl border border-[#EEDCE2] bg-[#FAF2F4] hover:bg-[#F3E2E7] text-[#7D3148] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>
                  {isEn ? 'Adjust Size & Crop' : 'Atur Ukuran & Posisi'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleRemoveAvatar}
                className="px-3 py-1.5 rounded-xl border border-[#EEDCE2] text-red-600 hover:bg-red-50 font-medium inline-flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isEn ? 'Remove' : 'Hapus'}</span>
              </button>
            </>
          )}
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
            placeholder={isEn ? 'Librarian Name' : 'Nama Pustakawan'}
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
            placeholder={isEn ? 'Phone' : 'Telepon'}
            className="h-9 px-3 border border-[#EEDCE2] rounded-xl"
          />
          <input
            type="text"
            value={form.department}
            onChange={(e) => setForm({ ...form, department: e.target.value })}
            placeholder={isEn ? 'Department' : 'Divisi'}
            className="h-9 px-3 border border-[#EEDCE2] rounded-xl"
          />
        </div>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          placeholder={isEn ? 'Short bio' : 'Bio singkat'}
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
                  isEn
                    ? `OTP sent to ${res.email} (preview: ${res.previewCode})`
                    : `OTP dikirim ke ${res.email} (preview: ${res.previewCode})`
                );
              } catch (err) {
                onNotify(
                  err instanceof Error ? err.message : 'Gagal kirim OTP'
                );
              }
            }}
            className="px-3 py-1.5 bg-[#FAF2F4] text-[#7D3148] font-semibold rounded-xl border border-[#EEDCE2] cursor-pointer"
          >
            {isEn ? 'Send OTP to' : 'Kirim OTP ke'} {profile.email}
          </button>
          <input
            type="text"
            value={otpInput}
            onChange={(e) => setOtpInput(e.target.value)}
            placeholder={isEn ? '6-digit OTP' : 'OTP 6 digit'}
            className="h-8 px-2.5 border border-[#EEDCE2] rounded-xl"
          />
          <button
            type="button"
            onClick={async () => {
              try {
                await apiVerifyAccountOtp(otpInput);
                setOtpVerified(true);
                onNotify(
                  isEn ? 'Admin email verified.' : 'Email admin terverifikasi.'
                );
              } catch (err) {
                onNotify(
                  err instanceof Error ? err.message : 'Kode OTP salah'
                );
              }
            }}
            className="px-3 py-1.5 bg-[#B5536E] text-white font-semibold rounded-xl cursor-pointer"
          >
            {isEn ? 'Verify' : 'Verifikasi'}
          </button>
        </div>

        {otpVerified && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              placeholder={isEn ? 'New username' : 'Username baru'}
              className="h-9 px-3 border border-[#EEDCE2] rounded-xl"
            />
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={
                  isEn ? 'New password (optional)' : 'Sandi baru (opsional)'
                }
                className="w-full h-9 pl-3 pr-9 border border-[#EEDCE2] rounded-xl"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((prev) => !prev)}
                aria-label={
                  showNewPassword
                    ? isEn
                      ? 'Hide password'
                      : 'Sembunyikan sandi'
                    : isEn
                      ? 'Show password'
                      : 'Lihat sandi'
                }
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#8C767F] hover:text-[#B5536E] cursor-pointer"
              >
                {showNewPassword ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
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
              {isEn ? 'Save Credentials' : 'Simpan Kredensial'}
            </button>
          </div>
        )}
      </div>

      <ImageCropModal
        open={cropOpen}
        language={language}
        mode="avatar"
        imageSrc={cropSrc}
        onClose={() => setCropOpen(false)}
        onReplaceSource={(nextSrc) => {
          setRawAvatarSource(nextSrc);
          setCropSrc(nextSrc);
        }}
        onConfirm={handleConfirmAvatar}
      />
    </div>
  );
}

