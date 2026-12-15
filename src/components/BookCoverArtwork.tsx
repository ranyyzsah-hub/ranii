import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import type { Book } from '../types/library.ts';

interface BookCoverArtworkProps {
  book: Book;
  className?: string;
}

export function BookCoverArtwork({ book, className = '' }: BookCoverArtworkProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [book.coverImage]);

  if (book.coverImage && !imgError) {
    return (
      <img
        key={book.coverImage}
        src={book.coverImage}
        alt={`${book.title} — ${book.author}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative w-full h-full flex flex-col justify-between p-5 overflow-hidden select-none ${className}`}
      style={{
        backgroundColor: book.clothColor || '#F3E5E9',
        color: '#2D2226',
      }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-3 bg-black/10 border-r border-black/10"
      />

      <div className="relative z-10 flex items-center justify-between pl-2">
        <span
          className="text-[10px] font-semibold tracking-[0.18em] uppercase truncate"
          style={{ color: book.clothAccent || '#B5536E' }}
        >
          {book.publisher}
        </span>
        <BookOpen
          className="w-3.5 h-3.5 shrink-0 opacity-70"
          style={{ color: book.clothAccent || '#B5536E' }}
        />
      </div>

      <div className="relative z-10 pl-2 my-auto py-4">
        <div
          className="w-10 h-1 mb-4"
          style={{ backgroundColor: book.clothAccent || '#B5536E' }}
        />
        <h4
          className="text-lg leading-snug font-bold tracking-tight line-clamp-3"
          style={{ fontFamily: 'var(--font-serif)' }}
        >
          {book.title}
        </h4>
        <p className="text-[11px] text-neutral-600 mt-1.5 line-clamp-2">
          {book.subtitle}
        </p>
      </div>

      <div className="relative z-10 pl-2 pt-3 border-t border-black/10 flex items-center justify-between text-[11px] text-neutral-700">
        <span className="truncate font-medium">{book.author}</span>
        <span className="tabular-nums opacity-75">{book.year}</span>
      </div>
    </div>
  );
}
