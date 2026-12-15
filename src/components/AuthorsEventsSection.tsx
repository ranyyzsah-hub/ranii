import { BookOpen, Calendar, MapPin, User } from 'lucide-react';
import {
  BLOG_ARTICLES,
  FEATURED_AUTHORS,
  LIBRARY_EVENTS,
  Language,
} from '../data/libraryData';

interface AuthorsEventsSectionProps {
  language: Language;
  onFilterByAuthor: (first: string, last: string) => void;
}

export function AuthorsEventsSection({
  language,
  onFilterByAuthor,
}: AuthorsEventsSectionProps) {
  return (
    <div className="bg-neutral-50 border-t border-neutral-200">
      {/* Featured Authors */}
      <section id="authors-section" className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-4 border-b border-neutral-200">
          <div>
            <h2 className="font-display text-2xl font-bold text-neutral-800 tracking-tight">
              {language === 'en' ? 'Featured Authors' : 'Penulis Pilihan'}
            </h2>
            <p className="text-sm text-neutral-500 mt-1">
              {language === 'en'
                ? 'Click any author to browse their available works in the catalog.'
                : 'Klik nama penulis untuk langsung melihat karya mereka di katalog.'}
            </p>
          </div>
          <span className="text-xs font-medium text-neutral-500">
            {language === 'en' ? 'Open Guest Directory' : 'Direktori Terbuka Tamu'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {FEATURED_AUTHORS.map((author) => {
            const parts = author.name.split(' ');
            const first = parts[0] ?? '';
            const last = parts[parts.length - 1] ?? '';
            return (
              <button
                key={author.name}
                type="button"
                onClick={() => onFilterByAuthor(first, last)}
                className="text-left bg-white border border-neutral-200 hover:border-[#f7941d] p-5 transition-colors cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-md bg-amber-50 text-[#f7941d] flex items-center justify-center mb-4">
                    <User className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-base font-bold text-neutral-800">
                    {author.name}
                  </h3>
                  <p className="text-xs text-[#c76d06] font-medium mt-0.5 mb-3">
                    {author.specialty}
                  </p>
                  <p className="text-xs text-neutral-500 leading-relaxed">
                    {author.bio}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs text-neutral-600">
                  <span className="tabular-nums font-medium">
                    {author.booksCount} {language === 'en' ? 'Titles' : 'Judul'}
                  </span>
                  <span className="text-[#f7941d] font-semibold">
                    {language === 'en' ? 'View Books →' : 'Lihat Buku →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Blog & Upcoming Events */}
      <section
        id="journal-events"
        className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 grid grid-cols-1 lg:grid-cols-2 gap-10"
      >
        {/* Library Journal / Blog */}
        <div>
          <h2 className="font-display text-xl font-bold text-neutral-800 pb-3 border-b border-neutral-200 mb-5 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#f7941d]" />
            <span>{language === 'en' ? 'Library Journal & Notes' : 'Jurnal & Catatan Pustaka'}</span>
          </h2>
          <div className="space-y-4">
            {BLOG_ARTICLES.map((post) => (
              <article
                key={post.id}
                className="bg-white border border-neutral-200 p-5"
              >
                <div className="text-xs text-neutral-500 mb-1.5">
                  <span>{post.author}</span>
                  <span className="mx-2" aria-hidden="true">·</span>
                  <span>{post.date}</span>
                </div>
                <h3 className="font-display text-base font-bold text-neutral-800 mb-2">
                  {post.title}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  {post.summary}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* Upcoming Events */}
        <div>
          <h2 className="font-display text-xl font-bold text-neutral-800 pb-3 border-b border-neutral-200 mb-5 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#f7941d]" />
            <span>{language === 'en' ? 'Upcoming Open Events' : 'Agenda Terbuka Perpustakaan'}</span>
          </h2>
          <div className="space-y-4">
            {LIBRARY_EVENTS.map((ev) => (
              <article
                key={ev.id}
                className="bg-white border border-neutral-200 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#c76d06] font-semibold mb-1.5">
                  <span className="tabular-nums">{ev.date} · {ev.time}</span>
                  <span className="inline-flex items-center gap-1 text-neutral-500 font-normal">
                    <MapPin className="w-3.5 h-3.5" />
                    {ev.location}
                  </span>
                </div>
                <h3 className="font-display text-base font-bold text-neutral-800 mb-1.5">
                  {ev.title}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  {ev.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
