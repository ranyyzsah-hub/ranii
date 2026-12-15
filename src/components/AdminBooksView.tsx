import { ChangeEvent, FormEvent, useMemo, useRef, useState } from 'react';
import {
  FileText,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { BOOK_CATEGORIES } from '../data/books.ts';
import type { AppLanguage, Book, BookCategory } from '../types/library.ts';
import { BookCoverArtwork } from './BookCoverArtwork.tsx';
import { ImageCropModal, readFileAsDataUrl } from './ImageCropModal.tsx';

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

const CLOTH_SWATCHES = [
  { color: '#5B3A42', accent: '#E7C5CE', label: 'Rosewood' },
  { color: '#4B2C3B', accent: '#F2CEDB', label: 'Plum' },
  { color: '#8C4A54', accent: '#FCE8EE', label: 'Terracotta' },
  { color: '#394846', accent: '#D8E8E5', label: 'Sage' },
];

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
  const [coverImage, setCoverImage] = useState('');
  const [clothColor, setClothColor] = useState('#5B3A42');
  const [clothAccent, setClothAccent] = useState('#E7C5CE');
  const [synopsis, setSynopsis] = useState('');
  const [featuredQuote, setFeaturedQuote] = useState('');
  const [firstChapterTitle, setFirstChapterTitle] = useState('Bab I · Pembuka');
  const [firstChapterText, setFirstChapterText] = useState('');

  // Cover upload + crop modal state
  const [rawCoverSource, setRawCoverSource] = useState<string | null>(null);
  const [coverCropSrc, setCoverCropSrc] = useState<string | null>(null);
  const [coverCropOpen, setCoverCropOpen] = useState(false);
  const [coverUploadError, setCoverUploadError] = useState<string | null>(null);
  const coverFileInputRef = useRef<HTMLInputElement | null>(null);
  const chapterFileInputRef = useRef<HTMLInputElement | null>(null);

  const resetFormToEmpty = () => {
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
    setCoverImage('');
    setClothColor('#5B3A42');
    setClothAccent('#E7C5CE');
    setRawCoverSource(null);
    setCoverCropSrc(null);
    setCoverUploadError(null);
    setSynopsis('');
    setFeaturedQuote('');
    setFirstChapterTitle('Bab I · Pembuka');
    setFirstChapterText('');
  };

  const openAddForm = () => {
    resetFormToEmpty();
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
    setCoverImage(book.coverImage ?? '');
    setClothColor(book.clothColor || '#5B3A42');
    setClothAccent(book.clothAccent || '#E7C5CE');
    setRawCoverSource(null);
    setCoverCropSrc(null);
    setCoverUploadError(null);
    setSynopsis(book.synopsis);
    setFeaturedQuote(book.featuredQuote);
    setFirstChapterTitle(book.chapters[0]?.title ?? 'Bab I · Pembuka');
    setFirstChapterText(book.chapters[0]?.paragraphs.join('\n\n') ?? '');
    onOpenAddModal();
  };

  const handleCloseModal = () => {
    resetFormToEmpty();
    onCloseAddModal();
  };

  const handleSelectCoverFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setCoverUploadError(null);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setRawCoverSource(dataUrl);
      setCoverCropSrc(dataUrl);
      setCoverCropOpen(true);
    } catch (err) {
      setCoverUploadError(
        err instanceof Error
          ? err.message
          : isEn
            ? 'Failed to read cover image.'
            : 'Gagal membaca berkas gambar sampul.'
      );
    }
  };

  const handleSelectChapterTextFile = async (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      setFirstChapterText(text.trim());
      if (!firstChapterTitle.trim() || firstChapterTitle === 'Bab I · Pembuka') {
        const cleanName = file.name.replace(/\.[^.]+$/, '');
        if (cleanName) setFirstChapterTitle(cleanName);
      }
    } catch {
      // Ignore unreadable file
    }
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

    const cleanedCover = coverImage.trim() || undefined;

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
        coverImage: cleanedCover,
        clothColor,
        clothAccent,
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
        language: isEn ? 'Indonesian' : 'Bahasa Indonesia',
        publisher: publisher.trim() || 'Pustaka Nirmala Press',
        isbn: isbn.trim(),
        readCount: 0,
        readingMinutes: Math.max(8, Math.round(numPages / 14)),
        stock: numStock,
        availableStock: numStock,
        coverImage: cleanedCover,
        clothColor,
        clothAccent,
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
    handleCloseModal();
  };

  const previewBook: Book = {
    id: editingBook?.id ?? 'preview-book',
    catalogNumber: editingBook?.catalogNumber ?? 'PN-NEW',
    title: title.trim() || (isEn ? 'Collection Title' : 'Judul Koleksi'),
    subtitle: subtitle.trim() || category,
    author: author.trim() || (isEn ? 'Author Name' : 'Nama Penulis'),
    authorBio: '',
    category,
    year: Number(year) || 2025,
    pages: Number(pages) || 180,
    language: 'Bahasa Indonesia',
    publisher: publisher.trim() || 'Pustaka Nirmala Press',
    isbn,
    readCount: 0,
    readingMinutes: 10,
    stock: Number(stock) || 1,
    availableStock: Number(stock) || 1,
    coverImage: coverImage.trim() || undefined,
    clothColor,
    clothAccent,
    featuredQuote: '',
    synopsis: '',
    chapters: [],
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
          <span>{isEn ? 'Upload Collection' : 'Tambah / Up Koleksi'}</span>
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
                    ? 'Edit Collection & Cover'
                    : 'Ubah Data & Sampul Koleksi'
                  : isEn
                    ? 'Upload New Collection'
                    : 'Tambah Koleksi Buku Baru'}
              </h3>
              <button
                type="button"
                onClick={handleCloseModal}
                className="p-1 text-[#8C767F] hover:text-[#2D2226] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
              {/* Cover Upload & Adjust Studio */}
              <div className="bg-[#FDF9FA] border border-[#EEDCE2] rounded-2xl p-4">
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <div className="w-28 aspect-[3/4] rounded-xl overflow-hidden border border-[#EEDCE2] shadow-sm shrink-0 bg-white">
                    <BookCoverArtwork book={previewBook} />
                  </div>

                  <div className="flex-1 min-w-0 space-y-3">
                    <div>
                      <p className="font-semibold text-[#2D2226]">
                        {isEn ? 'Collection Cover Image' : 'Sampul Koleksi'}
                      </p>
                      <p className="text-[11px] text-[#8C767F]">
                        {isEn
                          ? 'Upload a cover image and freely adjust zoom, position, rotation, and proportions.'
                          : 'Unggah gambar sampul lalu atur ukuran, posisi geser, rotasi, dan bingkainya sesuai keinginan.'}
                      </p>
                    </div>

                    {coverUploadError && (
                      <p className="text-[11px] text-red-600">{coverUploadError}</p>
                    )}

                    <input
                      ref={coverFileInputRef}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/*"
                      onChange={handleSelectCoverFile}
                      className="hidden"
                    />

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => coverFileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-xl bg-[#B5536E] hover:bg-[#9E435C] text-white font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>
                          {coverImage
                            ? isEn
                              ? 'Change Cover'
                              : 'Ganti Gambar Sampul'
                            : isEn
                              ? 'Upload Cover'
                              : 'Upload Sampul'}
                        </span>
                      </button>

                      {coverImage && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setCoverCropSrc(rawCoverSource ?? coverImage);
                              setCoverCropOpen(true);
                            }}
                            className="px-3 py-1.5 rounded-xl border border-[#EEDCE2] bg-white hover:bg-[#FAF2F4] text-[#7D3148] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            <span>
                              {isEn ? 'Adjust Cover' : 'Atur Ukuran & Posisi'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setCoverImage('');
                              setRawCoverSource(null);
                            }}
                            className="px-2.5 py-1.5 rounded-xl border border-[#EEDCE2] text-red-600 hover:bg-red-50 font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{isEn ? 'Remove' : 'Hapus'}</span>
                          </button>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-[11px] text-[#6E5A62]">
                        {isEn ? 'Or image URL:' : 'Atau URL gambar:'}
                      </span>
                      <input
                        type="url"
                        value={coverImage.startsWith('data:') ? '' : coverImage}
                        onChange={(e) => {
                          setRawCoverSource(null);
                          setCoverImage(e.target.value);
                        }}
                        placeholder="https://..."
                        className="flex-1 min-w-[160px] h-8 px-2.5 text-[11px] bg-white border border-[#EEDCE2] rounded-lg"
                      />
                    </div>

                    {!coverImage && (
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-[#6E5A62]">
                          {isEn ? 'Cloth color:' : 'Warna sampul bawaan:'}
                        </span>
                        {CLOTH_SWATCHES.map((sw) => (
                          <button
                            key={sw.color}
                            type="button"
                            title={sw.label}
                            aria-label={sw.label}
                            onClick={() => {
                              setClothColor(sw.color);
                              setClothAccent(sw.accent);
                            }}
                            style={{ backgroundColor: sw.color }}
                            className={`w-5 h-5 rounded-full border-2 cursor-pointer ${
                              clothColor === sw.color
                                ? 'border-[#B5536E] scale-110'
                                : 'border-white shadow'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">
                    {isEn ? 'Book Title' : 'Judul Buku'}
                  </label>
                  <input
                    required
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    {isEn ? 'Subtitle' : 'Subjudul'}
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    {isEn ? 'Author' : 'Penulis'}
                  </label>
                  <input
                    required
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">
                    {isEn ? 'Category' : 'Kategori'}
                  </label>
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
                  <label className="block font-semibold mb-1">
                    {isEn ? 'Publisher' : 'Penerbit'}
                  </label>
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
                  <label className="block font-semibold mb-1">
                    {isEn ? 'Year' : 'Tahun'}
                  </label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold mb-1">
                      {isEn ? 'Pages' : 'Halaman'}
                    </label>
                    <input
                      type="number"
                      value={pages}
                      onChange={(e) => setPages(e.target.value)}
                      className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">
                      {isEn ? 'Stock' : 'Stok'}
                    </label>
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
                <label className="block font-semibold mb-1">
                  {isEn ? 'Featured Quote' : 'Kutipan Pilihan'}
                </label>
                <input
                  type="text"
                  value={featuredQuote}
                  onChange={(e) => setFeaturedQuote(e.target.value)}
                  className="w-full h-9 px-3 border border-[#EEDCE2] rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  {isEn ? 'Synopsis' : 'Sinopsis'}
                </label>
                <textarea
                  rows={2}
                  value={synopsis}
                  onChange={(e) => setSynopsis(e.target.value)}
                  className="w-full p-3 border border-[#EEDCE2] rounded-xl"
                />
              </div>

              <div className="border-t border-[#F4EAEE] pt-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="font-semibold">
                    {isEn
                      ? 'Opening Chapter Title (Digital Edition)'
                      : 'Judul Bab Pembuka (Edisi Digital)'}
                  </label>
                  <input
                    ref={chapterFileInputRef}
                    type="file"
                    accept=".txt,.md,text/plain"
                    onChange={handleSelectChapterTextFile}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => chapterFileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg border border-[#EEDCE2] bg-[#FAF2F4] hover:bg-[#F3E2E7] text-[#7D3148] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-3 h-3" />
                    <span>
                      {isEn ? 'Import .txt / .md' : 'Unggah Teks (.txt / .md)'}
                    </span>
                  </button>
                </div>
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
                  placeholder={
                    isEn
                      ? 'Opening chapter paragraphs (separate paragraphs with a blank line)...'
                      : 'Isi paragraf bab pembuka (pisahkan paragraf dengan Enter dua kali)...'
                  }
                  className="w-full p-3 border border-[#EEDCE2] rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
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
                      ? 'Publish Collection'
                      : 'Simpan Koleksi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ImageCropModal
        open={coverCropOpen}
        language={language}
        mode="cover"
        imageSrc={coverCropSrc}
        onClose={() => setCoverCropOpen(false)}
        onReplaceSource={(nextSrc) => {
          setRawCoverSource(nextSrc);
          setCoverCropSrc(nextSrc);
        }}
        onConfirm={(croppedDataUrl) => {
          setCoverImage(croppedDataUrl);
          setCoverCropOpen(false);
        }}
      />
    </div>
  );
}

