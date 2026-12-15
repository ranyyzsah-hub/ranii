export type BookCategory =
  | 'Semua'
  | 'Sastra & Puisi'
  | 'Filsafat'
  | 'Arsitektur'
  | 'Sejarah'
  | 'Esai & Budaya';

export type SortOption = 'terbaru' | 'judul' | 'populer';

export type ReaderTheme = 'hangat' | 'terang' | 'malam';
export type ReaderFontSize = 'kecil' | 'sedang' | 'besar';
export type ReaderFontFamily = 'serif' | 'sans';

export type AppLanguage = 'id' | 'en';
export type AppTheme = 'pink' | 'krem' | 'malam';
export type AppFontSize = 'kecil' | 'sedang' | 'besar';

export interface AppPreferences {
  language: AppLanguage;
  theme: AppTheme;
  fontSize: AppFontSize;
}

export type AppRole = 'user' | 'admin';

export type AdminTier = 'super_admin' | 'admin_konten' | 'admin_keuangan';

export interface AuthSession {
  role: AppRole;
  username: string;
  loggedInAt: string;
}

export type UserNavTab =
  | 'katalog'
  | 'peminjaman'
  | 'denda'
  | 'rak'
  | 'historis'
  | 'profil'
  | 'pengaturan';

export type AdminNavTab =
  | 'ringkasan'
  | 'buku'
  | 'peminjaman'
  | 'denda'
  | 'anggota'
  | 'profil'
  | 'pengaturan';

export interface Chapter {
  id: string;
  number: string;
  title: string;
  readingTimeMinutes: number;
  paragraphs: string[];
  editorNote?: string;
}

export interface Book {
  id: string;
  catalogNumber: string;
  title: string;
  subtitle: string;
  author: string;
  authorBio: string;
  category: Exclude<BookCategory, 'Semua'>;
  year: number;
  pages: number;
  language: string;
  publisher: string;
  isbn: string;
  readCount: number;
  readingMinutes: number;
  stock: number;
  availableStock: number;
  coverImage?: string;
  clothColor: string;
  clothAccent: string;
  featuredQuote: string;
  synopsis: string;
  chapters: Chapter[];
}

export interface ReadingProgress {
  bookId: string;
  chapterIndex: number;
  lastReadAt: string;
  completedChapters: string[];
}

export interface ReadingHistoryLog {
  id: string;
  bookId: string;
  chapterTitle: string;
  chapterNumber: string;
  readAt: string;
  durationMinutes: number;
}

export interface ReaderSettings {
  theme: ReaderTheme;
  fontSize: ReaderFontSize;
  fontFamily: ReaderFontFamily;
}

export type LoanStatus = 'menunggu' | 'dipinjam' | 'terlambat' | 'dikembalikan';

export interface LoanRecord {
  id: string;
  bookId: string;
  memberId: string;
  memberName: string;
  borrowDate: string;
  dueDate: string;
  returnDate?: string;
  durationDays: number;
  status: LoanStatus;
  notes?: string;
}

export type FineStatus = 'belum_lunas' | 'lunas' | 'dibebaskan';

export interface FineRecord {
  id: string;
  loanId: string;
  bookId: string;
  memberId: string;
  memberName: string;
  daysLate: number;
  dailyRate: number;
  amount: number;
  status: FineStatus;
  createdAt: string;
  paidAt?: string;
  paymentMethod?: string;
}

export interface RegisteredAccount {
  id: string;
  role: AppRole;
  adminTier?: AdminTier;
  username: string;
  email: string;
  password?: string;
  name: string;
}

export type PublicAccount = Omit<RegisteredAccount, 'password'>;

export type MemberStatus = 'menunggu_konfirmasi' | 'aktif' | 'ditangguhkan';

export interface UserProfile {
  id: string;
  memberCode: string;
  username: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  joinedAt: string;
  registeredAt?: string;
  verificationRequestedAt?: string;
  verificationResendCount?: number;
  bio: string;
  status: MemberStatus;
  avatarUrl?: string;
}

export interface AdminProfile {
  staffCode: string;
  username: string;
  name: string;
  email: string;
  phone: string;
  roleTitle: string;
  adminTier?: AdminTier;
  department: string;
  shiftSchedule: string;
  joinedAt: string;
  bio: string;
  avatarUrl?: string;
}

export interface MemberRecord {
  id: string;
  memberCode: string;
  username?: string;
  name: string;
  email: string;
  joinedAt: string;
  registeredAt?: string;
  verificationRequestedAt?: string;
  verificationResendCount?: number;
  status: MemberStatus;
  activeLoansCount: number;
}

export interface UserNotificationSettings {
  dueReminderH3: boolean;
  dueReminderH1: boolean;
  weeklyDigest: boolean;
  autoSaveProgress: boolean;
}

export interface LibraryPolicySettings {
  dailyFineRate: number;
  maxLoanDays: number;
  maxActiveLoansPerUser: number;
  autoApproveLoans: boolean;
  libraryName: string;
  supportEmail: string;
}
