import { FormEvent, useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import {
  apiAdminCaptcha,
  apiAdminSendOtp,
  apiAdminSignup,
  apiAdminVerifyOtp,
  apiForgotReset,
  apiForgotVerify,
  apiLogin,
  apiSignup,
  AuthSuccessResponse,
} from '../services/libraryApi.ts';
import type { AdminTier, AppLanguage } from '../types/library.ts';

interface LoginViewProps {
  language?: AppLanguage;
  onChangeLanguage?: (lang: AppLanguage) => void;
  rememberedIdentifier: string;
  noticeMessage: string | null;
  onAuthSuccess: (
    res: AuthSuccessResponse,
    rememberMe: boolean,
    identifier: string
  ) => void;
  onBackToGuest?: () => void;
}

type AuthMode = 'login' | 'signup' | 'forgot' | 'admin_signup';

export function LoginView({
  language = 'id',
  onChangeLanguage,
  rememberedIdentifier,
  noticeMessage,
  onAuthSuccess,
  onBackToGuest,
}: LoginViewProps) {
  const isEn = language === 'en';
  const [mode, setMode] = useState<AuthMode>('login');
  const [identifier, setIdentifier] = useState(rememberedIdentifier);
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(Boolean(rememberedIdentifier));
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(noticeMessage);

  // Member Signup
  const [signupName, setSignupName] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [showSignupPassword, setShowSignupPassword] = useState(false);

  // Forgot Password
  const [forgotStep, setForgotStep] = useState<'verify' | 'reset'>('verify');
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  // Admin Signup
  const [admName, setAdmName] = useState('');
  const [admEmail, setAdmEmail] = useState('');
  const [admUsername, setAdmUsername] = useState('');
  const [admPassword, setAdmPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [admTier, setAdmTier] = useState<AdminTier>('admin_konten');
  const [admInviteCode, setAdmInviteCode] = useState('');
  const [captchaQuestion, setCaptchaQuestion] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpToken, setOtpToken] = useState('');
  const [otpPreview, setOtpPreview] = useState<string | null>(null);
  const [verifiedEmailToken, setVerifiedEmailToken] = useState('');

  const loadCaptcha = async () => {
    try {
      const res = await apiAdminCaptcha();
      setCaptchaQuestion(res.question);
      setCaptchaToken(res.captchaToken);
    } catch {
      // Ignore transient error
    }
  };

  useEffect(() => {
    if (mode === 'admin_signup') {
      void loadCaptcha();
    }
  }, [mode]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      const res = await apiLogin(identifier, password);
      onAuthSuccess(res, rememberMe, identifier);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to sign in.'
            : 'Gagal masuk.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiSignup({
        name: signupName,
        username: signupUsername,
        email: signupEmail,
        password: signupPassword,
      });
      onAuthSuccess(res, true, signupUsername);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Registration failed.'
            : 'Gagal mendaftar.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotVerify = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiForgotVerify(forgotIdentifier);
      setResetToken(res.resetToken);
      setForgotStep('reset');
      setInfo(
        isEn
          ? `Account found: @${res.username}. Please enter a new password.`
          : `Akun ditemukan: @${res.username}. Silakan buat kata sandi baru.`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Account not found.'
            : 'Akun tidak ditemukan.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotReset = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiForgotReset({ resetToken, newPassword });
      setMode('login');
      setIdentifier(res.username);
      setForgotStep('verify');
      setInfo(
        isEn
          ? 'Password updated. Please sign in.'
          : 'Kata sandi berhasil diperbarui. Silakan masuk.'
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to reset password.'
            : 'Gagal mengatur ulang sandi.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendAdminOtp = async () => {
    setError(null);
    try {
      const res = await apiAdminSendOtp(admEmail);
      setOtpToken(res.otpToken);
      setOtpPreview(res.previewCode);
      setInfo(
        isEn
          ? `OTP code sent (dev preview: ${res.previewCode}).`
          : `Kode OTP dikirim (preview dev: ${res.previewCode}).`
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to send OTP.'
            : 'Gagal mengirim OTP.'
      );
    }
  };

  const handleVerifyAdminOtp = async () => {
    setError(null);
    try {
      const res = await apiAdminVerifyOtp({
        email: admEmail,
        otp: otpInput,
        otpToken,
      });
      setVerifiedEmailToken(res.verifiedEmailToken);
      setInfo(
        isEn
          ? 'Admin email verified.'
          : 'Email admin berhasil diverifikasi.'
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Invalid OTP code.'
            : 'OTP tidak valid.'
      );
    }
  };

  const handleAdminSignup = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await apiAdminSignup({
        name: admName,
        email: admEmail,
        username: admUsername,
        password: admPassword,
        adminTier: admTier,
        inviteCode: admInviteCode,
        captchaToken,
        captchaAnswer,
        verifiedEmailToken,
      });
      onAuthSuccess(res, true, admUsername);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to register admin.'
            : 'Gagal mendaftar admin.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF9FA] text-[#2D2226] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center gap-2">
          {onBackToGuest && (
            <button
              type="button"
              onClick={onBackToGuest}
              className="flex-1 py-3 px-4 bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-bold tracking-wider uppercase rounded-xl shadow-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>
                {isEn
                  ? 'Continue Without Login / Guest Page'
                  : 'Masuk Tanpa Login / Halaman Tamu'}
              </span>
            </button>
          )}

          {onChangeLanguage && (
            <div className="inline-flex items-center bg-white border border-[#EEDCE2] rounded-xl p-1 shrink-0 shadow-sm">
              <button
                type="button"
                onClick={() => onChangeLanguage('id')}
                className={`px-2.5 py-2 text-[11px] font-bold rounded-lg cursor-pointer ${
                  language === 'id' ? 'bg-[#B5536E] text-white' : 'text-[#5C4951]'
                }`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => onChangeLanguage('en')}
                className={`px-2.5 py-2 text-[11px] font-bold rounded-lg cursor-pointer ${
                  language === 'en' ? 'bg-[#B5536E] text-white' : 'text-[#5C4951]'
                }`}
              >
                EN
              </button>
            </div>
          )}
        </div>

        <div className="bg-white border border-[#EEDCE2] rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-2xl bg-[#FAF2F4] text-[#B5536E] flex items-center justify-center mx-auto mb-3">
              <BookOpen className="w-6 h-6" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#2D2226]">
              Pustaka Nirmala
            </h1>
            <p className="text-xs text-[#6E5A62]">
              {isEn
                ? 'Member & Digital Librarian Portal'
                : 'Portal Anggota & Pustakawan Digital'}
            </p>
          </div>

          {info && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
              {info}
            </div>
          )}
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#5C4951] mb-1">
                  {isEn ? 'Username or Email' : 'Username atau Email'}
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="pemustaka / pustakawan"
                  className="w-full h-11 px-3.5 text-sm rounded-xl border border-[#EEDCE2] focus:border-[#B5536E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#5C4951] mb-1">
                  {isEn ? 'Password' : 'Kata Sandi'}
                </label>
                <div className="relative">
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 pl-3.5 pr-11 text-sm rounded-xl border border-[#EEDCE2] focus:border-[#B5536E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword((prev) => !prev)}
                    aria-label={
                      showLoginPassword
                        ? isEn
                          ? 'Hide password'
                          : 'Sembunyikan kata sandi'
                        : isEn
                          ? 'Show password'
                          : 'Tampilkan kata sandi'
                    }
                    title={
                      showLoginPassword
                        ? isEn
                          ? 'Hide password'
                          : 'Sembunyikan sandi'
                        : isEn
                          ? 'Show password'
                          : 'Lihat sandi'
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#8C767F] hover:text-[#B5536E] hover:bg-[#FAF2F4] transition-colors cursor-pointer"
                  >
                    {showLoginPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-[#6E5A62] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#B5536E]"
                  />
                  <span>{isEn ? 'Remember me' : 'Ingat akun ini'}</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setInfo(null);
                    setMode('forgot');
                  }}
                  className="text-[#B5536E] hover:underline font-medium cursor-pointer"
                >
                  {isEn ? 'Forgot password?' : 'Lupa sandi?'}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-[#B5536E] hover:bg-[#9E435C] text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              >
                {loading
                  ? isEn
                    ? 'Signing in...'
                    : 'Memproses...'
                  : isEn
                    ? 'Sign In to Portal'
                    : 'Masuk ke Portal'}
              </button>

              <div className="pt-3 border-t border-[#F4EAEE] text-center space-y-2 text-xs text-[#6E5A62]">
                <p className="text-[11px] text-[#8C767F]">
                  {isEn ? 'Quick demo:' : 'Demo cepat:'}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier('pemustaka');
                      setPassword('pemustaka');
                      setError(null);
                    }}
                    className="font-mono underline decoration-dotted hover:text-[#B5536E] cursor-pointer"
                  >
                    pemustaka / pemustaka
                  </button>{' '}
                  {isEn ? 'or' : 'atau'}{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIdentifier('pustakawan');
                      setPassword('pustakawan');
                      setError(null);
                    }}
                    className="font-mono underline decoration-dotted hover:text-[#B5536E] cursor-pointer"
                  >
                    pustakawan / pustakawan
                  </button>
                </p>
                <div className="flex items-center justify-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setMode('signup');
                    }}
                    className="inline-flex items-center gap-1 text-[#B5536E] font-semibold hover:underline cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Member Sign Up' : 'Daftar Anggota'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setMode('admin_signup');
                    }}
                    className="inline-flex items-center gap-1 text-[#5C4951] font-semibold hover:underline cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Admin Sign Up' : 'Daftar Admin'}</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignup} className="space-y-3.5">
              <h2 className="text-base font-bold text-[#2D2226]">
                {isEn ? 'New Member Registration' : 'Pendaftaran Anggota Baru'}
              </h2>
              <input
                type="text"
                required
                value={signupName}
                onChange={(e) => setSignupName(e.target.value)}
                placeholder={isEn ? 'Full Name' : 'Nama Lengkap'}
                className="w-full h-10 px-3 text-sm rounded-xl border border-[#EEDCE2] focus:border-[#B5536E] focus:outline-none"
              />
              <input
                type="text"
                required
                value={signupUsername}
                onChange={(e) => setSignupUsername(e.target.value)}
                placeholder={
                  isEn ? 'Username (min. 4 chars)' : 'Username (min. 4 huruf)'
                }
                className="w-full h-10 px-3 text-sm rounded-xl border border-[#EEDCE2] focus:border-[#B5536E] focus:outline-none"
              />
              <input
                type="email"
                required
                value={signupEmail}
                onChange={(e) => setSignupEmail(e.target.value)}
                placeholder={isEn ? 'Active Email' : 'Email aktif'}
                className="w-full h-10 px-3 text-sm rounded-xl border border-[#EEDCE2] focus:border-[#B5536E] focus:outline-none"
              />
              <div className="relative">
                <input
                  type={showSignupPassword ? 'text' : 'password'}
                  required
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Password (min. 6 characters)'
                      : 'Kata Sandi (min. 6 karakter)'
                  }
                  className="w-full h-10 pl-3 pr-10 text-sm rounded-xl border border-[#EEDCE2] focus:border-[#B5536E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowSignupPassword((prev) => !prev)}
                  aria-label={
                    showSignupPassword
                      ? isEn
                        ? 'Hide password'
                        : 'Sembunyikan kata sandi'
                      : isEn
                        ? 'Show password'
                        : 'Tampilkan kata sandi'
                  }
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#8C767F] hover:text-[#B5536E] hover:bg-[#FAF2F4] transition-colors cursor-pointer"
                >
                  {showSignupPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#B5536E] hover:bg-[#9E435C] text-white text-sm font-semibold rounded-xl cursor-pointer"
              >
                {loading
                  ? isEn
                    ? 'Registering...'
                    : 'Mendaftarkan...'
                  : isEn
                    ? 'Create Member Account'
                    : 'Buat Akun Anggota'}
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="w-full text-xs text-[#6E5A62] hover:underline cursor-pointer"
              >
                {isEn
                  ? 'Already have an account? Sign in here'
                  : 'Sudah punya akun? Masuk di sini'}
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#2D2226]">
                <KeyRound className="w-4 h-4 text-[#B5536E]" />
                <span>{isEn ? 'Reset Password' : 'Atur Ulang Kata Sandi'}</span>
              </div>
              {forgotStep === 'verify' ? (
                <form onSubmit={handleForgotVerify} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={forgotIdentifier}
                    onChange={(e) => setForgotIdentifier(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Enter username or email'
                        : 'Masukkan username atau email'
                    }
                    className="w-full h-10 px-3 text-sm rounded-xl border border-[#EEDCE2] focus:border-[#B5536E] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-[#B5536E] text-white text-sm font-semibold rounded-xl cursor-pointer"
                  >
                    {isEn ? 'Verify Account' : 'Verifikasi Akun'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleForgotReset} className="space-y-3">
                  <div className="relative">
                    <input
                      type={showForgotPassword ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={
                        isEn
                          ? 'New password (min. 6 chars)'
                          : 'Kata sandi baru (min. 6 karakter)'
                      }
                      className="w-full h-10 pl-3 pr-10 text-sm rounded-xl border border-[#EEDCE2] focus:border-[#B5536E] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowForgotPassword((prev) => !prev)}
                      aria-label={
                        showForgotPassword
                          ? isEn
                            ? 'Hide password'
                            : 'Sembunyikan kata sandi'
                          : isEn
                            ? 'Show password'
                            : 'Tampilkan kata sandi'
                      }
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#8C767F] hover:text-[#B5536E] hover:bg-[#FAF2F4] transition-colors cursor-pointer"
                    >
                      {showForgotPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 bg-[#B5536E] text-white text-sm font-semibold rounded-xl cursor-pointer"
                  >
                    {isEn ? 'Save New Password' : 'Simpan Kata Sandi Baru'}
                  </button>
                </form>
              )}
              <button
                type="button"
                onClick={() => {
                  setForgotStep('verify');
                  setMode('login');
                }}
                className="w-full text-xs text-[#6E5A62] hover:underline cursor-pointer"
              >
                {isEn ? 'Back to Login' : 'Kembali ke Login'}
              </button>
            </div>
          )}

          {mode === 'admin_signup' && (
            <form onSubmit={handleAdminSignup} className="space-y-3">
              <h2 className="text-base font-bold text-[#2D2226]">
                {isEn
                  ? 'Librarian / Admin Registration'
                  : 'Registrasi Pustakawan / Admin'}
              </h2>
              <input
                type="text"
                required
                value={admName}
                onChange={(e) => setAdmName(e.target.value)}
                placeholder={isEn ? 'Full Name' : 'Nama Lengkap'}
                className="w-full h-9 px-3 text-sm rounded-xl border border-[#EEDCE2]"
              />
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={admEmail}
                  onChange={(e) => setAdmEmail(e.target.value)}
                  placeholder={isEn ? 'Work Email' : 'Email Kerja'}
                  className="flex-1 h-9 px-3 text-sm rounded-xl border border-[#EEDCE2]"
                />
                <button
                  type="button"
                  onClick={handleSendAdminOtp}
                  className="px-3 text-xs font-semibold bg-[#FAF2F4] text-[#7D3148] rounded-xl border border-[#EEDCE2] cursor-pointer whitespace-nowrap"
                >
                  {isEn ? 'Send OTP' : 'Kirim OTP'}
                </button>
              </div>
              {otpToken && (
                <div className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    placeholder={`OTP 6 digit${otpPreview ? ` (${otpPreview})` : ''}`}
                    className="flex-1 h-9 px-3 text-sm rounded-xl border border-[#EEDCE2]"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyAdminOtp}
                    className="px-3 h-9 text-xs font-semibold bg-[#B5536E] text-white rounded-xl cursor-pointer"
                  >
                    {isEn ? 'Verify' : 'Verifikasi'}
                  </button>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={admUsername}
                  onChange={(e) => setAdmUsername(e.target.value)}
                  placeholder="Username"
                  className="h-9 px-3 text-sm rounded-xl border border-[#EEDCE2]"
                />
                <select
                  value={admTier}
                  onChange={(e) => setAdmTier(e.target.value as AdminTier)}
                  className="h-9 px-2 text-xs rounded-xl border border-[#EEDCE2]"
                >
                  <option value="admin_konten">
                    {isEn ? 'Content Admin' : 'Admin Konten'}
                  </option>
                  <option value="admin_keuangan">
                    {isEn ? 'Finance Admin' : 'Admin Keuangan'}
                  </option>
                  <option value="super_admin">Super Admin</option>
                </select>
              </div>
              <div className="relative">
                <input
                  type={showAdminPassword ? 'text' : 'password'}
                  required
                  value={admPassword}
                  onChange={(e) => setAdmPassword(e.target.value)}
                  placeholder={
                    isEn
                      ? 'Password (min. 8 chars + number)'
                      : 'Sandi (min. 8 karakter + angka)'
                  }
                  className="w-full h-9 pl-3 pr-10 text-sm rounded-xl border border-[#EEDCE2] focus:border-[#B5536E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPassword((prev) => !prev)}
                  aria-label={
                    showAdminPassword
                      ? isEn
                        ? 'Hide password'
                        : 'Sembunyikan kata sandi'
                      : isEn
                        ? 'Show password'
                        : 'Tampilkan kata sandi'
                  }
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-[#8C767F] hover:text-[#B5536E] hover:bg-[#FAF2F4] transition-colors cursor-pointer"
                >
                  {showAdminPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              <input
                type="text"
                required
                value={admInviteCode}
                onChange={(e) => setAdmInviteCode(e.target.value)}
                placeholder={
                  isEn
                    ? 'Admin Invite Token (PN-ADM-...)'
                    : 'Token Undangan Admin (PN-ADM-...)'
                }
                className="w-full h-9 px-3 text-sm rounded-xl border border-[#EEDCE2]"
              />
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono bg-[#FAF2F4] px-3 py-2 rounded-xl border border-[#EEDCE2]">
                  {captchaQuestion || '...'}
                </span>
                <input
                  type="text"
                  required
                  value={captchaAnswer}
                  onChange={(e) => setCaptchaAnswer(e.target.value)}
                  placeholder={isEn ? 'Answer' : 'Jawaban'}
                  className="flex-1 h-9 px-3 text-sm rounded-xl border border-[#EEDCE2]"
                />
                <button
                  type="button"
                  onClick={loadCaptcha}
                  aria-label="Muat ulang CAPTCHA"
                  className="p-2 text-[#6E5A62] hover:text-[#2D2226] cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-[#B5536E] text-white text-sm font-semibold rounded-xl cursor-pointer"
              >
                {loading
                  ? isEn
                    ? 'Submitting...'
                    : 'Memproses...'
                  : isEn
                    ? 'Register Admin'
                    : 'Daftar Admin'}
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="w-full text-xs text-[#6E5A62] hover:underline cursor-pointer"
              >
                {isEn ? 'Back to Login' : 'Kembali ke Login'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
