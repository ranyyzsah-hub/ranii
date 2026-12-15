import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Gift,
  Headphones,
  Layers,
  LogIn,
  Mail,
  MapPin,
  Menu,
  Phone,
  RotateCcw,
  ShoppingBag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  BOOK_CATEGORIES,
  HERO_LIBRARY_HALL_IMAGE,
  HERO_LIBRARY_IMAGE,
} from '../data/books.ts';
import type {
  AppLanguage,
  Book,
  BookCategory,
} from '../types/library.ts';
import { BookCoverArtwork } from './BookCoverArtwork.tsx';

type SearchTab = 'BASIC' | 'AUTHOR' | 'PUBLICATIONS';
type CollectionPillar = 'EBOOKS' | 'AUDIOBOOKS' | 'MAGAZINE' | 'TEENS & KIDS';

interface GuestLibraryPortalProps {
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  books: Book[];
  libraryName: string;
  supportEmail: string;
  onOpenLogin: () => void;
  onReadBook: (book: Book, chapterIndex?: number) => void;
  onInspectBook: (book: Book) => void;
}

const CATEGORY_EN_MAP: Record<BookCategory, string> = {
  Semua: 'All Categories',
  'Sastra & Puisi': 'Literature & Poetry',
  Filsafat: 'Philosophy',
  Arsitektur: 'Architecture',
  Sejarah: 'History',
  'Esai & Budaya': 'Essays & Culture',
};

const HERO_SLIDES = [
  {
    id: 'slide-1',
    image: HERO_LIBRARY_IMAGE,
    eyebrowEn: 'ARE YOU SEARCHING A BOOK...?',
    eyebrowId: 'SEDANG MENCARI BUKU...?',
    titleEn: 'BIGGEST LIBRARY',
    titleId: 'PERPUSTAKAAN TERBESAR',
    descEn:
      'Browse Pustaka Nirmala curated books, literary essays, architecture studies, and full digital chapters freely without logging in or creating an account.',
    descId:
      'Jelajahi koleksi buku terkurasi Pustaka Nirmala, esai sastra, arsitektur, hingga bacaan lengkap secara bebas tanpa perlu login atau membuat akun.',
  },
  {
    id: 'slide-2',
    image: HERO_LIBRARY_HALL_IMAGE,
    eyebrowEn: 'OPEN GUEST READING ROOM',
    eyebrowId: 'RUANG BACA TAMU TERBUKA',
    titleEn: 'READ WITHOUT LOGIN',
    titleId: 'BACA TANPA LOGIN',
    descEn:
      'Instant access for guests and visiting librarians to search by author, title, or publisher and open full chapters anytime.',
    descId:
      'Akses instan untuk pengunjung maupun pustakawan tamu mencari berdasarkan penulis, judul, atau penerbit dan membaca bab lengkap kapan saja.',
  },
];

const FEATURED_AUTHORS = [
  {
    name: 'Nadia Kusuma',
    roleEn: 'Essays & Culture',
    roleId: 'Esai & Budaya',
    bioEn: 'Essayist and cultural botanist exploring tropical landscapes and mindful slow living.',
    bioId: 'Penulis esai dan peneliti botani budaya yang mengulas lanskap tropis dan ritme lambat.',
  },
  {
    name: 'Bagus Prakoso',
    roleEn: 'Architecture',
    roleId: 'Arsitektur',
    bioEn: 'Architect and lecturer of vernacular spatial history in Yogyakarta.',
    bioId: 'Arsitek dan pengajar sejarah tata ruang vernakular di Yogyakarta.',
  },
  {
    name: 'Ratna Savitri',
    roleEn: 'Literature & Poetry',
    roleId: 'Sastra & Puisi',
    bioEn: 'Poet and literary translator from the northern coast of Java.',
    bioId: 'Penyair dan penerjemah sastra pesisir utara Jawa.',
  },
  {
    name: 'Dr. Hendra Wijaya',
    roleEn: 'Philosophy',
    roleId: 'Filsafat',
    bioEn: 'Lecturer in ethics and contemplative philosophy for modern life.',
    bioId: 'Dosen etika dan filsafat kontemplatif untuk kehidupan modern.',
  },
];

const LIBRARY_EVENTS = [
  {
    id: 'ev-1',
    titleEn: 'Book Talk & Open Guest Reading Room',
    titleId: 'Bincang Buku & Ruang Baca Tamu Terbuka',
    dateEn: '18 Jan 2027',
    dateId: '18 Jan 2027',
    time: '18:30 – 20:30 WIB',
    locationEn: 'Pustaka Nirmala Main Hall',
    locationId: 'Aula Utama Pustaka Nirmala',
    descEn: 'Open reading circle and book discussion for the public with no membership card required.',
    descId: 'Sesi baca bersama dan bedah buku terbuka untuk umum tanpa wajib kartu anggota.',
  },
  {
    id: 'ev-2',
    titleEn: 'Archipelagic Typography & Classic Manuscripts Workshop',
    titleId: 'Lokakarya Tipografi & Naskah Klasik Nusantara',
    dateEn: '25 Jan 2027',
    dateId: '25 Jan 2027',
    time: '10:00 – 12:30 WIB',
    locationEn: 'Curatorial Room B',
    locationId: 'Ruang Kurasi B',
    descEn: 'Exploring traditional daluang paper heritage, editorial layout, and digital readability.',
    descId: 'Menelusuri sejarah kertas daluang, tata letak buku, dan keterbacaan digital.',
  },
];

export function GuestLibraryPortal({
  language,
  onChangeLanguage,
  books,
  libraryName,
  supportEmail,
  onOpenLogin,
  onReadBook,
  onInspectBook,
}: GuestLibraryPortalProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Hero slider & tabbed search
  const [slideIdx, setSlideIdx] = useState(0);
  const [searchTab, setSearchTab] = useState<SearchTab>('AUTHOR');
  const [field1, setField1] = useState('');
  const [field2, setField2] = useState('');
  const [field3, setField3] = useState('');
  const [appliedSearch, setAppliedSearch] = useState<{
    tab: SearchTab;
    f1: string;
    f2: string;
    f3: string;
  } | null>(null);

  // Collection pillar & categories
  const [activePillar, setActivePillar] = useState<CollectionPillar | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<BookCategory>('Semua');
  const [catPageStart, setCatPageStart] = useState(0);

  // Guest Reading Bag (no login needed)
  const [bagIds, setBagIds] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem('pn_guest_bag_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read error
    }
    return [];
  });
  const [bagOpen, setBagOpen] = useState(false);
  const [guestPassCode, setGuestPassCode] = useState<string | null>(null);

  const visibleCategoryTabs = BOOK_CATEGORIES.slice(catPageStart, catPageStart + 4);

  const updateBag = (next: string[]) => {
    setBagIds(next);
    try {
      window.localStorage.setItem('pn_guest_bag_v1', JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  const handleAddToBag = (book: Book) => {
    if (!bagIds.includes(book.id)) {
      updateBag([...bagIds, book.id]);
    }
  };

  const handleRemoveFromBag = (id: string) => {
    updateBag(bagIds.filter((item) => item !== id));
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('top-categories');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const hasInput = Boolean(field1.trim() || field2.trim() || field3.trim());
    setActivePillar(null);
    setAppliedSearch(
      hasInput
        ? {
            tab: searchTab,
            f1: field1.trim(),
            f2: field2.trim(),
            f3: field3.trim(),
          }
        : null
    );
    scrollToCatalog();
  };

  const handleSelectPillar = (pillar: CollectionPillar) => {
    setAppliedSearch(null);
    setActivePillar((prev) => (prev === pillar ? null : pillar));
    scrollToCatalog();
  };

  const handleFilterAuthor = (authorName: string) => {
    setSearchTab('AUTHOR');
    setActivePillar(null);
    const parts = authorName.split(' ');
    const f1 = parts[0] ?? '';
    const f3 = parts[parts.length - 1] ?? '';
    setField1(f1);
    setField2('');
    setField3(f3);
    setAppliedSearch({ tab: 'AUTHOR', f1, f2: '', f3 });
    scrollToCatalog();
  };

  const clearFilters = () => {
    setAppliedSearch(null);
    setActivePillar(null);
  };

  const filteredBooks = useMemo(() => {
    if (activePillar) {
      if (activePillar === 'EBOOKS') {
        return books.filter((b) => b.category === 'Esai & Budaya' || b.category === 'Filsafat');
      }
      if (activePillar === 'AUDIOBOOKS') {
        return books.filter((b) => b.category === 'Sastra & Puisi');
      }
      if (activePillar === 'MAGAZINE') {
        return books.filter((b) => b.category === 'Arsitektur' || b.category === 'Sejarah');
      }
      return books.filter((b) => b.readingMinutes <= 14);
    }

    if (appliedSearch) {
      const s1 = appliedSearch.f1.toLowerCase();
      const s2 = appliedSearch.f2.toLowerCase();
      const s3 = appliedSearch.f3.toLowerCase();

      return books.filter((b) => {
        if (appliedSearch.tab === 'AUTHOR') {
          const authorLow = b.author.toLowerCase();
          return (
            (!s1 || authorLow.includes(s1)) &&
            (!s2 || authorLow.includes(s2)) &&
            (!s3 || authorLow.includes(s3))
          );
        }
        if (appliedSearch.tab === 'BASIC') {
          return (
            (!s1 ||
              b.title.toLowerCase().includes(s1) ||
              b.subtitle.toLowerCase().includes(s1) ||
              b.synopsis.toLowerCase().includes(s1)) &&
            (!s2 || b.isbn.toLowerCase().includes(s2) || b.catalogNumber.toLowerCase().includes(s2)) &&
            (!s3 || b.category.toLowerCase().includes(s3))
          );
        }
        return (
          (!s1 || b.publisher.toLowerCase().includes(s1)) &&
          (!s2 || String(b.year).includes(s2)) &&
          (!s3 || b.category.toLowerCase().includes(s3))
        );
      });
    }

    if (selectedCategory === 'Semua') {
      return books;
    }
    return books.filter((b) => b.category === selectedCategory);
  }, [books, activePillar, appliedSearch, selectedCategory]);

  const bagBooks = useMemo(
    () => books.filter((b) => bagIds.includes(b.id)),
    [books, bagIds]
  );

  const currentSlide = HERO_SLIDES[slideIdx];
  const isEn = language === 'en';

  const placeholders =
    searchTab === 'AUTHOR'
      ? isEn
        ? ['First Name', 'Middle Name', 'Last Name', 'SEARCH AUTHOR']
        : ['Nama Depan', 'Nama Tengah', 'Nama Belakang', 'CARI PENULIS']
      : searchTab === 'BASIC'
        ? isEn
          ? ['Book Title or Keyword', 'ISBN / Catalog Code', 'Category', 'SEARCH BOOKS']
          : ['Judul / Kata Kunci', 'ISBN / Kode Katalog', 'Kategori', 'CARI BUKU']
        : isEn
          ? ['Publisher Name', 'Publication Year', 'Category', 'SEARCH PUBLICATIONS']
          : ['Nama Penerbit', 'Tahun Terbit', 'Kategori', 'CARI PENERBIT'];

  const searchTabLabels: Record<SearchTab, string> = {
    BASIC: isEn ? 'BASIC' : 'DASAR',
    AUTHOR: isEn ? 'AUTHOR' : 'PENULIS',
    PUBLICATIONS: isEn ? 'PUBLICATIONS' : 'PENERBIT',
  };

  const navItems = [
    { label: isEn ? 'HOME' : 'BERANDA', href: '#home' },
    { label: isEn ? 'ABOUT US' : 'TENTANG', href: '#welcome-section' },
    { label: isEn ? 'OUR BOOKS' : 'KOLEKSI BUKU', href: '#top-categories' },
    { label: isEn ? 'BLOG' : 'JURNAL', href: '#journal-events' },
    { label: isEn ? 'AUTHORS' : 'PENULIS', href: '#authors-section' },
    { label: isEn ? 'EVENTS' : 'AGENDA', href: '#journal-events' },
    { label: isEn ? 'CONTACT US' : 'KONTAK', href: '#contact-footer' },
  ];

  const pillars: {
    key: CollectionPillar;
    titleEn: string;
    titleId: string;
    descEn: string;
    descId: string;
    icon: typeof Gift;
  }[] = [
    {
      key: 'EBOOKS',
      titleEn: 'EBOOKS',
      titleId: 'E-BOOK',
      descEn: 'An electronic edition of curated books ready to read instantly on your screen.',
      descId: 'Koleksi buku digital esai dan filsafat yang siap dibaca langsung tanpa akun.',
      icon: Gift,
    },
    {
      key: 'AUDIOBOOKS',
      titleEn: 'AUDIOBOOKS',
      titleId: 'BUKU AUDIO',
      descEn: 'Lyrical prose, classic poetry, and atmospheric storytelling collections.',
      descId: 'Kumpulan prosa liris, puisi pesisir, dan kisah sastra pilihan.',
      icon: Headphones,
    },
    {
      key: 'MAGAZINE',
      titleEn: 'MAGAZINE',
      titleId: 'MAJALAH',
      descEn: 'Architecture monographs, maritime cartography, and illustrated periodicals.',
      descId: 'Monograf arsitektur tropis, kartografi maritim, dan kajian sejarah.',
      icon: Layers,
    },
    {
      key: 'TEENS & KIDS',
      titleEn: 'TEENS & KIDS',
      titleId: 'REMAJA & ANAK',
      descEn: 'Accessible short reads and engaging stories for students and young readers.',
      descId: 'Bacaan ringan dan kisah inspiratif ramah pelajar maupun pembaca muda.',
      icon: Calculator,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF9FA] text-[#2D2226]">
      {/* Header */}
      <header className="w-full relative z-30 bg-white shadow-sm">
        {/* Top Rosewood Pink Utility Bar */}
        <div className="bg-[#B5536E] text-white text-xs">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-4">
            <p className="truncate font-medium">
              {isEn
                ? `Welcome to ${libraryName} · Guest Mode (No Login Needed)`
                : `Selamat Datang di ${libraryName} · Mode Tamu (Tanpa Login)`}
            </p>

            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <a
                href={`mailto:${supportEmail}`}
                className="hidden md:inline-flex items-center gap-1.5 text-white/95 hover:text-white whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>{supportEmail}</span>
              </a>

              <div className="inline-flex items-center bg-[#2D2226]/20 rounded p-0.5">
                <button
                  type="button"
                  onClick={() => onChangeLanguage('en')}
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded cursor-pointer ${
                    language === 'en' ? 'bg-white text-[#7D3148]' : 'text-white/90'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => onChangeLanguage('id')}
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded cursor-pointer ${
                    language === 'id' ? 'bg-white text-[#7D3148]' : 'text-white/90'
                  }`}
                >
                  ID
                </button>
              </div>

              <button
                type="button"
                onClick={() => setBagOpen(true)}
                className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 px-2.5 py-1 rounded text-white font-semibold cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">
                  {isEn ? 'Reading Bag' : 'Tas Baca'}
                </span>
                <span className="tabular-nums bg-white text-[#7D3148] px-1.5 rounded-sm text-[11px] font-bold">
                  {bagBooks.length}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-1.5 bg-[#2D2226] hover:bg-[#3F3136] px-3 py-1 rounded text-white font-semibold cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5 text-[#F3B5C6]" />
                <span>{isEn ? 'Member / Admin Login' : 'Masuk Anggota / Admin'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Navigation Bar */}
        <div className="bg-white border-b border-[#EEDCE2]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-stretch justify-between gap-6">
            <a
              href="#home"
              onClick={clearFilters}
              className="bg-[#B5536E] text-white px-5 py-3.5 flex items-center gap-2 shrink-0 hover:bg-[#9E435C] transition-colors"
            >
              <span className="text-[10px] font-bold tracking-[0.22em] -rotate-90 origin-center opacity-95 select-none">
                THE
              </span>
              <div className="flex flex-col leading-none">
                <span className="font-display text-2xl sm:text-[26px] font-extrabold tracking-tight whitespace-nowrap">
                  LIBRARY
                </span>
                <span className="text-[9px] font-semibold tracking-[0.16em] opacity-95 mt-0.5 whitespace-nowrap">
                  {libraryName.toUpperCase()} · {isEn ? 'ONLINE LIBRARY' : 'PERPUSTAKAAN DIGITAL'}
                </span>
              </div>
            </a>

            <nav className="hidden lg:flex items-center gap-6 text-[13px] font-semibold tracking-wide text-[#5C4951]">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="py-2 border-b-2 border-transparent hover:border-[#B5536E] hover:text-[#B5536E] transition-colors whitespace-nowrap shrink-0"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex lg:hidden items-center">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label="Toggle Menu"
                className="p-2.5 text-[#5C4951] hover:text-[#B5536E] cursor-pointer"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="lg:hidden border-t border-[#EEDCE2] bg-white px-4 py-3 space-y-1">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2.5 px-2 text-sm font-semibold text-[#5C4951] hover:text-[#B5536E]"
                >
                  {item.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Carousel + Overlapping Search Tabs */}
        <section id="home" className="relative w-full bg-neutral-900">
          <div className="relative min-h-[420px] md:min-h-[470px] flex items-center overflow-hidden">
            <img
              src={currentSlide.image}
              alt={isEn ? currentSlide.titleEn : currentSlide.titleId}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/30"
            />

            <button
              type="button"
              onClick={() =>
                setSlideIdx((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1))
              }
              aria-label="Previous Slide"
              className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 z-20 p-2 text-white/80 hover:text-white cursor-pointer"
            >
              <ChevronLeft className="w-8 h-8 sm:w-10 sm:h-10 stroke-[1.75]" />
            </button>

            <button
              type="button"
              onClick={() =>
                setSlideIdx((prev) => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1))
              }
              aria-label="Next Slide"
              className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 z-20 p-2 text-white/80 hover:text-white cursor-pointer"
            >
              <ChevronRight className="w-8 h-8 sm:w-10 sm:h-10 stroke-[1.75]" />
            </button>

            <div className="relative z-10 max-w-6xl mx-auto w-full px-12 sm:px-16 pb-16 pt-12">
              <div className="max-w-2xl">
                <p className="text-sm sm:text-lg font-medium tracking-[0.08em] text-white/95 uppercase mb-2">
                  {isEn ? currentSlide.eyebrowEn : currentSlide.eyebrowId}
                </p>
                <h1 className="font-display text-4xl sm:text-5xl md:text-[54px] font-extrabold text-white tracking-tight leading-[1.06] mb-4">
                  {isEn ? currentSlide.titleEn : currentSlide.titleId}
                </h1>
                <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl">
                  {isEn ? currentSlide.descEn : currentSlide.descId}
                </p>
              </div>
            </div>

            {/* Overlapping Search Mode Tabs */}
            <div className="absolute bottom-0 left-0 right-0 z-20">
              <div className="max-w-6xl mx-auto px-4 sm:px-6">
                <div className="inline-flex items-end" role="tablist">
                  {(['BASIC', 'AUTHOR', 'PUBLICATIONS'] as SearchTab[]).map((tab) => {
                    const active = searchTab === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          setSearchTab(tab);
                          setField1('');
                          setField2('');
                          setField3('');
                        }}
                        className={`px-5 sm:px-8 text-xs sm:text-[13px] font-bold tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#B5536E] text-white py-3.5 shadow-md'
                            : 'bg-white text-[#5C4951] hover:text-[#B5536E] py-3 border-r border-[#EEDCE2]'
                        }`}
                      >
                        {searchTabLabels[tab]}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Connected Dark Plum Search Bar */}
          <div className="bg-[#2D2226] border-b border-[#3F3136]">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
              <form
                onSubmit={handleSearchSubmit}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center"
              >
                <input
                  type="text"
                  value={field1}
                  onChange={(e) => setField1(e.target.value)}
                  placeholder={placeholders[0]}
                  aria-label={placeholders[0]}
                  className="h-11 px-4 bg-[#45353B] text-white placeholder-[#D7BFC7]/80 text-sm rounded-[2px] border border-transparent focus:border-[#F3B5C6] focus:outline-none"
                />
                <input
                  type="text"
                  value={field2}
                  onChange={(e) => setField2(e.target.value)}
                  placeholder={placeholders[1]}
                  aria-label={placeholders[1]}
                  className="h-11 px-4 bg-[#45353B] text-white placeholder-[#D7BFC7]/80 text-sm rounded-[2px] border border-transparent focus:border-[#F3B5C6] focus:outline-none"
                />
                <input
                  type="text"
                  value={field3}
                  onChange={(e) => setField3(e.target.value)}
                  placeholder={placeholders[2]}
                  aria-label={placeholders[2]}
                  className="h-11 px-4 bg-[#45353B] text-white placeholder-[#D7BFC7]/80 text-sm rounded-[2px] border border-transparent focus:border-[#F3B5C6] focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-11 px-6 bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs sm:text-[13px] font-bold tracking-wider uppercase rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
                >
                  {placeholders[3]}
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* Welcome To The Library (4 Format Pillars) */}
        <section id="welcome-section" className="bg-[#FDF9FA] py-16 sm:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-xl mx-auto mb-12">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2D2226] tracking-tight mb-2">
                {isEn ? 'Welcome To The Library' : `Selamat Datang Di ${libraryName}`}
              </h2>
              <p className="text-sm text-[#6E5A62] mb-5">
                {isEn
                  ? 'Welcome to the Most Popular Library Today'
                  : 'Jelajahi koleksi paling populer hari ini tanpa perlu login'}
              </p>

              <div className="flex items-center justify-center gap-3 max-w-[220px] mx-auto">
                <span className="h-px flex-1 bg-[#EEDCE2]" />
                <BookOpen className="w-4 h-4 text-[#B5536E]" />
                <span className="h-px flex-1 bg-[#EEDCE2]" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {pillars.map((item) => {
                const Icon = item.icon;
                const selected = activePillar === item.key;
                return (
                  <div
                    key={item.key}
                    className={`group text-center flex flex-col items-center px-4 pt-4 pb-6 bg-white border-b-2 transition-colors ${
                      selected
                        ? 'border-[#B5536E]'
                        : 'border-[#EEDCE2] hover:border-[#B5536E]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectPillar(item.key)}
                      className={`w-16 h-16 rounded-md border flex items-center justify-center mb-6 transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#B5536E] bg-[#FAF2F4] text-[#B5536E]'
                          : 'border-[#EEDCE2] text-[#6E5A62] group-hover:border-[#B5536E] group-hover:text-[#B5536E]'
                      }`}
                    >
                      <Icon className="w-6 h-6 stroke-[1.75]" />
                    </button>

                    <h3 className="font-display text-sm font-bold tracking-wider text-[#2D2226] uppercase mb-3">
                      {isEn ? item.titleEn : item.titleId}
                    </h3>

                    <p className="text-xs sm:text-[13px] text-[#6E5A62] leading-relaxed mb-5 flex-1">
                      {isEn ? item.descEn : item.descId}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleSelectPillar(item.key)}
                      className={`text-xs font-semibold tracking-wide cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'text-[#B5536E]'
                          : 'text-[#5C4951] group-hover:text-[#B5536E]'
                      }`}
                    >
                      {isEn ? 'Read More' : 'Lihat Koleksi'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Our Top Categories (Dark Plum Showcase) */}
        <section id="top-categories" className="bg-[#2D2226] py-16 sm:py-20 text-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-xl mx-auto mb-10">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight mb-2">
                {isEn ? 'Our Top Categories' : 'Kategori Unggulan Kami'}
              </h2>
              <p className="text-sm text-[#D7BFC7] mb-5">
                {isEn
                  ? 'Here are some of the Top Categories of the Books Available'
                  : 'Berikut adalah kategori buku terbaik yang langsung tersedia untuk dibaca'}
              </p>

              <div className="flex items-center justify-center gap-3 max-w-[220px] mx-auto">
                <span className="h-px flex-1 bg-white/25" />
                <BookOpen className="w-4 h-4 text-[#F3B5C6]" />
                <span className="h-px flex-1 bg-white/25" />
              </div>
            </div>

            {/* White Horizontal Category Bar */}
            <div className="bg-white text-[#5C4951] flex items-stretch shadow-md mb-6 overflow-hidden">
              <button
                type="button"
                onClick={() => setCatPageStart((p) => Math.max(0, p - 1))}
                disabled={catPageStart === 0}
                aria-label="Previous Categories"
                className="w-12 shrink-0 flex items-center justify-center border-r border-[#EEDCE2] hover:bg-[#FAF2F4] disabled:opacity-35 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="flex-1 flex items-center justify-start sm:justify-center overflow-x-auto">
                {visibleCategoryTabs.map((cat) => {
                  const active =
                    !activePillar && !appliedSearch && selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        clearFilters();
                        setSelectedCategory(cat);
                      }}
                      className={`px-5 sm:px-6 py-4 text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#B5536E] text-white'
                          : 'text-[#5C4951] hover:text-[#B5536E] hover:bg-[#FAF2F4]'
                      }`}
                    >
                      {isEn ? CATEGORY_EN_MAP[cat] : cat}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  setCatPageStart((p) =>
                    p + 4 < BOOK_CATEGORIES.length ? p + 1 : p
                  )
                }
                disabled={catPageStart + 4 >= BOOK_CATEGORIES.length}
                aria-label="Next Categories"
                className="w-12 shrink-0 flex items-center justify-center border-l border-[#EEDCE2] hover:bg-[#FAF2F4] disabled:opacity-35 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {(activePillar || appliedSearch) && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 bg-[#3C2D33] border border-white/10 px-4 py-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-[#FAF2F4]">
                  <span className="font-semibold text-[#F3B5C6]">
                    {isEn ? 'Active Filter:' : 'Filter Aktif:'}
                  </span>
                  <span>
                    {activePillar
                      ? activePillar
                      : `${appliedSearch?.tab}: "${[
                          appliedSearch?.f1,
                          appliedSearch?.f2,
                          appliedSearch?.f3,
                        ]
                          .filter(Boolean)
                          .join(' ')}"`}
                  </span>
                  <span className="text-[#D7BFC7] tabular-nums">
                    ({filteredBooks.length} {isEn ? 'books' : 'buku'})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Reset Filter' : 'Reset Filter'}</span>
                </button>
              </div>
            )}

            {/* White Book Cards Showcase */}
            <div className="bg-white p-5 sm:p-7 shadow-lg text-[#2D2226]">
              {filteredBooks.length === 0 ? (
                <div className="py-12 text-center space-y-4">
                  <p className="text-sm text-[#6E5A62]">
                    {isEn
                      ? 'No books matched your filter. Reset to see all books.'
                      : 'Tidak ada buku yang cocok dengan pencarian Anda.'}
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="inline-flex items-center gap-2 bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-bold uppercase px-5 py-2.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{isEn ? 'Show All Books' : 'Tampilkan Semua'}</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {filteredBooks.map((book, idx) => {
                    const inBag = bagIds.includes(book.id);
                    const featuredCard = idx === 2 && !appliedSearch && !activePillar;
                    return (
                      <article
                        key={book.id}
                        className={`group flex flex-col border transition-colors ${
                          featuredCard
                            ? 'border-[#E7B7C5] bg-[#FAF2F4]'
                            : 'border-[#EEDCE2] bg-white hover:border-[#B5536E]/60'
                        }`}
                      >
                        <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#FAF2F4]">
                          <BookCoverArtwork
                            book={book}
                            className="transition-transform duration-300 group-hover:scale-[1.03]"
                          />

                          <div
                            className={`absolute inset-0 flex flex-col items-center justify-end p-4 transition-opacity duration-200 ${
                              featuredCard
                                ? 'bg-gradient-to-t from-[#B5536E]/90 via-[#B5536E]/30 to-transparent opacity-100'
                                : 'bg-gradient-to-t from-[#2D2226]/85 via-[#2D2226]/35 to-transparent opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                            }`}
                          >
                            <div className="w-full space-y-2">
                              <button
                                type="button"
                                onClick={() => handleAddToBag(book)}
                                className={`w-full py-2 px-3 text-[11px] font-bold tracking-wider uppercase border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                                  inBag
                                    ? 'bg-[#2D2226] border-[#2D2226] text-white'
                                    : featuredCard
                                      ? 'bg-[#7D3148]/95 hover:bg-[#2D2226] border-white/80 text-white'
                                      : 'bg-[#B5536E] hover:bg-[#9E435C] border-[#B5536E] text-white'
                                }`}
                              >
                                {inBag ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>{isEn ? 'IN READING BAG' : 'DI TAS BACA'}</span>
                                  </>
                                ) : (
                                  <>
                                    <ShoppingBag className="w-3.5 h-3.5" />
                                    <span>{isEn ? 'ADD TO CART' : 'TAMBAH KE TAS'}</span>
                                  </>
                                )}
                              </button>

                              <div className="grid grid-cols-2 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => onReadBook(book, 0)}
                                  className="py-1.5 px-2 text-[11px] font-semibold uppercase bg-white/95 hover:bg-white text-[#2D2226] cursor-pointer flex items-center justify-center gap-1"
                                >
                                  <BookOpen className="w-3 h-3" />
                                  <span>{isEn ? 'READ' : 'BACA'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onInspectBook(book)}
                                  className="py-1.5 px-2 text-[11px] font-semibold uppercase bg-white/95 hover:bg-white text-[#2D2226] cursor-pointer flex items-center justify-center gap-1"
                                >
                                  <Eye className="w-3 h-3" />
                                  <span>{isEn ? 'DETAIL' : 'DETAIL'}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onInspectBook(book)}
                          className={`px-3 py-3.5 text-center cursor-pointer transition-colors ${
                            featuredCard
                              ? 'bg-[#B5536E]/15 group-hover:bg-[#B5536E]/25'
                              : 'bg-white'
                          }`}
                        >
                          <h3 className="text-sm font-bold text-[#2D2226] truncate">
                            {book.title}
                          </h3>
                          <p className="text-xs text-[#6E5A62] mt-0.5 truncate">
                            {book.author} · {isEn ? CATEGORY_EN_MAP[book.category] : book.category}
                          </p>
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Featured Authors & Library Events */}
        <div className="bg-[#FDF9FA] border-t border-[#EEDCE2]">
          <section id="authors-section" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-4 border-b border-[#EEDCE2]">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#2D2226]">
                  {isEn ? 'Featured Authors' : 'Penulis Pilihan'}
                </h2>
                <p className="text-sm text-[#6E5A62] mt-1">
                  {isEn
                    ? 'Click any author to filter their books immediately without logging in.'
                    : 'Klik nama penulis untuk langsung memfilter karya mereka tanpa login.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {FEATURED_AUTHORS.map((author) => (
                <button
                  key={author.name}
                  type="button"
                  onClick={() => handleFilterAuthor(author.name)}
                  className="text-left bg-white border border-[#EEDCE2] hover:border-[#B5536E] p-5 transition-colors cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-md bg-[#FAF2F4] text-[#B5536E] flex items-center justify-center mb-4">
                      <User className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-base font-bold text-[#2D2226]">
                      {author.name}
                    </h3>
                    <p className="text-xs text-[#7D3148] font-medium mt-0.5 mb-2.5">
                      {isEn ? author.roleEn : author.roleId}
                    </p>
                    <p className="text-xs text-[#6E5A62] leading-relaxed">
                      {isEn ? author.bioEn : author.bioId}
                    </p>
                  </div>
                  <span className="mt-4 pt-3 border-t border-[#F4EAEE] text-xs font-semibold text-[#B5536E]">
                    {isEn ? 'View Works →' : 'Lihat Karya →'}
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section
            id="journal-events"
            className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 grid grid-cols-1 md:grid-cols-2 gap-8"
          >
            {LIBRARY_EVENTS.map((ev) => (
              <article key={ev.id} className="bg-white border border-[#EEDCE2] p-6">
                <div className="flex items-center justify-between gap-2 text-xs text-[#7D3148] font-semibold mb-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {isEn ? ev.dateEn : ev.dateId} · {ev.time}
                  </span>
                  <span className="text-[#6E5A62] font-normal inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {isEn ? ev.locationEn : ev.locationId}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#2D2226] mb-2">
                  {isEn ? ev.titleEn : ev.titleId}
                </h3>
                <p className="text-xs sm:text-sm text-[#5C4951] leading-relaxed">
                  {isEn ? ev.descEn : ev.descId}
                </p>
              </article>
            ))}
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer id="contact-footer" className="bg-[#23191D] text-[#D7BFC7] border-t border-[#3F3136]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="inline-flex items-center bg-[#B5536E] text-white px-4 py-2 mb-4">
              <span className="font-display text-lg font-extrabold tracking-tight">
                THE LIBRARY · {libraryName.toUpperCase()}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#C3A9B2] leading-relaxed max-w-sm">
              {isEn
                ? 'Guest reading portal allowing visitors to search catalogs, read full digital chapters, and collect titles without creating an account.'
                : 'Portal baca tamu agar pengunjung dapat mencari katalog, membaca bab lengkap, dan menyusun tas baca tanpa perlu login atau membuat akun.'}
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider mb-4">
              {isEn ? 'Navigation' : 'Navigasi'}
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <a href="#home" className="hover:text-[#F3B5C6]">
                  {isEn ? 'Search Books & Authors' : 'Cari Buku & Penulis'}
                </a>
              </li>
              <li>
                <a href="#top-categories" className="hover:text-[#F3B5C6]">
                  {isEn ? 'Top Categories' : 'Kategori Unggulan'}
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="hover:text-[#F3B5C6] cursor-pointer"
                >
                  {isEn ? 'Optional Member / Admin Login' : 'Masuk Anggota / Admin (Opsional)'}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider mb-4">
              {isEn ? 'Contact Desk' : 'Kontak Layanan'}
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#C3A9B2]">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#F3B5C6]" />
                <a href={`mailto:${supportEmail}`} className="hover:text-white">
                  {supportEmail}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#F3B5C6]" />
                <span>+62 22 420-8910</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#F3B5C6] mt-0.5" />
                <span>
                  {isEn ? `Open Reading Room · ${libraryName}` : `Ruang Baca Terbuka ${libraryName}`}
                </span>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#3F3136] py-4 px-4 sm:px-6 text-xs text-[#9C828B]">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <span>© 2026 {libraryName}.</span>
            <span>
              {isEn ? 'Guest Mode · No Sign-In Required' : 'Mode Tamu Aktif · Tanpa Perlu Login'}
            </span>
          </div>
        </div>
      </footer>

      {/* Guest Reading Bag Drawer */}
      {bagOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/55"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
            <div className="px-6 py-4 bg-[#2D2226] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#F3B5C6]" />
                <h2 className="font-display text-base font-bold">
                  {isEn
                    ? `Guest Reading Bag (${bagBooks.length})`
                    : `Tas Baca Tamu (${bagBooks.length})`}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setGuestPassCode(null);
                  setBagOpen(false);
                }}
                className="p-1 text-neutral-300 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {guestPassCode ? (
                <div className="bg-emerald-50 border border-emerald-200 p-5 space-y-3">
                  <p className="text-sm font-bold text-emerald-900">
                    {isEn ? 'Guest Reading Pass Ready' : 'Kartu Baca Tamu Siap'}
                  </p>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    {isEn
                      ? `Reference ${guestPassCode} — Open any book below immediately without creating an account.`
                      : `Kode Referensi ${guestPassCode} — Anda bisa langsung membaca buku di bawah tanpa membuat akun.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      updateBag([]);
                      setGuestPassCode(null);
                      setBagOpen(false);
                    }}
                    className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold uppercase cursor-pointer"
                  >
                    {isEn ? 'Done & Clear Bag' : 'Selesai & Kosongkan'}
                  </button>
                </div>
              ) : bagBooks.length === 0 ? (
                <p className="py-14 text-center text-sm text-neutral-500">
                  {isEn
                    ? 'Your reading bag is empty. Add any book without logging in.'
                    : 'Tas baca masih kosong. Tambahkan buku mana saja tanpa perlu login.'}
                </p>
              ) : (
                bagBooks.map((book) => (
                  <div
                    key={book.id}
                    className="flex items-start gap-3 pb-4 border-b border-neutral-200"
                  >
                    <div className="w-14 aspect-[3/4] shrink-0 overflow-hidden border border-neutral-200">
                      <BookCoverArtwork book={book} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-bold text-neutral-800 truncate">
                        {book.title}
                      </h3>
                      <p className="text-xs text-neutral-500 truncate">
                        {book.author}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setBagOpen(false);
                          onReadBook(book, 0);
                        }}
                        className="mt-2 text-xs font-semibold text-[#B5536E] hover:underline cursor-pointer"
                      >
                        {isEn ? 'Read Now →' : 'Baca Sekarang →'}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFromBag(book.id)}
                      className="p-1 text-[#8C767F] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {!guestPassCode && bagBooks.length > 0 && (
              <div className="p-6 border-t border-[#EEDCE2] bg-[#FDF9FA]">
                <button
                  type="button"
                  onClick={() =>
                    setGuestPassCode(
                      `GUEST-${Math.floor(100000 + Math.random() * 900000)}`
                    )
                  }
                  className="w-full py-3 bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  {isEn ? 'Confirm Guest Reading Pass' : 'Buat Akses Baca Tamu'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
