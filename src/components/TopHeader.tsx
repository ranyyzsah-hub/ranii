import { BookOpen, LogOut, Menu, Plus } from 'lucide-react';
import type {
  AdminNavTab,
  AppLanguage,
  AppRole,
  UserNavTab,
} from '../types/library.ts';

interface TopHeaderProps {
  language: AppLanguage;
  role: AppRole;
  userTab: UserNavTab;
  adminTab: AdminNavTab;
  hasActiveReading: boolean;
  onOpenMobileMenu: () => void;
  onPrimaryAction: () => void;
  onChangeLanguage?: (lang: AppLanguage) => void;
  onLogout: () => void;
}

export function TopHeader({
  language,
  role,
  userTab,
  adminTab,
  hasActiveReading,
  onOpenMobileMenu,
  onPrimaryAction,
  onChangeLanguage,
  onLogout,
}: TopHeaderProps) {
  const isEn = language === 'en';
  const titleMap: Record<string, string> = {
    katalog: isEn ? 'Book Catalog' : 'Katalog Buku',
    peminjaman: isEn ? 'Loans' : 'Peminjaman',
    denda: isEn ? 'Fines & Bills' : 'Denda & Tagihan',
    rak: isEn ? 'Reading Shelf' : 'Rak Tersimpan',
    historis: isEn ? 'Reading History' : 'Historis Baca',
    profil: isEn ? 'Profile' : 'Profil',
    pengaturan: isEn ? 'Settings' : 'Pengaturan',
    ringkasan: isEn ? 'Admin Overview' : 'Ringkasan Admin',
    buku: isEn ? 'Book Collection' : 'Koleksi Buku',
    anggota: isEn ? 'Members' : 'Data Anggota',
  };

  const currentKey = role === 'user' ? userTab : adminTab;

  return (
    <header className="bg-white border-b border-[#EEDCE2] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open Menu"
          className="lg:hidden p-2 rounded-xl border border-[#EEDCE2] text-[#5C4951] cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h2 className="font-serif text-lg sm:text-xl font-semibold text-[#2D2226]">
          {titleMap[currentKey] ?? 'Pustaka Nirmala'}
        </h2>
      </div>

      <div className="flex items-center gap-2.5">
        {onChangeLanguage && (
          <div className="inline-flex items-center bg-[#FAF2F4] border border-[#EEDCE2] rounded-xl p-0.5">
            <button
              type="button"
              onClick={() => onChangeLanguage('id')}
              className={`px-2 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                language === 'id' ? 'bg-[#B5536E] text-white' : 'text-[#5C4951]'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`px-2 py-1 text-[11px] font-semibold rounded-lg cursor-pointer ${
                language === 'en' ? 'bg-[#B5536E] text-white' : 'text-[#5C4951]'
              }`}
            >
              EN
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onPrimaryAction}
          className="px-3.5 py-2 rounded-xl bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          {role === 'admin' ? (
            <>
              <Plus className="w-3.5 h-3.5" />
              <span>{isEn ? 'Add Book' : 'Tambah Buku'}</span>
            </>
          ) : (
            <>
              <BookOpen className="w-3.5 h-3.5" />
              <span>
                {hasActiveReading
                  ? isEn
                    ? 'Continue Reading'
                    : 'Lanjut Baca'
                  : isEn
                    ? 'Start Reading'
                    : 'Mulai Baca'}
              </span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="px-3 py-2 rounded-xl border border-[#EEDCE2] text-xs font-medium text-[#7D3148] hover:bg-[#FAF2F4] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">
            {isEn ? 'Guest View' : 'Mode Tamu'}
          </span>
        </button>
      </div>
    </header>
  );
}
