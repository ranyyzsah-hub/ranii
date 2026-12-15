import type {
  AdminProfile,
  AppPreferences,
  FineRecord,
  LibraryPolicySettings,
  LoanRecord,
  MemberRecord,
  ReadingHistoryLog,
  ReadingProgress,
  RegisteredAccount,
  UserNotificationSettings,
  UserProfile,
} from '../types/library.ts';

export const INITIAL_APP_PREFERENCES: AppPreferences = {
  language: 'id',
  theme: 'pink',
  fontSize: 'sedang',
};

export const INITIAL_ACCOUNTS: RegisteredAccount[] = [
  {
    id: 'usr-nisah-01',
    role: 'user',
    username: 'pemustaka',
    email: 'nisahhrmdhn@gmail.com',
    password: 'pemustaka',
    name: 'Nisa Ramadhani',
  },
  {
    id: 'adm-rani-01',
    role: 'admin',
    adminTier: 'super_admin',
    username: 'pustakawan',
    email: 'pustakawan@pustakanirmala.id',
    password: 'pustakawan',
    name: 'Rani Puspitasari',
  },
];

export const INITIAL_USER_PROFILE: UserProfile = {
  id: 'usr-nisah-01',
  memberCode: 'PN-MBR-084',
  username: 'pemustaka',
  name: 'Nisa Ramadhani',
  email: 'nisahhrmdhn@gmail.com',
  phone: '0812-8472-1930',
  address: 'Jl. Melati Indah No. 18, Bandung',
  joinedAt: '2025-03-12',
  bio: 'Pembaca aktif koleksi sastra, esai budaya, dan arsitektur tropis.',
  status: 'aktif',
};

export const INITIAL_ADMIN_PROFILE: AdminProfile = {
  staffCode: 'PN-STF-001',
  username: 'pustakawan',
  name: 'Rani Puspitasari',
  email: 'pustakawan@pustakanirmala.id',
  phone: '0811-2240-9801',
  roleTitle: 'Kepala Kurasi & Sirkulasi',
  adminTier: 'super_admin',
  department: 'Divisi Layanan Perpustakaan Digital',
  shiftSchedule: 'Senin–Sabtu, 08:00–16:00 WIB',
  joinedAt: '2023-08-01',
  bio: 'Mengelola kurasi koleksi naskah digital, sirkulasi peminjaman anggota, dan kebijakan layanan perpustakaan.',
};

export const INITIAL_PROGRESS_MAP: Record<string, ReadingProgress> = {
  'catatan-kebun-sunyi': {
    bookId: 'catatan-kebun-sunyi',
    chapterIndex: 1,
    lastReadAt: '2026-12-08T19:20:00.000Z',
    completedChapters: ['cks-1'],
  },
  'geometri-ruang-teduh': {
    bookId: 'geometri-ruang-teduh',
    chapterIndex: 0,
    lastReadAt: '2026-12-05T14:10:00.000Z',
    completedChapters: [],
  },
};

export const INITIAL_READING_HISTORY: ReadingHistoryLog[] = [
  {
    id: 'rh-01',
    bookId: 'catatan-kebun-sunyi',
    chapterNumber: 'Bab 02',
    chapterTitle: 'Herbarium dan Ingatan yang Ditekan',
    readAt: '2026-12-08T19:20:00.000Z',
    durationMinutes: 5,
  },
  {
    id: 'rh-02',
    bookId: 'catatan-kebun-sunyi',
    chapterNumber: 'Bab 01',
    chapterTitle: 'Pagi Pertama di Bawah Pohon Salam',
    readAt: '2026-12-07T08:45:00.000Z',
    durationMinutes: 5,
  },
  {
    id: 'rh-03',
    bookId: 'geometri-ruang-teduh',
    chapterNumber: 'Bab 01',
    chapterTitle: 'Filosofi Tritisan dan Bayangan Siang',
    readAt: '2026-12-05T14:10:00.000Z',
    durationMinutes: 6,
  },
];

export const INITIAL_MEMBERS: MemberRecord[] = [
  {
    id: 'usr-nisah-01',
    memberCode: 'PN-MBR-084',
    name: 'Nisa Ramadhani',
    email: 'nisahhrmdhn@gmail.com',
    joinedAt: '2025-03-12',
    status: 'aktif',
    activeLoansCount: 2,
  },
  {
    id: 'usr-alya-02',
    memberCode: 'PN-MBR-109',
    name: 'Alya Putri Maheswari',
    email: 'alya.putri@example.id',
    joinedAt: '2025-07-19',
    status: 'aktif',
    activeLoansCount: 1,
  },
  {
    id: 'usr-rafi-03',
    memberCode: 'PN-MBR-142',
    name: 'Rafi Pratama',
    email: 'rafi.pratama@example.id',
    joinedAt: '2026-01-08',
    status: 'aktif',
    activeLoansCount: 1,
  },
  {
    id: 'usr-tari-04',
    memberCode: 'PN-MBR-165',
    name: 'Tari Lestari',
    email: 'tari.lestari@example.id',
    joinedAt: '2026-04-22',
    status: 'aktif',
    activeLoansCount: 1,
  },
];

export const INITIAL_LOANS: LoanRecord[] = [
  {
    id: 'LN-2026-101',
    bookId: 'geometri-ruang-teduh',
    memberId: 'usr-nisah-01',
    memberName: 'Nisa Ramadhani',
    borrowDate: '2026-11-30',
    dueDate: '2026-12-14',
    durationDays: 14,
    status: 'dipinjam',
    notes: 'Referensi tugas arsitektur ruang baca',
  },
  {
    id: 'LN-2026-102',
    bookId: 'pelayaran-rempah-angin',
    memberId: 'usr-nisah-01',
    memberName: 'Nisa Ramadhani',
    borrowDate: '2026-11-18',
    dueDate: '2026-12-02',
    durationDays: 14,
    status: 'terlambat',
    notes: 'Bacaan akhir pekan',
  },
  {
    id: 'LN-2026-103',
    bookId: 'surat-musim-hujan',
    memberId: 'usr-nisah-01',
    memberName: 'Nisa Ramadhani',
    borrowDate: '2026-10-15',
    dueDate: '2026-10-29',
    returnDate: '2026-10-27',
    durationDays: 14,
    status: 'dikembalikan',
  },
  {
    id: 'LN-2026-104',
    bookId: 'catatan-kebun-sunyi',
    memberId: 'usr-alya-02',
    memberName: 'Alya Putri Maheswari',
    borrowDate: '2026-12-07',
    dueDate: '2026-12-14',
    durationDays: 7,
    status: 'menunggu',
    notes: 'Permohonan pinjam koleksi esai',
  },
  {
    id: 'LN-2026-105',
    bookId: 'etika-keheningan',
    memberId: 'usr-rafi-03',
    memberName: 'Rafi Pratama',
    borrowDate: '2026-12-01',
    dueDate: '2026-12-15',
    durationDays: 14,
    status: 'dipinjam',
  },
  {
    id: 'LN-2026-106',
    bookId: 'senja-di-lembah-serayu',
    memberId: 'usr-tari-04',
    memberName: 'Tari Lestari',
    borrowDate: '2026-11-20',
    dueDate: '2026-12-04',
    durationDays: 14,
    status: 'terlambat',
  },
];

export const INITIAL_FINES: FineRecord[] = [
  {
    id: 'FN-2026-011',
    loanId: 'LN-2026-102',
    bookId: 'pelayaran-rempah-angin',
    memberId: 'usr-nisah-01',
    memberName: 'Nisa Ramadhani',
    daysLate: 7,
    dailyRate: 2000,
    amount: 14000,
    status: 'belum_lunas',
    createdAt: '2026-12-03',
  },
  {
    id: 'FN-2026-008',
    loanId: 'LN-2026-091',
    bookId: 'catatan-kebun-sunyi',
    memberId: 'usr-nisah-01',
    memberName: 'Nisa Ramadhani',
    daysLate: 2,
    dailyRate: 2000,
    amount: 4000,
    status: 'lunas',
    createdAt: '2026-09-18',
    paidAt: '2026-09-19',
    paymentMethod: 'QRIS Pustaka',
  },
  {
    id: 'FN-2026-012',
    loanId: 'LN-2026-106',
    bookId: 'senja-di-lembah-serayu',
    memberId: 'usr-tari-04',
    memberName: 'Tari Lestari',
    daysLate: 5,
    dailyRate: 2000,
    amount: 10000,
    status: 'belum_lunas',
    createdAt: '2026-12-05',
  },
];

export const INITIAL_USER_NOTIFICATIONS: UserNotificationSettings = {
  dueReminderH3: true,
  dueReminderH1: true,
  weeklyDigest: false,
  autoSaveProgress: true,
};

export const INITIAL_LIBRARY_POLICY: LibraryPolicySettings = {
  dailyFineRate: 2000,
  maxLoanDays: 14,
  maxActiveLoansPerUser: 4,
  autoApproveLoans: true,
  libraryName: 'Pustaka Nirmala',
  supportEmail: 'layanan@pustakanirmala.id',
};
