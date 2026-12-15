import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { Book } from '../data/libraryData';

interface BookCoverArtworkProps {
  book: Book;
  className?: string;
}

export function BookCoverArtwork({ book, className = '' }: BookCoverArtworkProps) {
  const [imgError, setImgError] = useState(false);

  if (book.coverImage && !imgError) {
    return (
      <img
        src={book.coverImage}
        alt={`${book.title} by ${book.authorFirst} ${book.authorLast}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const palette = book.jacketPalette ?? {
    bg: '#262626',
    accent: '#f7941d',
    text: '#fafafa',
    motif: 'arch' as const,
  };

  return (
    <div
      className={`relative w-full h-full flex flex-col justify-between p-5 overflow-hidden select-none ${className}`}
      style={{ backgroundColor: palette.bg, color: palette.text }}
    >
      {/* Subtle Book Spine Groove */}
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-3 bg-black/25 border-r border-white/10"
      />

      {/* Geometric Editorial Motif */}
      <div aria-hidden="true" className="relative z-10 flex items-center justify-between pl-2">
        <span
          className="text-[10px] tracking-[0.2em] uppercase opacity-75"
          style={{ color: palette.accent }}
        >
          {book.publisher}
        </span>
        <BookOpen className="w-3.5 h-3.5 opacity-60" />
      </div>

      {/* Center Decorative Frame */}
      <div className="relative z-10 pl-2 my-auto py-4">
        {palette.motif === 'arch' && (
          <div
            className="w-full aspect-[4/3] rounded-t-full border flex items-center justify-center p-3 mb-4"
            style={{ borderColor: `${palette.accent}66` }}
          >
            <div
              className="w-10 h-10 rounded-full opacity-90"
              style={{ backgroundColor: palette.accent }}
            />
          </div>
        )}
        {palette.motif === 'grid' && (
          <div className="grid grid-cols-3 gap-1.5 mb-4 opacity-80">
            <div className="h-6 rounded-sm" style={{ backgroundColor: palette.accent }} />
            <div className="h-6 rounded-sm border border-current opacity-40" />
            <div className="h-6 rounded-sm border border-current opacity-40" />
            <div className="h-6 rounded-sm border border-current opacity-40" />
            <div className="h-6 rounded-sm col-span-2" style={{ backgroundColor: `${palette.accent}44` }} />
          </div>
        )}
        {palette.motif === 'horizon' && (
          <div className="mb-5 space-y-2">
            <div className="h-[2px] w-12" style={{ backgroundColor: palette.accent }} />
            <div className="h-12 w-full rounded-sm bg-gradient-to-b from-white/10 to-transparent border-b border-white/15" />
          </div>
        )}
        {palette.motif === 'monograph' && (
          <div
            className="w-10 h-1 mb-4"
            style={{ backgroundColor: palette.accent }}
          />
        )}

        <h4
          className="text-lg leading-snug font-bold tracking-tight line-clamp-3"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {book.title}
        </h4>
      </div>

      <div className="relative z-10 pl-2 pt-3 border-t border-white/15 flex items-center justify-between text-[11px] opacity-85">
        <span className="truncate">
          {book.authorFirst} {book.authorLast}
        </span>
        <span className="tabular-nums opacity-70">{book.year}</span>
      </div>
    </div>
  );
}
