import { BookOpen, Gift, Headphones, Layers, Calculator } from 'lucide-react';
import { BookFormat, Language, TRANSLATIONS } from '../data/libraryData';

interface WelcomeFormatsSectionProps {
  language: Language;
  activeFormat: BookFormat | null;
  onSelectFormat: (format: BookFormat) => void;
}

export function WelcomeFormatsSection({
  language,
  activeFormat,
  onSelectFormat,
}: WelcomeFormatsSectionProps) {
  const t = TRANSLATIONS[language];

  const cards: {
    format: BookFormat;
    title: string;
    descriptionEn: string;
    descriptionId: string;
    icon: typeof Gift;
  }[] = [
    {
      format: 'EBOOK',
      title: 'EBOOKS',
      descriptionEn:
        'An electronic version of a printed book that can be read directly on a computer or tablet.',
      descriptionId:
        'Versi digital dari buku cetak yang dapat langsung dibaca melalui komputer, tablet, maupun ponsel.',
      icon: Gift,
    },
    {
      format: 'AUDIOBOOK',
      title: 'AUDIOBOOKS',
      descriptionEn:
        'Studio-narrated digital recordings of classic novels, biographies, and curated essays.',
      descriptionId:
        'Rekaman suara berkualitas studio untuk novel klasik, biografi tokoh, serta esai pilihan.',
      icon: Headphones,
    },
    {
      format: 'MAGAZINE',
      title: 'MAGAZINE',
      descriptionEn:
        'Periodical publications containing illustrated architecture, culture, and research articles.',
      descriptionId:
        'Terbitan berkala yang memuat artikel pilihan, ilustrasi arsitektur, desain, dan budaya.',
      icon: Layers,
    },
    {
      format: 'TEENS & KIDS',
      title: 'TEENS & KIDS',
      descriptionEn:
        'Engaging stories, science atlases, and illustrated adventures curated for ages 7 to 19.',
      descriptionId:
        'Koleksi cerita petualangan, ensiklopedia sains, dan bacaan bergambar khusus anak dan remaja.',
      icon: Calculator,
    },
  ];

  return (
    <section id="welcome-section" className="bg-white py-16 sm:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Centered Section Header */}
        <div className="text-center max-w-xl mx-auto mb-12">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-neutral-800 tracking-tight mb-2">
            {t.welcomeTitle}
          </h2>
          <p className="text-sm text-neutral-500 mb-5">{t.welcomeSub}</p>

          {/* Hairline Divider with Book Icon */}
          <div className="flex items-center justify-center gap-3 max-w-[220px] mx-auto">
            <span className="h-px flex-1 bg-neutral-200" />
            <BookOpen className="w-4 h-4 text-neutral-600" />
            <span className="h-px flex-1 bg-neutral-200" />
          </div>
        </div>

        {/* 4-Column Collection Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {cards.map((card) => {
            const Icon = card.icon;
            const isSelected = activeFormat === card.format;
            return (
              <div
                key={card.format}
                className={`group text-center flex flex-col items-center px-4 pt-4 pb-6 border-b-2 transition-colors ${
                  isSelected
                    ? 'border-[#f7941d]'
                    : 'border-neutral-200 hover:border-[#f7941d]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectFormat(card.format)}
                  aria-label={`Browse ${card.title}`}
                  className={`w-16 h-16 rounded-md border flex items-center justify-center mb-6 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[#f7941d] bg-amber-50/70 text-[#f7941d]'
                      : 'border-neutral-200 text-neutral-500 group-hover:border-[#f7941d] group-hover:text-[#f7941d]'
                  }`}
                >
                  <Icon className="w-6 h-6 stroke-[1.75]" />
                </button>

                <h3 className="font-display text-sm font-bold tracking-wider text-neutral-800 uppercase mb-3">
                  {card.title}
                </h3>

                <p className="text-xs sm:text-[13px] text-neutral-500 leading-relaxed mb-5 flex-1">
                  {language === 'en' ? card.descriptionEn : card.descriptionId}
                </p>

                <button
                  type="button"
                  onClick={() => onSelectFormat(card.format)}
                  className={`text-xs font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'text-[#f7941d]'
                      : 'text-neutral-700 group-hover:text-[#f7941d]'
                  }`}
                >
                  {t.readMore}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
