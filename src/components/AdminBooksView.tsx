import { FormEvent, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { BOOK_CATEGORIES } from '../data/books.ts';
import type { AppLanguage, Book, BookCategory } from '../types/library.ts';
import { BookCoverArtwork } from './BookCoverArtwork.tsx';

interface AdminBooksViewProps {
  language: AppLanguage;
  books: Book[];
  addModalOpen: boolean;
  onOpenAddModal: () => void;
  onCloseAddModal: () => void;
  onAddBook: (book: Book) => Promise<void> | void;
  onUpdateBook: (book: Book) => Promise<void> | void;
  onDeleteBook: (bookId: string) => Promise<void> | void;
}

const EDITABLE_CATEGORIES: Exclude<BookCategory, 'Semua'>[] =
  BOOK_CATEGORIES.filter(
    (c): c is Exclude<BookCategory, 'Semua'> => c !== 'Semua'
  );

export function AdminBooksView({
  language,
  books,
  addModalOpen,
  onOpenAddModal,
  onCloseAddModal,
  onAddBook,
  onUpdateBook,
  onDeleteBook,
}: AdminBooksViewProps) {
  const isEn = language === 'en';
  const [query, setQuery] = useState('');
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Shared form fields for Add / Edit modal
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] =
    useState<Exclude<BookCategory, 'Semua'>>('Esai & Budaya');
  const [publisher, setPublisher] = useState('Pustaka Nirmala Press');
  const [year, setYear] = useState('2025');
  const [pages, setPages] = useState('180');
  const [stock, setStock] = useState('4');
  const [isbn, setIsbn] = useState('978-623-0000-00-0');
  const [synopsis, setSynopsis] = useState('');
  const [featuredQuote, setFeaturedQuote] = useState('');
  const [firstChapterTitle, setFirstChapterTitle] = useState('Bab I · Pembuka');
  const [firstChapterText, setFirstChapterText] = useState('');

  const openAddForm = () => {
    setEditingBook(null);
    setTitle('');
    setSubtitle('');
    setAuthor('');
    setCategory('Esai & Budaya');
    setPublisher('Pustaka Nirmala Press');
    setYear(String(new Date().getFullYear()));
    setPages('180');
    setStock('4');
    setIsbn(`978-623-${Math.floor(1000 + Math.random() * 8999)}-01-0`);
    setSynopsis('');
    setFeaturedQuote('');
    setFirstChapterTitle('Bab I · Pembuka');
    setFirstChapterText('');
    onOpenAddModal();
  };

  const openEditForm = (book: Book) => {
    setEditingBook(book);
    setTitle(book.title);
    setSubtitle(book.subtitle);
    setAuthor(book.author);
    setCategory(book.category);
    setPublisher(book.publisher);
    setYear(String(book.year));
    setPages(String(book.pages));
    setStock(String(book.stock));
    setIsbn(book.isbn);
    setSynopsis(book.synopsis);
    setFeaturedQuote(book.featuredQuote);
    setFirstChapterTitle(book.chapters[0]?.title ?? 'Bab I · Pembuka');
    setFirstChapterText(book.chapters[0]?.paragraphs.join('\n\n') ?? '');
    onOpenAddModal();
  };

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return books;
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.catalogNumber.toLowerCase().includes(q)
    );
  }, [books, query]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numStock = Math.max(1, Number(stock) || 1);
    const numYear = Number(year) || 2025;
    const numPages = Math.max(10, Number(pages) || 120);
    const paragraphs = firstChapterText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (editingBook) {
      const diff = numStock - editingBook.stock;
      const updated: Book = {
        ...editingBook,
        title: title.trim() || editingBook.title,
        subtitle: subtitle.trim(),
        author: author.trim() || editingBook.author,
        category,
        publisher: publisher.trim() || editingBook.publisher,
        year: numYear,
        pages: numPages,
        stock: numStock,
        availableStock: Math.max(
          0,
          Math.min(numStock, editingBook.availableStock + diff)
        ),
        isbn: isbn.trim() || editingBook.isbn,
        synopsis: synopsis.trim() || editingBook.synopsis,
        featuredQuote: featuredQuote.trim() || editingBook.featuredQuote,
        chapters:
          editingBook.chapters.length > 0
            ? [
                {
                  ...editingBook.chapters[0],
                  title: firstChapterTitle.trim() || editingBook.chapters[0].title,
                  paragraphs:
                    paragraphs.length > 0
                      ? paragraphs
                      : editingBook.chapters[0].paragraphs,
                },
                ...editingBook.chapters.slice(1),
              ]
            : editingBook.chapters,
      };
      await onUpdateBook(updated);
    } else {
      const id = `book-${Date.now()}`;
      const created: Book = {
        id,
        catalogNumber: `PN-${String(books.length + 1).padStart(3, '0')}`,
        title: title.trim(),
        subtitle: subtitle.trim() || category,
        author: author.trim(),
        authorBio: `Penulis ${category} di koleksi ${publisher.trim()}.`,
        category,
        year: numYear,
        pages: numPages,
        language: 'Bahasa Indonesia',
        publisher: publisher.trim() || 'Pustaka Nirmala Press',
        isbn: isbn.trim(),
        readCount: 0,
        readingMinutes: Math.max(8, Math.round(numPages / 14)),
        stock: numStock,
        availableStock: numStock,
        clothColor: '#5B3A42',
        clothAccent: '#E7C5CE',
        featuredQuote:
          featuredQuote.trim() || 'Membaca adalah cara merawat ingatan.',
        synopsis:
          synopsis.trim() ||
          `Karya ${category} oleh ${author.trim()} terbitan ${publisher.trim()}.`,
        chapters: [
          {
            id: `${id}-ch-1`,
            number: 'Bab I',
            title: firstChapterTitle.trim() || 'Pendahuluan',
            readingTimeMinutes: 7,
            paragraphs:
              paragraphs.length > 0
                ? paragraphs
                : [
                    synopsis.trim() ||
                      `Pembuka edisi digital untuk buku ${title.trim()}.`,
                  ],
          },
        ],
      };
      await onAddBook(created);
    }
    setEditingBook(null);
    onCloseAddModal();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#8C767F] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isEn
                ? 'Search catalog title, author, code...'
                : 'Cari judul buku, penulis, atau kode katalog...'
            }
            className="w-full h-10 pl-10 pr-4 text-sm bg-white border border-[#EEDCE2] rounded-xl focus:outline-none focus:border-[#B5536E]"
          />
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="px-4 py-2.5 bg-[#B5536E] hover:bg-[#9E435C] text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>{isEn ? 'Add Book' : 'Tambah Koleksi'}</span>
        </button>
      </div>

      <div className="bg-white border border-[#EEDCE2] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF2F4] text-[#6E5A62] uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 font-semibold">
                  {isEn ? 'Book' : 'Buku'}
                </th>
                <th className="px-4 py-3 font-semibold">
                  {isEn ? 'Category' : 'Kategori'}
                </th>
                <th className="px-4 py-3 font-semibold">
                  {isEn ? 'Stock' : 'Stok'}
                </th>
                <th className="px-4 py-3 font-semibold">
                  {isEn ? 'Year' : 'Tahun'}
                </th>
                <th className="px-4 py-3 font-semibold text-right">
                  {isEn ? 'Actions' : 'Aksi'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4EAEE]">
              {filteredBooks.map((book) => (
                <tr key={book.id} className="hover:bg-[#FDF9FA]">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 aspect-[3/4] rounded overflow-hidden border border-[#EEDCE2] shrink-0">
                        <BookCoverArtwork book={book} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[#2D2226] truncate max-w-[220px]">
                          {book.title}
                        </p>
                        <p className="text-[11px] text-[#8C767F] truncate">
                          {book.author} · {book.catalogNumber}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#6E5A62] whitespace-nowrap">
                    {book.category}
                  </td>
                  <td className="px-4 py-3 tabular-nums font-medium">
                    {book.availableStock} / {book.stock}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-[#6E5A62]">
                    {book.year}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditForm(book)}
                        aria-label={`Edit ${book.title}`}
                        className="p-1.5 rounded-lg border border-[#EEDCE2] text-[#7D3148] hover:bg-[#FAF2F4] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {confirmDeleteId === book.id ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteBook(book.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-red-600 text-white font-semibold cursor-pointer"
                        >
                          {isEn ? 'Confirm' : 'Hapus?'}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(book.id)}
                          aria-label={`Delete ${book.title}`}
                          className="p-1.5 rounded-lg border border-[#EEDCE2] text-red-600 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {addModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#EEDCE2] shadow-2xl">
            <div className="px-6 py-4 border-b border-[#F4EAEE] flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-[#2D2226]">
                {editingBook
                  ? isEn
                    ? 'Edit Book Entry'
                    : 'Ubah Data Buku'
                  : isEn
                    ? 'Add New Book'
                    : 'Tambah Koleksi Buku Baru'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingBook(null);
                  onCloseAddModal();
                }}
                className="p-1 text-[#8C767F] hover:text-[#2D2226] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Judul Buku</label>
                  <input
                    required
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Subjudul</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Penulis</label>
                  <input
                    required
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(
                        e.target.value as Exclude<BookCategory, 'Semua'>
                      )
                    }
                    className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl bg-white"
                  >
                    {EDITABLE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Penerbit</label>
                  <input
                    type="text"
                    value={publisher}
                    onChange={(e) => setPublisher(e.target.value)}
                    className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">ISBN</label>
                  <input
                    type="text"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Tahun</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold mb-1">Halaman</label>
                    <input
                      type="number"
                      value={pages}
                      onChange={(e) => setPages(e.target.value)}
                      className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Stok</label>
                    <input
                      type="number"
                      min={1}
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Kutipan Pilihan</label>
                <input
                  type="text"
                  value={featuredQuote}
                  onChange={(e) => setFeaturedQuote(e.target.value)}
                  className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Sinopsis</label>
                <textarea
                  rows={2}
                  value={synopsis}
                  onChange={(e) => setSynopsis(e.target.value)}
                  className="w-full p-3 border border-[#EEDCE2] rounded-xl"
                />
              </div>

              <div className="border-t border-[#F4EAEE] pt-3 space-y-2">
                <label className="block font-semibold">
                  Judul Bab Pembuka (Edisi Digital)
                </label>
                <input
                  type="text"
                  value={firstChapterTitle}
                  onChange={(e) => setFirstChapterTitle(e.target.value)}
                  className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                />
                <textarea
                  rows={3}
                  value={firstChapterText}
                  onChange={(e) => setFirstChapterText(e.target.value)}
                  placeholder="Isi paragraf bab pembuka (pisahkan paragraf dengan Enter dua kali)..."
                  className="w-full p-3 border border-[#EEDCE2] rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingBook(null);
                    onCloseAddModal();
                  }}
                  className="px-4 py-2 rounded-xl border border-[#EEDCE2] text-[#6E5A62] cursor-pointer"
                >
                  {isEn ? 'Cancel' : 'Batal'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#B5536E] hover:bg-[#9E435C] text-white font-semibold cursor-pointer"
                >
                  {editingBook
                    ? isEn
                      ? 'Save Changes'
                      : 'Simpan Perubahan'
                    : isEn
                      ? 'Publish Book'
                      : 'Simpan Buku'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
