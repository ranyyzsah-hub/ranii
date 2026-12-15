export type BookFormat = 'EBOOK' | 'AUDIOBOOK' | 'MAGAZINE' | 'TEENS & KIDS';

export type CategoryName =
  | 'Arts & Photography'
  | 'Biographies & Memoirs'
  | 'Business'
  | 'Computers & Internet'
  | 'Fiction & Literature'
  | 'Teens & Kids';

export type SearchTab = 'BASIC' | 'AUTHOR' | 'PUBLICATIONS';

export type Language = 'en' | 'id';

export interface Book {
  id: string;
  title: string;
  authorFirst: string;
  authorMiddle?: string;
  authorLast: string;
  category: CategoryName;
  format: BookFormat;
  publisher: string;
  year: number;
  isbn: string;
  pages: number;
  coverImage?: string;
  jacketPalette?: {
    bg: string;
    accent: string;
    text: string;
    motif: 'arch' | 'grid' | 'horizon' | 'monograph';
  };
  synopsis: string;
  sampleExcerpt: string;
  featured?: boolean;
}

export interface LibraryEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  description: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  author: string;
  date: string;
  summary: string;
}

export interface UserSession {
  role: 'guest' | 'member' | 'admin';
  name: string;
  email?: string;
}

export const CATEGORIES: CategoryName[] = [
  'Arts & Photography',
  'Biographies & Memoirs',
  'Business',
  'Computers & Internet',
  'Fiction & Literature',
  'Teens & Kids',
];

export const HERO_SLIDES = [
  {
    id: 'slide-1',
    image: '/src/assets/images/hero_library_reader_1797344896115.jpg',
    eyebrowEn: 'ARE YOU SEARCHING A BOOK...?',
    eyebrowId: 'SEDANG MENCARI BUKU...?',
    titleEn: 'BIGGEST LIBRARY',
    titleId: 'PERPUSTAKAAN TERBESAR',
    subtitleEn:
      'Browse thousands of curated ebooks, studio audiobooks, illustrated magazines, and young readers collections freely without creating an account.',
    subtitleId:
      'Jelajahi ribuan koleksi e-book, audiobook, majalah, dan bacaan remaja secara bebas tanpa perlu login atau membuat akun terlebih dahulu.',
  },
  {
    id: 'slide-2',
    image: '/src/assets/images/hero_library_hall_1797344896950.jpg',
    eyebrowEn: 'OPEN GUEST READING ROOM',
    eyebrowId: 'RUANG BACA TAMU TERBUKA',
    titleEn: 'READ WITHOUT LIMITS',
    titleId: 'BACA TANPA BATAS',
    subtitleEn:
      'Instant access to digital previews, author catalogs, and curated reading lists for visitors, students, and researchers.',
    subtitleId:
      'Akses langsung pratinjau digital, katalog penulis, dan daftar bacaan terkurasi untuk pengunjung umum, pelajar, maupun peneliti.',
  },
];

export const INITIAL_BOOKS: Book[] = [
  {
    id: 'bk-1',
    title: 'The Shadows of Olympus',
    authorFirst: 'Eliza',
    authorMiddle: 'M.',
    authorLast: 'Vance',
    category: 'Arts & Photography',
    format: 'EBOOK',
    publisher: 'Echo & Stone Press',
    year: 2024,
    isbn: '978-1-4028-9462-1',
    pages: 348,
    coverImage: '/src/assets/images/book_cover_classic_1797344899482.jpg',
    synopsis:
      'An illustrated exploration of classical stone relief sculpture, Mediterranean light studies, and literary mythologies woven across ancient sanctuaries.',
    sampleExcerpt:
      'Chapter 1 — Marble holds memory differently than paper. Stand beside the western colonnade just before dusk, and the chiselled shadows begin to move across the frieze as though the sculptor stepped away only an hour ago.',
  },
  {
    id: 'bk-2',
    title: 'Textures: Bespoke Architecture',
    authorFirst: 'Eleanor',
    authorMiddle: 'R.',
    authorLast: 'Vance',
    category: 'Arts & Photography',
    format: 'MAGAZINE',
    publisher: 'Arcade Editions',
    year: 2025,
    isbn: '978-0-9847-8210-4',
    pages: 216,
    coverImage: '/src/assets/images/book_cover_bespoke_1797344898205.jpg',
    synopsis:
      'A tactile monograph examining stitched leather, architectural joinery, limestone relief, and warm interior material palettes from modern studios.',
    sampleExcerpt:
      'Introduction — Every surface in a quiet room participates in conversation with the hand. Before a visitor notices proportion, they notice warmth, grain, and the subtle resistance of honest craftsmanship.',
  },
  {
    id: 'bk-3',
    title: 'Mountain Trails: Travel Guide',
    authorFirst: 'Cassandra',
    authorMiddle: 'L.',
    authorLast: 'Clare',
    category: 'Arts & Photography',
    format: 'EBOOK',
    publisher: 'Horizon Field Press',
    year: 2023,
    isbn: '978-1-5932-7411-9',
    pages: 294,
    coverImage: '/src/assets/images/book_cover_travel_1797344898252.jpg',
    featured: true,
    synopsis:
      'Photographic field notes and trail cartography spanning high alpine passes, misty ridges, and golden hour campsites across three continents.',
    sampleExcerpt:
      'Trail Note 04 — At 2,400 meters, clouds settle below the saddle like an inland sea. Carry light optics, a linen field notebook, and spare wool before the autumn winds cross the crest.',
  },
  {
    id: 'bk-4',
    title: 'Ascending: Life Is A Trip',
    authorFirst: 'Sarah',
    authorMiddle: 'J.',
    authorLast: 'Reed',
    category: 'Arts & Photography',
    format: 'AUDIOBOOK',
    publisher: 'Summit Folio',
    year: 2024,
    isbn: '978-0-3855-4190-7',
    pages: 272,
    coverImage: '/src/assets/images/book_cover_life_trip_1797344898288.jpg',
    synopsis:
      'A personal journey along high mountain ridgelines combining panoramic trail photography with reflections on endurance and solitude.',
    sampleExcerpt:
      'Track 01 — The ridge narrows to the width of two boot prints. Below you, green valleys fold into morning haze; ahead, only blue sky and granite.',
  },
  {
    id: 'bk-5',
    title: 'Letters From The Cedar House',
    authorFirst: 'Arthur',
    authorMiddle: 'H.',
    authorLast: 'Pendelton',
    category: 'Biographies & Memoirs',
    format: 'EBOOK',
    publisher: 'Northwind Press',
    year: 2022,
    isbn: '978-0-7432-7356-5',
    pages: 312,
    jacketPalette: {
      bg: '#233142',
      accent: '#f7941d',
      text: '#f8fafc',
      motif: 'arch',
    },
    synopsis:
      'Forty years of correspondence between a coastal botanist and an architectural historian documenting civic libraries along the Pacific rim.',
    sampleExcerpt:
      'October 14 — The reading room roof leaks only when the southerly gales arrive, yet nobody leaves their desk until the librarian switches off the brass table lamps at nine.',
  },
  {
    id: 'bk-6',
    title: 'The Watchmaker of Bern',
    authorFirst: 'Clara',
    authorMiddle: 'E.',
    authorLast: 'Lindqvist',
    category: 'Biographies & Memoirs',
    format: 'AUDIOBOOK',
    publisher: 'Chronicle Atelier',
    year: 2024,
    isbn: '978-1-4767-5318-8',
    pages: 380,
    jacketPalette: {
      bg: '#3b2f2f',
      accent: '#e6a15c',
      text: '#fdf8f3',
      motif: 'monograph',
    },
    synopsis:
      'An intimate portrait of three generations of Swiss horologists who preserved mechanical precision across a century of industrial change.',
    sampleExcerpt:
      'Prologue — At five in the morning, the workshop smells of cedar shavings and machine oil. Each escapement wheel is balanced by eye before a single caliper touches brass.',
  },
  {
    id: 'bk-7',
    title: 'Cartographer of Forgotten Seas',
    authorFirst: 'Julian',
    authorMiddle: 'K.',
    authorLast: 'Mercer',
    category: 'Biographies & Memoirs',
    format: 'EBOOK',
    publisher: 'Mariner Editions',
    year: 2021,
    isbn: '978-0-1431-2854-0',
    pages: 410,
    coverImage: '/src/assets/images/book_cover_travel_1797344898252.jpg',
    synopsis:
      'A gripping biography of 19th-century hydrographers charting archipelago reefs and wind currents with hand-inked copper plates.',
    sampleExcerpt:
      'Chapter 2 — Depth soundings were taken in silence; every fathom of hemp line marked a boundary between safe harbor and uncharted shoal.',
  },
  {
    id: 'bk-8',
    title: 'Quiet Pioneers: Women in Print',
    authorFirst: 'Nadia',
    authorLast: 'Kurniawan',
    category: 'Biographies & Memoirs',
    format: 'MAGAZINE',
    publisher: 'Archival Quarterly',
    year: 2025,
    isbn: '978-1-9821-4091-3',
    pages: 192,
    jacketPalette: {
      bg: '#1f2937',
      accent: '#f59e0b',
      text: '#f9fafb',
      motif: 'grid',
    },
    synopsis:
      'Profiles of independent typographers, bookbinders, and community librarians who shaped modern regional publishing houses.',
    sampleExcerpt:
      'Essay 01 — Setting movable lead type by hand teaches patience: every space bar carries as much weight as the letter beside it.',
  },
  {
    id: 'bk-9',
    title: 'Measured Growth & Craft',
    authorFirst: 'Henrik',
    authorMiddle: 'T.',
    authorLast: 'Sorensen',
    category: 'Business',
    format: 'EBOOK',
    publisher: 'Civic Folio',
    year: 2024,
    isbn: '978-1-6336-9102-4',
    pages: 264,
    jacketPalette: {
      bg: '#18181b',
      accent: '#f7941d',
      text: '#ffffff',
      motif: 'grid',
    },
    synopsis:
      'How independent bookstores, design studios, and neighborhood cooperatives thrive through transparent economics and patient customer trust.',
    sampleExcerpt:
      'Part I — Sustainable enterprises rarely grow at the speed of rumor. They compound quietly through reliable delivery and clear margins.',
  },
  {
    id: 'bk-10',
    title: 'The Ledger & The Loom',
    authorFirst: 'Meera',
    authorLast: 'Subramanian',
    category: 'Business',
    format: 'AUDIOBOOK',
    publisher: 'TradeCraft Audio',
    year: 2023,
    isbn: '978-0-5932-3041-2',
    pages: 328,
    coverImage: '/src/assets/images/book_cover_bespoke_1797344898205.jpg',
    synopsis:
      'Stories of textile Guilds and modern supply networks balancing artisanal quality with resilient inventory stewardship.',
    sampleExcerpt:
      'Chapter 3 — Long before spreadsheets, merchants tracked seasonal demand in cloth-bound daybooks kept beside the counting table.',
  },
  {
    id: 'bk-11',
    title: 'Systems of Clear Thinking',
    authorFirst: 'Daniel',
    authorMiddle: 'A.',
    authorLast: 'Okonkwo',
    category: 'Business',
    format: 'EBOOK',
    publisher: 'Beacon Works',
    year: 2025,
    isbn: '978-1-5416-7721-5',
    pages: 240,
    jacketPalette: {
      bg: '#27272a',
      accent: '#fbbf24',
      text: '#fafafa',
      motif: 'horizon',
    },
    synopsis:
      'A practical guide to decision logs, team autonomy, and calm project stewardship for small and mid-sized organizations.',
    sampleExcerpt:
      'Principle 02 — Write down the assumptions behind a decision while they are still reversible; future teams inherit your clarity, not your stress.',
  },
  {
    id: 'bk-12',
    title: 'Design of Everyday Markets',
    authorFirst: 'Rina',
    authorLast: 'Wijaya',
    category: 'Business',
    format: 'MAGAZINE',
    publisher: 'Nusantara Review',
    year: 2024,
    isbn: '978-6-0242-4810-9',
    pages: 168,
    jacketPalette: {
      bg: '#292524',
      accent: '#f7941d',
      text: '#fafaf9',
      motif: 'monograph',
    },
    synopsis:
      'Field reports on Southeast Asian neighborhood markets, cooperative credit networks, and digital storefronts built for local merchants.',
    sampleExcerpt:
      'Feature — At dawn, market stalls arrange inventory by color and perishability long before the first buyer steps under the canopy.',
  },
  {
    id: 'bk-13',
    title: 'Readable Architecture in TypeScript',
    authorFirst: 'Marcus',
    authorMiddle: 'J.',
    authorLast: 'Chen',
    category: 'Computers & Internet',
    format: 'EBOOK',
    publisher: 'Open Stack Press',
    year: 2025,
    isbn: '978-1-0981-4122-0',
    pages: 392,
    jacketPalette: {
      bg: '#0f172a',
      accent: '#f7941d',
      text: '#f8fafc',
      motif: 'grid',
    },
    synopsis:
      'Patterns for modeling domain invariants, designing resilient web APIs, and writing modular client applications that age gracefully.',
    sampleExcerpt:
      'Section 1.2 — Good types document the boundaries of reality. Make impossible states unrepresentable before reaching for runtime checks.',
  },
  {
    id: 'bk-14',
    title: 'Protocols of the Open Web',
    authorFirst: 'Annette',
    authorLast: 'Blair',
    category: 'Computers & Internet',
    format: 'EBOOK',
    publisher: 'Hypertext Guild',
    year: 2024,
    isbn: '978-1-4920-9015-1',
    pages: 344,
    coverImage: '/src/assets/images/book_cover_life_trip_1797344898288.jpg',
    synopsis:
      'An accessible deep-dive into HTTP caching, semantic markup, accessibility standards, and durable browser engineering.',
    sampleExcerpt:
      'Chapter 4 — Fast pages begin with restraint: ship only the bytes a reader needs, and respect every keyboard and screen-reader path.',
  },
  {
    id: 'bk-15',
    title: 'Foundations of Distributed Storage',
    authorFirst: 'Sora',
    authorLast: 'Takahashi',
    category: 'Computers & Internet',
    format: 'AUDIOBOOK',
    publisher: 'Kernel Editions',
    year: 2023,
    isbn: '978-1-7185-0341-7',
    pages: 420,
    jacketPalette: {
      bg: '#1c1917',
      accent: '#f59e0b',
      text: '#fafaf9',
      motif: 'arch',
    },
    synopsis:
      'Clear mental models for replication logs, consensus algorithms, and fault-tolerant indexing explained through visual analogies.',
    sampleExcerpt:
      'Episode 03 — When two nodes disagree about order, time alone cannot settle the dispute; a monotonic sequence log brings harmony.',
  },
  {
    id: 'bk-16',
    title: 'The Botanical Clockwork',
    authorFirst: 'Liora',
    authorLast: 'Alvarez',
    category: 'Teens & Kids',
    format: 'TEENS & KIDS',
    publisher: 'Lantern Young Readers',
    year: 2024,
    isbn: '978-0-5451-3298-5',
    pages: 256,
    coverImage: '/src/assets/images/book_cover_classic_1797344899482.jpg',
    synopsis:
      'Two young apprentices discover a conservatory powered by brass sundials and living ferns in this illustrated middle-grade mystery.',
    sampleExcerpt:
      'Chapter 1 — Every morning at seven sharp, the glasshouse roof clicked open like an umbrella, greeting the courtyard sparrows with mist.',
  },
  {
    id: 'bk-17',
    title: 'Starlight Atlas for Young Explorers',
    authorFirst: 'Toby',
    authorLast: 'Hargreaves',
    category: 'Teens & Kids',
    format: 'TEENS & KIDS',
    publisher: 'Lantern Young Readers',
    year: 2025,
    isbn: '978-1-5362-1844-2',
    pages: 144,
    jacketPalette: {
      bg: '#1e293b',
      accent: '#fbbf24',
      text: '#f8fafc',
      motif: 'horizon',
    },
    synopsis:
      'An illustrated sky-watcher companion introducing constellations, planetary orbits, and backyard telescope adventures for teens and kids.',
    sampleExcerpt:
      'Sky Map 02 — Step away from porch lights for ten minutes; once your eyes adjust, the summer triangle appears like three bright lantern posts.',
  },
  {
    id: 'bk-18',
    title: 'City of Glass & Ink',
    authorFirst: 'Damian',
    authorLast: 'Kestrel',
    category: 'Fiction & Literature',
    format: 'EBOOK',
    publisher: 'Harbor Literary',
    year: 2024,
    isbn: '978-0-3742-8190-4',
    pages: 368,
    jacketPalette: {
      bg: '#262626',
      accent: '#f7941d',
      text: '#ffffff',
      motif: 'monograph',
    },
    synopsis:
      'Set in a rainy coastal port famous for its subterranean book vaults, a young archivist traces an uncatalogued manuscript back a century.',
    sampleExcerpt:
      'Part One — Rain tapped the skylights of Vault Seven while the catalog card waited between two pages of faded vellum.',
  },
];

export const FEATURED_AUTHORS = [
  {
    name: 'Eliza M. Vance',
    specialty: 'Classical Arts & Literary Fiction',
    booksCount: 14,
    bio: 'Art historian and novelist focusing on architectural heritage and Mediterranean relief art.',
  },
  {
    name: 'Marcus J. Chen',
    specialty: 'Software Systems & Web Architecture',
    booksCount: 9,
    bio: 'Principal engineer authoring practical guides on resilient TypeScript and distributed systems.',
  },
  {
    name: 'Sarah J. Reed',
    specialty: 'Expedition Memoirs & Outdoor Photography',
    booksCount: 7,
    bio: 'Alpine trail photographer chronicling mountain ridges and remote regional libraries.',
  },
  {
    name: 'Rina Wijaya',
    specialty: 'Economic History & Publishing',
    booksCount: 11,
    bio: 'Essayist covering independent bookstores, community archives, and cooperative publishing.',
  },
];

export const LIBRARY_EVENTS: LibraryEvent[] = [
  {
    id: 'ev-1',
    title: 'Open Archive Reading Evening',
    date: 'Jan 18, 2027',
    time: '18:30 – 20:30',
    location: 'Main Reading Hall (Free Guest Entry)',
    description: 'Browse rare travel folios and meet regional illustrators—open to all visitors without membership.',
  },
  {
    id: 'ev-2',
    title: 'Young Readers Storytelling & Astronomy',
    date: 'Jan 25, 2027',
    time: '10:00 – 12:00',
    location: 'Teens & Kids Atrium',
    description: 'Interactive morning reading session for families exploring the Starlight Atlas collection.',
  },
  {
    id: 'ev-3',
    title: 'Digital Bookbinding & Typography Workshop',
    date: 'Feb 04, 2027',
    time: '14:00 – 16:30',
    location: 'Studio Room B',
    description: 'Hands-on typography principles for modern zines, editorial layouts, and independent publications.',
  },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'blog-1',
    title: 'Why Open Public Reading Rooms Still Matter in a Digital Age',
    author: 'Editorial Desk',
    date: 'December 10, 2026',
    summary: 'How barrier-free guest catalogs let students and curious readers discover unexpected books without sign-up walls.',
  },
  {
    id: 'blog-2',
    title: 'Curating High-Resolution Travel & Architecture Monographs',
    author: 'Eleanor R. Vance',
    date: 'December 04, 2026',
    summary: 'Inside our restoration pipeline for preserving illustrated magazines and photography books in crisp digital editions.',
  },
];

export const TRANSLATIONS = {
  en: {
    welcomeTop: 'Welcome to Library · Guest Access (No Login Required)',
    guestPill: 'Browsing Freely Without Account',
    loginBtn: 'Member / Admin Login',
    adminPortalBtn: 'Admin Catalog',
    logoutBtn: 'Switch to Guest Mode',
    bagLabel: 'Reading Bag',
    brandTop: 'THE',
    brandMain: 'LIBRARY',
    brandSub: 'BIGGEST ONLINE LIBRARY',
    nav: {
      home: 'HOME',
      about: 'ABOUT US',
      books: 'OUR BOOKS',
      blog: 'BLOG',
      authors: 'AUTHORS',
      events: 'EVENTS',
      contact: 'CONTACT US',
    },
    tabs: {
      BASIC: 'BASIC',
      AUTHOR: 'AUTHOR',
      PUBLICATIONS: 'PUBLICATIONS',
    },
    welcomeTitle: 'Welcome To The Library',
    welcomeSub: 'Welcome to the Most Popular Library Today',
    readMore: 'Read More',
    categoriesTitle: 'Our Top Categories',
    categoriesSub: 'Here are some of the Top Categories of the Books Available',
    addToCart: 'ADD TO CART',
    previewBook: 'PREVIEW',
    clearFilter: 'Clear Active Filter',
    noResults: 'No books matched your filter. Reset to browse all available titles.',
  },
  id: {
    welcomeTop: 'Selamat Datang di Perpustakaan · Mode Tamu (Tanpa Login)',
    guestPill: 'Akses Bebas Tanpa Akun',
    loginBtn: 'Login Anggota / Admin',
    adminPortalBtn: 'Kelola Katalog',
    logoutBtn: 'Kembali ke Mode Tamu',
    bagLabel: 'Tas Baca',
    brandTop: 'THE',
    brandMain: 'LIBRARY',
    brandSub: 'PERPUSTAKAAN ONLINE TERBESAR',
    nav: {
      home: 'BERANDA',
      about: 'TENTANG',
      books: 'KOLEKSI BUKU',
      blog: 'BLOG',
      authors: 'PENULIS',
      events: 'ACARA',
      contact: 'KONTAK',
    },
    tabs: {
      BASIC: 'PENCARIAN UMUM',
      AUTHOR: 'PENULIS',
      PUBLICATIONS: 'PENERBIT',
    },
    welcomeTitle: 'Selamat Datang Di Perpustakaan',
    welcomeSub: 'Akses Langsung Koleksi Populer Tanpa Perlu Login',
    readMore: 'Lihat Koleksi',
    categoriesTitle: 'Kategori Unggulan Kami',
    categoriesSub: 'Berikut beberapa kategori buku terbaik yang tersedia untuk Anda baca',
    addToCart: 'TAMBAH KE TAS',
    previewBook: 'PRATINJAU',
    clearFilter: 'Reset Filter',
    noResults: 'Tidak ada buku yang cocok dengan pencarian Anda. Reset untuk melihat semua koleksi.',
  },
} as const;
