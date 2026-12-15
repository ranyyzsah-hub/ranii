import { FormEvent, useState } from 'react';
import { Plus, ShieldCheck, Trash2, User, X } from 'lucide-react';
import {
  Book,
  BookFormat,
  CATEGORIES,
  CategoryName,
  Language,
  UserSession,
} from '../data/libraryData';

interface AuthAdminModalProps {
  authOpen: boolean;
  adminPanelOpen: boolean;
  language: Language;
  session: UserSession;
  books: Book[];
  onCloseAuth: () => void;
  onCloseAdminPanel: () => void;
  onLogin: (session: UserSession) => void;
  onContinueAsGuest: () => void;
  onAddBook: (book: Book) => void;
  onDeleteBook: (id: string) => void;
}

export function AuthAdminModal({
  authOpen,
  adminPanelOpen,
  language,
  session,
  books,
  onCloseAuth,
  onCloseAdminPanel,
  onLogin,
  onContinueAsGuest,
  onAddBook,
  onDeleteBook,
}: AuthAdminModalProps) {
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [roleChoice, setRoleChoice] = useState<'member' | 'admin'>('member');
  const [adminPin, setAdminPin] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Admin New Book Form State
  const [title, setTitle] = useState('');
  const [authorFirst, setAuthorFirst] = useState('');
  const [authorLast, setAuthorLast] = useState('');
  const [category, setCategory] = useState<CategoryName>('Arts & Photography');
  const [format, setFormat] = useState<BookFormat>('EBOOK');
  const [publisher, setPublisher] = useState('');
  const [year, setYear] = useState('2026');
  const [synopsis, setSynopsis] = useState('');

  const handleAuthSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (roleChoice === 'admin' && adminPin.trim() !== 'admin123') {
      setAuthError(
        language === 'en'
          ? 'Enter demo Admin PIN: admin123 (or continue as Guest).'
          : 'Masukkan PIN Admin demo: admin123 (atau lanjut sebagai Tamu).'
      );
      return;
    }

    onLogin({
      role: roleChoice,
      name:
        nameInput.trim() ||
        (roleChoice === 'admin' ? 'Library Admin' : 'Library Member'),
      email: emailInput.trim() || undefined,
    });
    onCloseAuth();
  };

  const handleCreateBook = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !authorFirst.trim() || !authorLast.trim()) return;

    const newBook: Book = {
      id: `bk-${Date.now()}`,
      title: title.trim(),
      authorFirst: authorFirst.trim(),
      authorLast: authorLast.trim(),
      category,
      format,
      publisher: publisher.trim() || 'The Library Press',
      year: Number(year) || 2026,
      isbn: `978-1-${Math.floor(1000 + Math.random() * 8999)}-${Math.floor(
        1000 + Math.random() * 8999
      )}-0`,
      pages: 240,
      jacketPalette: {
        bg: '#233142',
        accent: '#f7941d',
        text: '#f8fafc',
        motif: 'arch',
      },
      synopsis:
        synopsis.trim() ||
        'Added directly from the Library Admin catalog desk and immediately visible to guest visitors.',
      sampleExcerpt:
        'Chapter 1 — Open this newly cataloged edition in the guest reading room.',
    };

    onAddBook(newBook);
    setTitle('');
    setAuthorFirst('');
    setAuthorLast('');
    setPublisher('');
    setSynopsis('');
  };

  return (
    <>
      {/* Optional Auth Modal */}
      {authOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Optional Member or Admin Sign In"
        >
          <div className="bg-white w-full max-w-md shadow-2xl border border-neutral-200">
            <div className="px-6 py-4 bg-[#2b2b2b] text-white flex items-center justify-between">
              <h2 className="font-display text-base font-bold">
                {language === 'en'
                  ? 'Optional Member / Admin Portal'
                  : 'Portal Opsional Anggota / Admin'}
              </h2>
              <button
                type="button"
                onClick={onCloseAuth}
                aria-label="Close Login Modal"
                className="p-1 text-neutral-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Primary Guest Option */}
              <div className="bg-amber-50 border border-amber-200 p-4 space-y-3">
                <p className="text-xs sm:text-sm text-neutral-800 leading-relaxed">
                  {language === 'en'
                    ? 'Do not want to log in or create an account? You can browse all books, search authors, and read previews right away as a Guest.'
                    : 'Tidak ingin login atau membuat akun? Anda dapat langsung mencari buku, melihat kategori, dan membaca pratinjau sebagai Tamu.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onContinueAsGuest();
                    onCloseAuth();
                  }}
                  className="w-full py-2.5 bg-[#f7941d] hover:bg-[#e58512] text-white text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer"
                >
                  {language === 'en'
                    ? 'Continue Without Account (Guest Mode)'
                    : 'Lanjutkan Tanpa Akun (Mode Tamu)'}
                </button>
              </div>

              {/* Optional Sign-In Form */}
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-100 rounded">
                  <button
                    type="button"
                    onClick={() => {
                      setRoleChoice('member');
                      setAuthError(null);
                    }}
                    className={`py-2 text-xs font-semibold rounded flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      roleChoice === 'member'
                        ? 'bg-white text-neutral-900 shadow-sm'
                        : 'text-neutral-600'
                    }`}
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>{language === 'en' ? 'Member' : 'Anggota'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRoleChoice('admin');
                      setAuthError(null);
                    }}
                    className={`py-2 text-xs font-semibold rounded flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      roleChoice === 'admin'
                        ? 'bg-white text-neutral-900 shadow-sm'
                        : 'text-neutral-600'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#f7941d]" />
                    <span>Admin</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    {language === 'en' ? 'Display Name' : 'Nama Tampilan'}
                  </label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder={
                      roleChoice === 'admin' ? 'Library Admin' : 'e.g. Rania Putri'
                    }
                    className="w-full h-10 px-3 text-sm border border-neutral-300 focus:border-[#f7941d] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-700 mb-1">
                    {language === 'en' ? 'Email (Optional)' : 'Email (Opsional)'}
                  </label>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="reader@library-theme.com"
                    className="w-full h-10 px-3 text-sm border border-neutral-300 focus:border-[#f7941d] focus:outline-none"
                  />
                </div>

                {roleChoice === 'admin' && (
                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Admin PIN (Demo: <span className="font-mono">admin123</span>)
                    </label>
                    <input
                      type="password"
                      value={adminPin}
                      onChange={(e) => setAdminPin(e.target.value)}
                      placeholder="admin123"
                      className="w-full h-10 px-3 text-sm border border-neutral-300 focus:border-[#f7941d] focus:outline-none"
                    />
                  </div>
                )}

                {authError && (
                  <p className="text-xs text-red-600 font-medium">{authError}</p>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer"
                >
                  {roleChoice === 'admin'
                    ? language === 'en'
                      ? 'Sign In as Admin'
                      : 'Masuk sebagai Admin'
                    : language === 'en'
                      ? 'Sign In as Member'
                      : 'Masuk sebagai Anggota'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Admin Catalog Manager Drawer */}
      {adminPanelOpen && session.role === 'admin' && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/55"
          role="dialog"
          aria-modal="true"
          aria-label="Admin Catalog Manager"
        >
          <div className="bg-white w-full max-w-lg h-full flex flex-col shadow-2xl">
            <div className="px-6 py-4 bg-[#2b2b2b] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#f7941d]" />
                <h2 className="font-display text-base font-bold">
                  {language === 'en'
                    ? 'Admin Catalog Manager'
                    : 'Pengelola Katalog Admin'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onCloseAdminPanel}
                aria-label="Close Admin Panel"
                className="p-1.5 text-neutral-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <form
                onSubmit={handleCreateBook}
                className="bg-neutral-50 border border-neutral-200 p-4 space-y-3"
              >
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                  {language === 'en' ? 'Add New Book to Public Catalog' : 'Tambah Buku Baru'}
                </h3>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={language === 'en' ? 'Book Title' : 'Judul Buku'}
                  className="w-full h-9 px-3 text-sm bg-white border border-neutral-300 focus:border-[#f7941d] focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={authorFirst}
                    onChange={(e) => setAuthorFirst(e.target.value)}
                    placeholder={language === 'en' ? 'Author First Name' : 'Nama Depan Penulis'}
                    className="h-9 px-3 text-sm bg-white border border-neutral-300 focus:border-[#f7941d] focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    value={authorLast}
                    onChange={(e) => setAuthorLast(e.target.value)}
                    placeholder={language === 'en' ? 'Author Last Name' : 'Nama Belakang Penulis'}
                    className="h-9 px-3 text-sm bg-white border border-neutral-300 focus:border-[#f7941d] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as CategoryName)}
                    className="h-9 px-2.5 text-sm bg-white border border-neutral-300 focus:border-[#f7941d] focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as BookFormat)}
                    className="h-9 px-2.5 text-sm bg-white border border-neutral-300 focus:border-[#f7941d] focus:outline-none"
                  >
                    <option value="EBOOK">EBOOK</option>
                    <option value="AUDIOBOOK">AUDIOBOOK</option>
                    <option value="MAGAZINE">MAGAZINE</option>
                    <option value="TEENS & KIDS">TEENS & KIDS</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={publisher}
                    onChange={(e) => setPublisher(e.target.value)}
                    placeholder={language === 'en' ? 'Publisher' : 'Penerbit'}
                    className="h-9 px-3 text-sm bg-white border border-neutral-300 focus:border-[#f7941d] focus:outline-none"
                  />
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    placeholder="2026"
                    className="h-9 px-3 text-sm bg-white border border-neutral-300 focus:border-[#f7941d] focus:outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  value={synopsis}
                  onChange={(e) => setSynopsis(e.target.value)}
                  placeholder={language === 'en' ? 'Short synopsis...' : 'Sinopsis singkat...'}
                  className="w-full p-2.5 text-sm bg-white border border-neutral-300 focus:border-[#f7941d] focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#f7941d] hover:bg-[#e58512] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{language === 'en' ? 'Publish to Catalog' : 'Terbitkan ke Katalog'}</span>
                </button>
              </form>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500 mb-3">
                  {language === 'en'
                    ? `Current Catalog (${books.length} Titles)`
                    : `Daftar Katalog (${books.length} Judul)`}
                </h3>
                <div className="space-y-2">
                  {books.map((bk) => (
                    <div
                      key={bk.id}
                      className="flex items-center justify-between gap-3 p-3 border border-neutral-200 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-neutral-800 truncate">{bk.title}</p>
                        <p className="text-neutral-500 truncate">
                          {bk.authorFirst} {bk.authorLast} · {bk.category}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteBook(bk.id)}
                        aria-label={`Delete ${bk.title}`}
                        className="p-1.5 text-neutral-400 hover:text-red-600 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
