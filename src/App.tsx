import { useEffect, useMemo, useState } from 'react';
import {
  Book,
  BookFormat,
  CategoryName,
  INITIAL_BOOKS,
  Language,
  SearchTab,
  UserSession,
} from './data/libraryData';
import { Header } from './components/Header';
import { HeroSearchSection, SearchQuery } from './components/HeroSearchSection';
import { WelcomeFormatsSection } from './components/WelcomeFormatsSection';
import { CategoriesShowcase } from './components/CategoriesShowcase';
import { AuthorsEventsSection } from './components/AuthorsEventsSection';
import { Footer } from './components/Footer';
import { BookDetailModal } from './components/BookDetailModal';
import { ReadingBagDrawer } from './components/ReadingBagDrawer';
import { AuthAdminModal } from './components/AuthAdminModal';

const STORAGE_BOOKS_KEY = 'the_library_books_v1';
const STORAGE_CART_KEY = 'the_library_guest_bag_v1';
const STORAGE_SESSION_KEY = 'the_library_session_v1';

export default function App() {
  const [language, setLanguage] = useState<Language>('en');
  const [activeSearchTab, setActiveSearchTab] = useState<SearchTab>('AUTHOR');
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryName>('Arts & Photography');
  const [activeFormat, setActiveFormat] = useState<BookFormat | null>(null);
  const [searchQuery, setSearchQuery] = useState<SearchQuery | null>(null);

  const [books, setBooks] = useState<Book[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BOOKS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Book[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage read error and use defaults
    }
    return INITIAL_BOOKS;
  });

  const [cartIds, setCartIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_CART_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read error
    }
    return [];
  });

  const [session, setSession] = useState<UserSession>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SESSION_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as UserSession;
        if (parsed?.role) return parsed;
      }
    } catch {
      // Ignore storage read error
    }
    return { role: 'guest', name: 'Guest' };
  });

  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKS_KEY, JSON.stringify(books));
    } catch {
      // Ignore quota error
    }
  }, [books]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cartIds));
    } catch {
      // Ignore quota error
    }
  }, [cartIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore quota error
    }
  }, [session]);

  const scrollToShowcase = () => {
    const el = document.getElementById('top-categories');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSearchSubmit = (query: SearchQuery) => {
    const hasInput = Boolean(query.field1 || query.field2 || query.field3);
    setActiveFormat(null);
    setSearchQuery(hasInput ? query : null);
    scrollToShowcase();
  };

  const handleSelectFormat = (format: BookFormat) => {
    setSearchQuery(null);
    setActiveFormat((prev) => (prev === format ? null : format));
    scrollToShowcase();
  };

  const handleFilterByAuthor = (first: string, last: string) => {
    setActiveSearchTab('AUTHOR');
    setActiveFormat(null);
    setSearchQuery({
      tab: 'AUTHOR',
      field1: first,
      field2: '',
      field3: last,
    });
    scrollToShowcase();
  };

  const handleClearFilters = () => {
    setActiveFormat(null);
    setSearchQuery(null);
  };

  const handleAddToCart = (book: Book) => {
    setCartIds((prev) =>
      prev.includes(book.id) ? prev : [...prev, book.id]
    );
  };

  const handleRemoveFromCart = (id: string) => {
    setCartIds((prev) => prev.filter((item) => item !== id));
  };

  const handleClearCart = () => {
    setCartIds([]);
  };

  const handleAddBook = (newBook: Book) => {
    setBooks((prev) => [newBook, ...prev]);
    setSelectedCategory(newBook.category);
    setActiveFormat(null);
    setSearchQuery(null);
  };

  const handleDeleteBook = (id: string) => {
    setBooks((prev) => prev.filter((b) => b.id !== id));
    setCartIds((prev) => prev.filter((item) => item !== id));
  };

  const filteredBooks = useMemo(() => {
    if (activeFormat) {
      return books.filter((b) => b.format === activeFormat);
    }

    if (searchQuery) {
      const f1 = searchQuery.field1.toLowerCase();
      const f2 = searchQuery.field2.toLowerCase();
      const f3 = searchQuery.field3.toLowerCase();

      return books.filter((b) => {
        if (searchQuery.tab === 'AUTHOR') {
          const matchFirst = !f1 || b.authorFirst.toLowerCase().includes(f1);
          const matchMid =
            !f2 || (b.authorMiddle ?? '').toLowerCase().includes(f2);
          const matchLast = !f3 || b.authorLast.toLowerCase().includes(f3);
          return matchFirst && matchMid && matchLast;
        }

        if (searchQuery.tab === 'BASIC') {
          const matchTitle =
            !f1 ||
            b.title.toLowerCase().includes(f1) ||
            b.synopsis.toLowerCase().includes(f1);
          const matchIsbn = !f2 || b.isbn.toLowerCase().includes(f2);
          const matchFmt = !f3 || b.format.toLowerCase().includes(f3);
          return matchTitle && matchIsbn && matchFmt;
        }

        // PUBLICATIONS
        const matchPub = !f1 || b.publisher.toLowerCase().includes(f1);
        const matchYear = !f2 || String(b.year).includes(f2);
        const matchCat = !f3 || b.category.toLowerCase().includes(f3);
        return matchPub && matchYear && matchCat;
      });
    }

    return books.filter((b) => b.category === selectedCategory);
  }, [books, activeFormat, searchQuery, selectedCategory]);

  const searchSummary = useMemo(() => {
    if (!searchQuery) return null;
    const parts = [searchQuery.field1, searchQuery.field2, searchQuery.field3].filter(
      Boolean
    );
    if (parts.length === 0) return null;
    return `${searchQuery.tab}: "${parts.join(' ')}"`;
  }, [searchQuery]);

  const cartBooks = useMemo(
    () => books.filter((b) => cartIds.includes(b.id)),
    [books, cartIds]
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-neutral-800">
      <Header
        language={language}
        onLanguageChange={setLanguage}
        cartCount={cartBooks.length}
        onOpenCart={() => setCartOpen(true)}
        session={session}
        onOpenAuthModal={() => setAuthOpen(true)}
        onOpenAdminPanel={() => setAdminPanelOpen(true)}
        onResetToGuest={() => {
          setSession({ role: 'guest', name: 'Guest' });
          setAdminPanelOpen(false);
        }}
        onNavigateHome={() => {
          handleClearFilters();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1">
        <HeroSearchSection
          language={language}
          activeTab={activeSearchTab}
          onTabChange={setActiveSearchTab}
          onSearchSubmit={handleSearchSubmit}
        />

        <WelcomeFormatsSection
          language={language}
          activeFormat={activeFormat}
          onSelectFormat={handleSelectFormat}
        />

        <CategoriesShowcase
          language={language}
          books={filteredBooks}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          activeFormat={activeFormat}
          searchSummary={searchSummary}
          onClearFilters={handleClearFilters}
          onSelectBook={setSelectedBook}
          onAddToCart={handleAddToCart}
          cartIds={cartIds}
        />

        <AuthorsEventsSection
          language={language}
          onFilterByAuthor={handleFilterByAuthor}
        />
      </main>

      <Footer
        language={language}
        onOpenAuthModal={() => setAuthOpen(true)}
      />

      <BookDetailModal
        book={selectedBook}
        language={language}
        inCart={selectedBook ? cartIds.includes(selectedBook.id) : false}
        onClose={() => setSelectedBook(null)}
        onAddToCart={handleAddToCart}
      />

      <ReadingBagDrawer
        open={cartOpen}
        language={language}
        items={cartBooks}
        onClose={() => setCartOpen(false)}
        onRemoveItem={handleRemoveFromCart}
        onClearBag={handleClearCart}
      />

      <AuthAdminModal
        authOpen={authOpen}
        adminPanelOpen={adminPanelOpen}
        language={language}
        session={session}
        books={books}
        onCloseAuth={() => setAuthOpen(false)}
        onCloseAdminPanel={() => setAdminPanelOpen(false)}
        onLogin={(nextSession) => {
          setSession(nextSession);
          if (nextSession.role === 'admin') {
            setAdminPanelOpen(true);
          }
        }}
        onContinueAsGuest={() => {
          setSession({ role: 'guest', name: 'Guest' });
          setAdminPanelOpen(false);
        }}
        onAddBook={handleAddBook}
        onDeleteBook={handleDeleteBook}
      />
    </div>
  );
}
