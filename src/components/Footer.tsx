import { Mail, MapPin, Phone } from 'lucide-react';
import { Language } from '../data/libraryData';

interface FooterProps {
  language: Language;
  onOpenAuthModal: () => void;
}

export function Footer({ language, onOpenAuthModal }: FooterProps) {
  return (
    <footer id="contact-footer" className="bg-[#222222] text-neutral-300 border-t border-neutral-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <div className="inline-flex items-center gap-2 bg-[#f7941d] text-white px-4 py-2 mb-4">
            <span className="font-display text-lg font-extrabold tracking-tight">
              THE LIBRARY
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed max-w-sm">
            {language === 'en'
              ? 'An open digital reading portal built so visitors and guests can search catalogs, preview chapters, and organize reading lists without creating an account.'
              : 'Portal perpustakaan digital terbuka agar pengunjung dapat mencari katalog, membaca pratinjau bab, dan menyusun daftar bacaan tanpa wajib login atau membuat akun.'}
          </p>
        </div>

        <div>
          <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider mb-4">
            {language === 'en' ? 'Quick Navigation' : 'Navigasi Cepat'}
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm">
            <li>
              <a href="#home" className="hover:text-[#f7941d] transition-colors">
                {language === 'en' ? 'Search Catalog' : 'Cari Katalog'}
              </a>
            </li>
            <li>
              <a href="#welcome-section" className="hover:text-[#f7941d] transition-colors">
                {language === 'en' ? 'eBooks & Audiobooks' : 'eBook & Audiobook'}
              </a>
            </li>
            <li>
              <a href="#top-categories" className="hover:text-[#f7941d] transition-colors">
                {language === 'en' ? 'Top Categories' : 'Kategori Unggulan'}
              </a>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="hover:text-[#f7941d] transition-colors cursor-pointer"
              >
                {language === 'en'
                  ? 'Optional Member / Admin Portal'
                  : 'Portal Opsional Anggota / Admin'}
              </button>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider mb-4">
            {language === 'en' ? 'Contact Desk' : 'Hubungi Kami'}
          </h3>
          <ul className="space-y-2.5 text-xs sm:text-sm text-neutral-400">
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#f7941d] shrink-0" />
              <a href="mailto:info@library-theme.com" className="hover:text-white transition-colors">
                info@library-theme.com
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#f7941d] shrink-0" />
              <span className="tabular-nums">+1 (555) 234-8910</span>
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#f7941d] shrink-0 mt-0.5" />
              <span>420 Reading Room Avenue, Public Archive Hall</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-800 py-4 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500">
          <span>© 2026 The Library. All rights reserved.</span>
          <span>
            {language === 'en'
              ? 'Guest Reading Mode Active · No Sign-In Required'
              : 'Mode Baca Tamu Aktif · Tanpa Perlu Login'}
          </span>
        </div>
      </div>
    </footer>
  );
}
