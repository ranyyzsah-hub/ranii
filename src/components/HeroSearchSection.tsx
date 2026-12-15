import { FormEvent, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  HERO_SLIDES,
  Language,
  SearchTab,
  TRANSLATIONS,
} from '../data/libraryData';

export interface SearchQuery {
  tab: SearchTab;
  field1: string;
  field2: string;
  field3: string;
}

interface HeroSearchSectionProps {
  language: Language;
  activeTab: SearchTab;
  onTabChange: (tab: SearchTab) => void;
  onSearchSubmit: (query: SearchQuery) => void;
}

export function HeroSearchSection({
  language,
  activeTab,
  onTabChange,
  onSearchSubmit,
}: HeroSearchSectionProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [field1, setField1] = useState('');
  const [field2, setField2] = useState('');
  const [field3, setField3] = useState('');

  const t = TRANSLATIONS[language];
  const currentSlide = HERO_SLIDES[slideIndex];

  const handlePrevSlide = () => {
    setSlideIndex((prev) => (prev === 0 ? HERO_SLIDES.length - 1 : prev - 1));
  };

  const handleNextSlide = () => {
    setSlideIndex((prev) => (prev === HERO_SLIDES.length - 1 ? 0 : prev + 1));
  };

  const handleTabSwitch = (tab: SearchTab) => {
    onTabChange(tab);
    setField1('');
    setField2('');
    setField3('');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit({
      tab: activeTab,
      field1: field1.trim(),
      field2: field2.trim(),
      field3: field3.trim(),
    });
  };

  const placeholders =
    activeTab === 'AUTHOR'
      ? language === 'en'
        ? ['First Name', 'Middle Name', 'Last Name', 'SEARCH AUTHOR']
        : ['Nama Depan', 'Nama Tengah', 'Nama Belakang', 'CARI PENULIS']
      : activeTab === 'BASIC'
        ? language === 'en'
          ? ['Book Title or Keyword', 'ISBN Number', 'Format (eBook / Audio)', 'SEARCH BOOKS']
          : ['Judul Buku / Kata Kunci', 'Nomor ISBN', 'Format (eBook / Audio)', 'CARI BUKU']
        : language === 'en'
          ? ['Publisher Name', 'Publication Year (e.g. 2024)', 'Category', 'SEARCH PUBLICATIONS']
          : ['Nama Penerbit', 'Tahun Terbit (mis. 2024)', 'Kategori', 'CARI PENERBIT'];

  return (
    <section id="home" className="relative w-full bg-neutral-900">
      {/* Hero Banner with Carousel Controls */}
      <div className="relative min-h-[420px] md:min-h-[470px] flex items-center overflow-hidden">
        <img
          src={currentSlide.image}
          alt={language === 'en' ? currentSlide.titleEn : currentSlide.titleId}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500"
        />
        {/* Calibrated Scrim for WCAG AA Legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/30"
        />

        {/* Left Carousel Arrow */}
        <button
          type="button"
          onClick={handlePrevSlide}
          aria-label="Previous Hero Slide"
          className="absolute left-2 sm:left-5 top-1/2 -translate-y-1/2 z-20 p-2 text-white/80 hover:text-white transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-8 h-8 sm:w-10 sm:h-10 stroke-[1.75]" />
        </button>

        {/* Right Carousel Arrow */}
        <button
          type="button"
          onClick={handleNextSlide}
          aria-label="Next Hero Slide"
          className="absolute right-2 sm:right-5 top-1/2 -translate-y-1/2 z-20 p-2 text-white/80 hover:text-white transition-colors cursor-pointer"
        >
          <ChevronRight className="w-8 h-8 sm:w-10 sm:h-10 stroke-[1.75]" />
        </button>

        {/* Hero Typography Content */}
        <div className="relative z-10 max-w-6xl mx-auto w-full px-12 sm:px-16 pb-16 pt-12">
          <div className="max-w-2xl">
            <p className="text-sm sm:text-lg font-medium tracking-[0.08em] text-white/95 uppercase mb-2">
              {language === 'en' ? currentSlide.eyebrowEn : currentSlide.eyebrowId}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl md:text-[54px] font-extrabold text-white tracking-tight leading-[1.06] text-balance mb-4">
              {language === 'en' ? currentSlide.titleEn : currentSlide.titleId}
            </h1>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl">
              {language === 'en' ? currentSlide.subtitleEn : currentSlide.subtitleId}
            </p>
          </div>
        </div>

        {/* Overlapping Folder Tabs Pinned at Bottom of Hero */}
        <div className="absolute bottom-0 left-0 right-0 z-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div
              className="inline-flex items-end"
              role="tablist"
              aria-label="Library Search Mode"
            >
              {(['BASIC', 'AUTHOR', 'PUBLICATIONS'] as SearchTab[]).map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleTabSwitch(tab)}
                    className={`px-5 sm:px-8 text-xs sm:text-[13px] font-bold tracking-wider uppercase transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#f7941d] text-white py-3.5 shadow-md'
                        : 'bg-white text-neutral-700 hover:text-[#f7941d] py-3 border-r border-neutral-200'
                    }`}
                  >
                    {t.tabs[tab]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Connected Dark Charcoal Search Form Bar */}
      <div className="bg-[#2b2b2b] border-b border-neutral-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center"
          >
            <input
              type="text"
              value={field1}
              onChange={(e) => setField1(e.target.value)}
              placeholder={placeholders[0]}
              aria-label={placeholders[0]}
              className="h-11 px-4 bg-[#454545] text-white placeholder-neutral-300/80 text-sm rounded-[2px] border border-transparent focus:border-[#f7941d] focus:outline-none transition-colors"
            />
            <input
              type="text"
              value={field2}
              onChange={(e) => setField2(e.target.value)}
              placeholder={placeholders[1]}
              aria-label={placeholders[1]}
              className="h-11 px-4 bg-[#454545] text-white placeholder-neutral-300/80 text-sm rounded-[2px] border border-transparent focus:border-[#f7941d] focus:outline-none transition-colors"
            />
            <input
              type="text"
              value={field3}
              onChange={(e) => setField3(e.target.value)}
              placeholder={placeholders[2]}
              aria-label={placeholders[2]}
              className="h-11 px-4 bg-[#454545] text-white placeholder-neutral-300/80 text-sm rounded-[2px] border border-transparent focus:border-[#f7941d] focus:outline-none transition-colors"
            />
            <button
              type="submit"
              className="h-11 px-6 bg-[#f7941d] hover:bg-[#e58512] text-white text-xs sm:text-[13px] font-bold tracking-wider uppercase rounded-[2px] transition-colors cursor-pointer whitespace-nowrap"
            >
              {placeholders[3]}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
