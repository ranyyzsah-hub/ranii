import { useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, Eye, RotateCcw, ShoppingBag } from 'lucide-react';
import {
  Book,
  BookFormat,
  CATEGORIES,
  CategoryName,
  Language,
  TRANSLATIONS,
} from '../data/libraryData';
import { BookCoverArtwork } from './BookCoverArtwork';

interface CategoriesShowcaseProps {
  language: Language;
  books: Book[];
  selectedCategory: CategoryName;
  onSelectCategory: (cat: CategoryName) => void;
  activeFormat: BookFormat | null;
  searchSummary: string | null;
  onClearFilters: () => void;
  onSelectBook: (book: Book) => void;
  onAddToCart: (book: Book) => void;
  cartIds: string[];
}

export function CategoriesShowcase({
  language,
  books,
  selectedCategory,
  onSelectCategory,
  activeFormat,
  searchSummary,
  onClearFilters,
  onSelectBook,
  onAddToCart,
  cartIds,
}: CategoriesShowcaseProps) {
  const t = TRANSLATIONS[language];
  const [pageStart, setPageStart] = useState(0);
  const visibleCount = 4;
  const visibleCategories = CATEGORIES.slice(pageStart, pageStart + visibleCount);

  const handlePrevCategories = () => {
    setPageStart((prev) => Math.max(0, prev - 1));
  };

  const handleNextCategories = () => {
    setPageStart((prev) =>
      prev + visibleCount < CATEGORIES.length ? prev + 1 : prev
    );
  };

  const hasExternalFilter = Boolean(activeFormat || searchSummary);

  return (
    <section
      id="top-categories"
      className="relative bg-[#2b2b2b] py-16 sm:py-20 text-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Section Heading */}
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight mb-2">
            {t.categoriesTitle}
          </h2>
          <p className="text-sm text-neutral-300 mb-5">{t.categoriesSub}</p>

          <div className="flex items-center justify-center gap-3 max-w-[220px] mx-auto">
            <span className="h-px flex-1 bg-white/25" />
            <BookOpen className="w-4 h-4 text-white/90" />
            <span className="h-px flex-1 bg-white/25" />
          </div>
        </div>

        {/* White Horizontal Category Carousel Bar */}
        <div className="bg-white text-neutral-700 flex items-stretch shadow-md mb-6 overflow-hidden">
          <button
            type="button"
            onClick={handlePrevCategories}
            disabled={pageStart === 0}
            aria-label="Previous Categories"
            className="w-12 shrink-0 flex items-center justify-center border-r border-neutral-200 text-neutral-700 hover:bg-neutral-100 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex-1 flex items-center justify-start sm:justify-center overflow-x-auto">
            {visibleCategories.map((cat) => {
              const isActive = !hasExternalFilter && selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    if (hasExternalFilter) onClearFilters();
                    onSelectCategory(cat);
                  }}
                  className={`px-5 sm:px-6 py-4 text-xs sm:text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#f7941d] text-white'
                      : 'text-neutral-600 hover:text-[#f7941d] hover:bg-neutral-50'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNextCategories}
            disabled={pageStart + visibleCount >= CATEGORIES.length}
            aria-label="Next Categories"
            className="w-12 shrink-0 flex items-center justify-center border-l border-neutral-200 text-neutral-700 hover:bg-neutral-100 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Active Search / Format Filter Notice */}
        {hasExternalFilter && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 bg-[#363636] border border-white/10 px-4 py-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2 text-neutral-200">
              <span className="font-semibold text-[#f7941d]">
                {language === 'en' ? 'Active Filter:' : 'Filter Aktif:'}
              </span>
              <span>
                {activeFormat ? `${activeFormat} Collection` : searchSummary}
              </span>
              <span className="text-neutral-400 tabular-nums">
                ({books.length} {language === 'en' ? 'titles' : 'judul'})
              </span>
            </div>
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.clearFilter}</span>
            </button>
          </div>
        )}

        {/* White Book Showcase Grid */}
        <div className="bg-white p-5 sm:p-7 shadow-lg text-neutral-800">
          {books.length === 0 ? (
            <div className="py-14 text-center space-y-4">
              <p className="text-sm sm:text-base text-neutral-600">{t.noResults}</p>
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center gap-2 bg-[#f7941d] hover:bg-[#e58512] text-white text-xs font-bold tracking-wider uppercase px-5 py-2.5 rounded-[2px] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.clearFilter}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {books.map((book) => {
                const inBag = cartIds.includes(book.id);
                const isFeatured = Boolean(book.featured);
                return (
                  <article
                    key={book.id}
                    className={`group flex flex-col border transition-colors ${
                      isFeatured
                        ? 'border-amber-200 bg-amber-50/40'
                        : 'border-neutral-200 bg-white hover:border-[#f7941d]/60'
                    }`}
                  >
                    {/* 3:4 Book Cover Frame with Hover/Featured Action Overlay */}
                    <div className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100">
                      <BookCoverArtwork
                        book={book}
                        className="transition-transform duration-300 group-hover:scale-[1.03]"
                      />

                      {/* Warm Amber Interactive Overlay */}
                      <div
                        className={`absolute inset-0 flex flex-col items-center justify-end p-4 transition-opacity duration-200 ${
                          isFeatured
                            ? 'bg-gradient-to-t from-[#f7941d]/90 via-[#f7941d]/30 to-transparent opacity-100'
                            : 'bg-gradient-to-t from-black/80 via-black/35 to-transparent opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                        }`}
                      >
                        <div className="w-full space-y-2">
                          <button
                            type="button"
                            onClick={() => onAddToCart(book)}
                            className={`w-full py-2 px-3 text-[11px] font-bold tracking-wider uppercase border transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                              inBag
                                ? 'bg-neutral-900 border-neutral-900 text-white'
                                : isFeatured
                                  ? 'bg-[#c9730c]/95 hover:bg-neutral-900 border-white/80 text-white'
                                  : 'bg-[#f7941d] hover:bg-[#e58512] border-[#f7941d] text-white'
                            }`}
                          >
                            {inBag ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>
                                  {language === 'en' ? 'IN READING BAG' : 'DI TAS BACA'}
                                </span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span>{t.addToCart}</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onSelectBook(book)}
                            className="w-full py-1.5 px-3 text-[11px] font-semibold tracking-wider uppercase bg-white/95 hover:bg-white text-neutral-900 transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{t.previewBook}</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Clean Card Footer Metadata */}
                    <button
                      type="button"
                      onClick={() => onSelectBook(book)}
                      className={`px-3 py-3.5 text-center cursor-pointer transition-colors ${
                        isFeatured
                          ? 'bg-[#f7941d]/25 group-hover:bg-[#f7941d]/35'
                          : 'bg-white'
                      }`}
                    >
                      <h3 className="text-sm font-bold text-neutral-800 truncate">
                        {book.title}
                      </h3>
                      <p className="text-xs text-neutral-500 mt-0.5 truncate">
                        {book.authorFirst} {book.authorLast} · {book.format}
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
  );
}
