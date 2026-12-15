import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { Camera, Eye, EyeOff, SlidersHorizontal, Trash2 } from 'lucide-react';
import { apiSendAccountOtp, apiVerifyAccountOtp } from '../services/libraryApi.ts';
import type {
  AppLanguage,
  AppPreferences,
  PublicAccount,
  ReaderSettings,
  UserNotificationSettings,
  UserProfile,
} from '../types/library.ts';
import { ImageCropModal, readFileAsDataUrl } from './ImageCropModal.tsx';

interface UserProfileViewProps {
  language: AppLanguage;
  profile: UserProfile;
  totalLoansCount: number;
  booksReadCount: number;
  allAccounts: PublicAccount[];
  onSaveProfile: (profile: Partial<UserProfile>) => Promise<void>;
  onUpdateCredentials: (payload: {
    newUsername: string;
    newPassword?: string;
  }) => Promise<void>;
  onDeleteMyAccount: (password: string) => Promise<void>;
  onNotify: (msg: string) => void;
  onResendVerification: () => void;
}

export function UserProfileView({
  language,
  profile,
  totalLoansCount,
  booksReadCount,
  onSaveProfile,
  onNotify,
  onResendVerification,
}: UserProfileViewProps) {
  const isEn = language === 'en';
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [address, setAddress] = useState(profile.address);
  const [bio, setBio] = useState(profile.bio);
  const [avatarUrl, setAvatarUrl] = useState<string>(profile.avatarUrl ?? '');
  const [rawAvatarSource, setRawAvatarSource] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [cropOpen, setCropOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setName(profile.name);
    setEmail(profile.email);
    setPhone(profile.phone);
    setAddress(profile.address);
    setBio(profile.bio);
    setAvatarUrl(profile.avatarUrl ?? '');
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
    setAvatarUrl(croppedDataUrl);
    setCropOpen(false);
    try {
      await onSaveProfile({
        name,
        email,
        phone,
        address,
        bio,
        avatarUrl: croppedDataUrl,
      });
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to save profile photo.'
            : 'Gagal menyimpan foto profil.'
      );
    }
  };

  const handleRemoveAvatar = async () => {
    setAvatarUrl('');
    setRawAvatarSource(null);
    try {
      await onSaveProfile({
        name,
        email,
        phone,
        address,
        bio,
        avatarUrl: '',
      });
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to remove profile photo.'
            : 'Gagal menghapus foto profil.'
      );
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await onSaveProfile({ name, email, phone, address, bio, avatarUrl });
    } catch (err) {
      onNotify(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to save profile.'
            : 'Gagal menyimpan profil.'
      );
    }
  };

  const initials = (name || profile.name || 'PN')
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
              {avatarUrl ? (
                <img
                  src={avatarUrl}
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
                {profile.memberCode} · {profile.status.toUpperCase()}
              </p>
              <h3 className="font-serif text-xl font-bold text-[#2D2226] truncate">
                {profile.name}
              </h3>
              <p className="text-xs text-[#6E5A62]">@{profile.username}</p>
            </div>
          </div>

          <div className="flex gap-4 text-center">
            <div>
              <p className="text-lg font-bold tabular-nums">{totalLoansCount}</p>
              <p className="text-[11px] text-[#8C767F]">
                {isEn ? 'Loans' : 'Pinjaman'}
              </p>
            </div>
            <div>
              <p className="text-lg font-bold tabular-nums">{booksReadCount}</p>
              <p className="text-[11px] text-[#8C767F]">
                {isEn ? 'Books Read' : 'Dibaca'}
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
              {avatarUrl
                ? isEn
                  ? 'Change Photo'
                  : 'Ganti Foto Profil'
                : isEn
                  ? 'Upload Profile Photo'
                  : 'Upload Foto Profil'}
            </span>
          </button>

          {avatarUrl && (
            <>
              <button
                type="button"
                onClick={() => {
                  setCropSrc(rawAvatarSource ?? avatarUrl);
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

      {profile.status === 'menunggu_konfirmasi' && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs">
          <span>
            {isEn ? 'Awaiting admin activation.' : 'Menunggu konfirmasi admin.'}
          </span>
          <button
            type="button"
            onClick={onResendVerification}
            className="px-3 py-1.5 bg-amber-600 text-white rounded-lg font-semibold cursor-pointer"
          >
            {isEn ? 'Resend' : 'Kirim Ulang'}
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#EEDCE2] rounded-2xl p-5 space-y-4"
      >
        <h4 className="font-serif text-base font-bold text-[#2D2226]">
          {isEn ? 'Personal Information' : 'Data Pribadi'}
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={isEn ? 'Full Name' : 'Nama Lengkap'}
            className="h-10 px-3 text-sm rounded-xl border border-[#EEDCE2]"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="h-10 px-3 text-sm rounded-xl border border-[#EEDCE2]"
          />
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={isEn ? 'Phone' : 'Telepon'}
            className="h-10 px-3 text-sm rounded-xl border border-[#EEDCE2]"
          />
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder={isEn ? 'Address' : 'Alamat'}
            className="h-10 px-3 text-sm rounded-xl border border-[#EEDCE2]"
          />
        </div>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder={isEn ? 'Short bio' : 'Bio singkat'}
          className="w-full p-3 text-sm rounded-xl border border-[#EEDCE2]"
        />
        <button
          type="submit"
          className="px-5 py-2.5 bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-semibold rounded-xl cursor-pointer"
        >
          {isEn ? 'Save Profile' : 'Simpan Profil'}
        </button>
      </form>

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

interface UserSettingsViewProps {
  appPreferences: AppPreferences;
  readerSettings: ReaderSettings;
  notifications: UserNotificationSettings;
  profile: UserProfile;
  allAccounts: PublicAccount[];
  onSavePreferences: (
    nextAppPrefs: AppPreferences,
    nextReader: ReaderSettings,
    nextNotifs: UserNotificationSettings
  ) => Promise<void>;
  onUpdateCredentials: (payload: {
    newUsername: string;
    newPassword?: string;
  }) => Promise<void>;
  onDeleteMyAccount: (password: string) => Promise<void>;
  onNotify: (msg: string) => void;
}

export function UserSettingsView({
  appPreferences,
  readerSettings,
  notifications,
  profile,
  onSavePreferences,
  onUpdateCredentials,
  onDeleteMyAccount,
  onNotify,
}: UserSettingsViewProps) {
  const [prefs, setPrefs] = useState(appPreferences);
  const [reader, setReader] = useState(readerSettings);
  const [notifs, setNotifs] = useState(notifications);

  const [otpInput, setOtpInput] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);
  const [newUsername, setNewUsername] = useState(profile.username);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [deletePass, setDeletePass] = useState('');
  const [showDeletePassword, setShowDeletePassword] = useState(false);

  const isEn = prefs.language === 'en';

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="bg-white border border-[#EEDCE2] rounded-2xl p-5 space-y-4">
        <h3 className="font-serif text-base font-bold text-[#2D2226]">
          {isEn ? 'Appearance & Reader Preferences' : 'Preferensi Tampilan & Ruang Baca'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <label className="block font-semibold mb-1">
              {isEn ? 'Language' : 'Bahasa'}
            </label>
            <select
              value={prefs.language}
              onChange={(e) =>
                setPrefs({ ...prefs, language: e.target.value as 'id' | 'en' })
              }
              className="w-full h-9 px-2.5 border border-[#EEDCE2] rounded-xl bg-white"
            >
              <option value="id">Bahasa Indonesia</option>
              <option value="en">English</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold mb-1">
              {isEn ? 'App Theme' : 'Tema Aplikasi'}
            </label>
            <select
              value={prefs.theme}
              onChange={(e) =>
                setPrefs({
                  ...prefs,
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
              {isEn ? 'Font Size' : 'Ukuran Huruf'}
            </label>
            <select
              value={prefs.fontSize}
              onChange={(e) =>
                setPrefs({
                  ...prefs,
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

        <label className="flex items-center gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={notifs.autoSaveProgress}
            onChange={(e) =>
              setNotifs({ ...notifs, autoSaveProgress: e.target.checked })
            }
            className="accent-[#B5536E]"
          />
          <span>
            {isEn
              ? 'Automatically save reading progress'
              : 'Simpan progres membaca otomatis'}
          </span>
        </label>

        <button
          type="button"
          onClick={() => onSavePreferences(prefs, reader, notifs)}
          className="px-4 py-2 bg-[#B5536E] text-white text-xs font-semibold rounded-xl cursor-pointer"
        >
          {isEn ? 'Save Preferences' : 'Simpan Pengaturan'}
        </button>
      </div>

      {/* Credentials */}
      <div className="bg-white border border-[#EEDCE2] rounded-2xl p-5 space-y-3">
        <h3 className="font-serif text-base font-bold text-[#2D2226]">
          {isEn ? 'Security & Credentials' : 'Keamanan Akun'}
        </h3>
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
                onNotify(err instanceof Error ? err.message : 'Gagal kirim OTP');
              }
            }}
            className="px-3 py-1.5 bg-[#FAF2F4] text-[#7D3148] text-xs font-semibold rounded-xl border border-[#EEDCE2] cursor-pointer"
          >
            {isEn ? 'Send OTP to' : 'Kirim OTP ke'} {profile.email}
          </button>
          <input
            type="text"
            value={otpInput}
            onChange={(e) => setOtpInput(e.target.value)}
            placeholder={isEn ? '6-digit OTP' : 'OTP 6 digit'}
            className="h-8 px-2.5 border border-[#EEDCE2] rounded-xl text-xs"
          />
          <button
            type="button"
            onClick={async () => {
              try {
                await apiVerifyAccountOtp(otpInput);
                setOtpVerified(true);
                onNotify(isEn ? 'Email verified.' : 'Email terverifikasi.');
              } catch (err) {
                onNotify(err instanceof Error ? err.message : 'OTP invalid');
              }
            }}
            className="px-3 py-1.5 bg-[#B5536E] text-white text-xs font-semibold rounded-xl cursor-pointer"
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
              className="h-9 px-3 text-xs border border-[#EEDCE2] rounded-xl"
            />
            <div className="relative">
              <input
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={
                  isEn ? 'New password (optional)' : 'Sandi baru (opsional)'
                }
                className="w-full h-9 pl-3 pr-9 text-xs border border-[#EEDCE2] rounded-xl"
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
                  onNotify(err instanceof Error ? err.message : 'Gagal update');
                }
              }}
              className="h-9 bg-neutral-900 text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              {isEn ? 'Save Credentials' : 'Simpan Kredensial'}
            </button>
          </div>
        )}
      </div>

      {/* Delete Account */}
      <div className="bg-red-50 border border-red-200 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-bold text-red-900">
          {isEn ? 'Permanently Delete Account' : 'Hapus Akun Permanen'}
        </h3>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type={showDeletePassword ? 'text' : 'password'}
              value={deletePass}
              onChange={(e) => setDeletePass(e.target.value)}
              placeholder={isEn ? 'Confirm password' : 'Konfirmasi kata sandi'}
              className="w-full h-9 pl-3 pr-9 text-xs bg-white border border-red-200 rounded-xl"
            />
            <button
              type="button"
              onClick={() => setShowDeletePassword((prev) => !prev)}
              aria-label={
                showDeletePassword
                  ? isEn
                    ? 'Hide password'
                    : 'Sembunyikan sandi'
                  : isEn
                    ? 'Show password'
                    : 'Lihat sandi'
              }
              className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-red-400 hover:text-red-700 cursor-pointer"
            >
              {showDeletePassword ? (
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
                await onDeleteMyAccount(deletePass);
              } catch (err) {
                onNotify(err instanceof Error ? err.message : 'Gagal hapus akun');
              }
            }}
            className="px-4 h-9 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            {isEn ? 'Delete Account' : 'Hapus Akun'}
          </button>
        </div>
      </div>
    </div>
  );
}
