import { useState } from 'react';
import {
  Mail,
  ShoppingBag,
  UserCheck,
  LogIn,
  Menu,
  X,
  ShieldCheck,
} from 'lucide-react';
import { Language, TRANSLATIONS, UserSession } from '../data/libraryData';

interface HeaderProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  cartCount: number;
  onOpenCart: () => void;
  session: UserSession;
  onOpenAuthModal: () => void;
  onOpenAdminPanel: () => void;
  onResetToGuest: () => void;
  onNavigateHome: () => void;
}

export function Header({
  language,
  onLanguageChange,
  cartCount,
  onOpenCart,
  session,
  onOpenAuthModal,
  onOpenAdminPanel,
  onResetToGuest,
  onNavigateHome,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = TRANSLATIONS[language];

  const navItems = [
    { label: t.nav.home, href: '#home' },
    { label: t.nav.about, href: '#welcome-section' },
    { label: t.nav.books, href: '#top-categories' },
    { label: t.nav.blog, href: '#journal-events' },
    { label: t.nav.authors, href: '#authors-section' },
    { label: t.nav.events, href: '#journal-events' },
    { label: t.nav.contact, href: '#contact-footer' },
  ];

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    if (href === '#home') {
      onNavigateHome();
    }
  };

  return (
    <header className="w-full relative z-30 bg-white shadow-sm">
      {/* Top Amber Utility Bar */}
      <div className="bg-[#f7941d] text-white text-xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-4">
          <p className="truncate font-medium tracking-wide">
            {t.welcomeTop}
          </p>

          <div className="flex items-center gap-4 shrink-0">
            <a
              href="mailto:info@library-theme.com"
              className="hidden md:inline-flex items-center gap-1.5 text-white/95 hover:text-white transition-colors whitespace-nowrap"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>info@library-theme.com</span>
            </a>

            {/* Language Switcher */}
            <div
              className="inline-flex items-center bg-black/15 rounded p-0.5"
              role="group"
              aria-label="Language"
            >
              <button
                type="button"
                onClick={() => onLanguageChange('en')}
                className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  language === 'en'
                    ? 'bg-white text-[#c76d06]'
                    : 'text-white/90 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('id')}
                className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  language === 'id'
                    ? 'bg-white text-[#c76d06]'
                    : 'text-white/90 hover:text-white'
                }`}
              >
                ID
              </button>
            </div>

            {/* Reading Bag Trigger */}
            <button
              type="button"
              onClick={onOpenCart}
              className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded text-white font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{t.bagLabel}</span>
              <span className="tabular-nums bg-white text-[#c76d06] px-1.5 rounded-sm text-[11px] font-bold">
                {cartCount}
              </span>
            </button>

            {/* Optional Member / Admin Access */}
            {session.role === 'guest' ? (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="hidden sm:inline-flex items-center gap-1.5 text-white hover:underline font-medium cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t.loginBtn}</span>
              </button>
            ) : (
              <div className="hidden sm:inline-flex items-center gap-3 shrink-0">
                {session.role === 'admin' && (
                  <button
                    type="button"
                    onClick={onOpenAdminPanel}
                    className="inline-flex items-center gap-1 bg-neutral-900 text-white px-2.5 py-1 rounded text-[11px] font-semibold hover:bg-neutral-800 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#f7941d]" />
                    <span>{t.adminPortalBtn}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onResetToGuest}
                  className="inline-flex items-center gap-1 text-white/95 hover:text-white hover:underline font-medium cursor-pointer whitespace-nowrap"
                  title={t.logoutBtn}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{session.name}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main White Navigation Bar with Signature Amber Brand Block */}
      <div className="bg-white border-b border-neutral-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-stretch justify-between gap-6">
          {/* Signature Brand Block */}
          <a
            href="#home"
            onClick={onNavigateHome}
            className="bg-[#f7941d] text-white px-5 py-3.5 flex items-center gap-2 shrink-0 hover:bg-[#e58512] transition-colors"
          >
            <span className="text-[10px] font-bold tracking-[0.22em] -rotate-90 origin-center opacity-95 select-none">
              {t.brandTop}
            </span>
            <div className="flex flex-col leading-none">
              <span className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight whitespace-nowrap">
                {t.brandMain}
              </span>
              <span className="text-[9px] font-semibold tracking-[0.16em] opacity-95 mt-0.5 whitespace-nowrap">
                {t.brandSub}
              </span>
            </div>
          </a>

          {/* Desktop Single-Line Navigation */}
          <nav
            className="hidden lg:flex items-center gap-6 text-[13px] font-semibold tracking-wide text-neutral-600"
            aria-label="Primary Navigation"
          >
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => handleNavClick(item.href)}
                className="py-2 border-b-2 border-transparent hover:border-[#f7941d] hover:text-[#f7941d] transition-colors whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex lg:hidden items-center gap-2">
            {session.role === 'guest' && (
              <button
                type="button"
                onClick={onOpenAuthModal}
                className="sm:hidden text-xs font-semibold text-neutral-700 hover:text-[#f7941d] px-2.5 py-2 whitespace-nowrap"
              >
                Login
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="p-2.5 text-neutral-700 hover:text-[#f7941d] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-neutral-200 bg-white px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => handleNavClick(item.href)}
                className="block py-2.5 px-2 text-sm font-semibold text-neutral-700 hover:text-[#f7941d] hover:bg-neutral-50 rounded"
              >
                {item.label}
              </a>
            ))}
            {session.role === 'admin' && (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAdminPanel();
                }}
                className="w-full text-left py-2.5 px-2 text-sm font-semibold text-[#c76d06] hover:bg-amber-50 rounded"
              >
                {t.adminPortalBtn}
              </button>
            )}
            {session.role !== 'guest' ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onResetToGuest();
                }}
                className="w-full text-left py-2.5 px-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 rounded"
              >
                {t.logoutBtn}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenAuthModal();
                }}
                className="w-full text-left py-2.5 px-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 rounded"
              >
                {t.loginBtn}
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
