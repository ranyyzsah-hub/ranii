import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, UserCheck, X } from 'lucide-react';
import { AdminBooksView } from './components/AdminBooksView';
import { AdminDashboardView } from './components/AdminDashboardView';
import {
  AdminFinesView,
  AdminLoansView,
  AdminMembersView,
} from './components/AdminLoansFinesView';
import { AdminProfileView } from './components/AdminProfileView';
import { AdminSettingsView } from './components/AdminSettingsView';
import { BookDetailModal } from './components/BookDetailModal';
import { BookReader } from './components/BookReader';
import { BorrowModal } from './components/BorrowModal';
import { GuestLibraryPortal } from './components/GuestLibraryPortal';
import { LoginView } from './components/LoginView';
import { Sidebar } from './components/Sidebar';
import { TopHeader } from './components/TopHeader';
import { UserCatalogView } from './components/UserCatalogView';
import { UserFinesView } from './components/UserFinesView';
import { UserHistoryView } from './components/UserHistoryView';
import { UserLoansView } from './components/UserLoansView';
import {
  UserProfileView,
  UserSettingsView,
} from './components/UserProfileSettingsView';
import { UserShelfView } from './components/UserShelfView';
import { BOOKS_CATALOG } from './data/books';
import {
  INITIAL_ADMIN_PROFILE,
  INITIAL_APP_PREFERENCES,
  INITIAL_LIBRARY_POLICY,
  INITIAL_USER_NOTIFICATIONS,
  INITIAL_USER_PROFILE,
} from './data/seedState';
import {
  apiAdminAddBook,
  apiAdminAddMember,
  apiAdminApproveLoan,
  apiAdminCreateLoan,
  apiAdminDeleteBook,
  apiAdminDeleteMember,
  apiAdminExtendLoan,
  apiAdminImportMemberTicket,
  apiAdminMarkFinePaid,
  apiAdminOverdueLoan,
  apiAdminResetData,
  apiAdminReturnLoan,
  apiAdminRotateInviteCode,
  apiAdminSaveProfile,
  apiAdminSaveSettings,
  apiAdminSetMemberStatus,
  apiAdminUpdateBook,
  apiAdminWaiveFine,
  apiBorrowBook,
  apiDeleteMyAccount,
  ApiError,
  apiExtendLoan,
  apiFetchPublicCatalog,
  apiFetchState,
  apiFetchSyncVersion,
  apiLogout,
  apiPayFine,
  apiRecoverFromTicket,
  apiResendVerification,
  apiRestoreSession,
  apiReturnLoan,
  apiSaveReadingState,
  apiSaveUserPreferences,
  apiSaveUserProfile,
  apiUpdateAccountCredentials,
  apiUserApplyActivation,
  AuthSuccessResponse,
  getAuthToken,
  getMemberRecoveryTicket,
  removeMemberRecoveryTicket,
  saveMemberRecoveryTicket,
  ServerStateSnapshot,
  setAuthToken,
} from './services/libraryApi';
import {
  AdminNavTab,
  AdminProfile,
  AppLanguage,
  AppPreferences,
  AuthSession,
  Book,
  BookCategory,
  FineRecord,
  LibraryPolicySettings,
  LoanRecord,
  MemberRecord,
  MemberStatus,
  PublicAccount,
  ReaderSettings,
  ReadingHistoryLog,
  ReadingProgress,
  SortOption,
  UserNavTab,
  UserNotificationSettings,
  UserProfile,
} from './types/library';

const REMEMBERED_ID_STORAGE_KEY = 'pn_remembered_id_v3';
const GUEST_LANG_STORAGE_KEY = 'pn_guest_lang_v1';

function readGuestLanguage(): AppLanguage {
  try {
    const raw = window.localStorage.getItem(GUEST_LANG_STORAGE_KEY);
    return raw === 'en' ? 'en' : 'id';
  } catch {
    return 'id';
  }
}

function writeGuestLanguage(lang: AppLanguage): void {
  try {
    window.localStorage.setItem(GUEST_LANG_STORAGE_KEY, lang);
  } catch {
    // Ignore storage error
  }
}

const DEFAULT_READER_SETTINGS: ReaderSettings = {
  theme: 'hangat',
  fontSize: 'sedang',
  fontFamily: 'serif',
};

function readRememberedId(): string {
  try {
    const raw = window.localStorage.getItem(REMEMBERED_ID_STORAGE_KEY);
    if (!raw) return '';
    return JSON.parse(raw) as string;
  } catch {
    return '';
  }
}

function writeRememberedId(val: string): void {
  try {
    window.localStorage.setItem(REMEMBERED_ID_STORAGE_KEY, JSON.stringify(val));
  } catch {
    // Ignore storage error
  }
}

export default function App() {
  const [bootingSession, setBootingSession] = useState(true);
  const [authSession, setAuthSession] = useState<AuthSession | null>(null);
  const [showLoginView, setShowLoginView] = useState(false);
  const [loginNotice, setLoginNotice] = useState<string | null>(null);
  const [rememberedIdentifier, setRememberedIdentifier] =
    useState<string>(readRememberedId);
  const [guestLanguage, setGuestLanguage] =
    useState<AppLanguage>(readGuestLanguage);

  // Guest / No-Login Portal State
  const [guestDetailBook, setGuestDetailBook] = useState<Book | null>(null);
  const [guestReaderState, setGuestReaderState] = useState<{
    book: Book;
    chapterIndex: number;
  } | null>(null);
  const [guestReaderSettings, setGuestReaderSettings] = useState<ReaderSettings>(
    DEFAULT_READER_SETTINGS
  );

  const handleChangeGuestLanguage = useCallback((lang: AppLanguage) => {
    setGuestLanguage(lang);
    writeGuestLanguage(lang);
  }, []);

  const [accounts, setAccounts] = useState<PublicAccount[]>([]);
  const [currentAccount, setCurrentAccount] = useState<PublicAccount | null>(
    null
  );
  const [appPreferences, setAppPreferences] = useState<AppPreferences>(
    INITIAL_APP_PREFERENCES
  );

  const [userTab, setUserTab] = useState<UserNavTab>('katalog');
  const [adminTab, setAdminTab] = useState<AdminNavTab>('ringkasan');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [books, setBooks] = useState<Book[]>(BOOKS_CATALOG);
  const [loans, setLoans] = useState<LoanRecord[]>([]);
  const [fines, setFines] = useState<FineRecord[]>([]);
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [userProfile, setUserProfile] =
    useState<UserProfile>(INITIAL_USER_PROFILE);
  const [adminProfile, setAdminProfile] = useState<AdminProfile>(
    INITIAL_ADMIN_PROFILE
  );
  const [adminInviteCode, setAdminInviteCode] = useState<string | undefined>(
    undefined
  );
  const [verificationTicket, setVerificationTicket] = useState<
    string | undefined
  >(undefined);
  const [isEphemeralServerless, setIsEphemeralServerless] = useState(false);
  const [userNotifications, setUserNotifications] =
    useState<UserNotificationSettings>(INITIAL_USER_NOTIFICATIONS);
  const [libraryPolicy, setLibraryPolicy] = useState<LibraryPolicySettings>(
    INITIAL_LIBRARY_POLICY
  );
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [progressMap, setProgressMap] = useState<
    Record<string, ReadingProgress>
  >({});
  const [readingHistory, setReadingHistory] = useState<ReadingHistoryLog[]>([]);
  const [readerSettings, setReaderSettings] = useState<ReaderSettings>(
    DEFAULT_READER_SETTINGS
  );

  // Catalog Filters & Modals
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<BookCategory>('Semua');
  const [sortBy, setSortBy] = useState<SortOption>('terbaru');

  const [detailBook, setDetailBook] = useState<Book | null>(null);
  const [borrowBook, setBorrowBook] = useState<Book | null>(null);
  const [adminAddBookOpen, setAdminAddBookOpen] = useState(false);
  const [readerState, setReaderState] = useState<{
    book: Book;
    chapterIndex: number;
  } | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const serverVersionRef = useRef<number>(0);
  const currentAccountIdRef = useRef<string | null>(null);
  const recoveringSessionRef = useRef<boolean>(false);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const clearClientSession = useCallback((notice?: string) => {
    setAuthToken(null);
    setReaderState(null);
    setDetailBook(null);
    setBorrowBook(null);
    setAdminAddBookOpen(false);
    setMobileSidebarOpen(false);
    setToastMessage(null);
    setAuthSession(null);
    setShowLoginView(Boolean(notice));
    setCurrentAccount(null);
    setAccounts([]);
    setMembers([]);
    setLoans([]);
    setFines([]);
    setAdminInviteCode(undefined);
    setVerificationTicket(undefined);
    setIsEphemeralServerless(false);
    serverVersionRef.current = 0;
    currentAccountIdRef.current = null;
    recoveringSessionRef.current = false;
    if (notice) {
      setLoginNotice(notice);
    }
  }, []);

  const applyServerSnapshot = useCallback((snapshot: ServerStateSnapshot) => {
    serverVersionRef.current = snapshot.version;
    currentAccountIdRef.current = snapshot.currentAccount.id;
    setCurrentAccount(snapshot.currentAccount);
    setAccounts(snapshot.accounts);
    setBooks(snapshot.books);
    setLoans(snapshot.loans);
    setFines(snapshot.fines);
    setLibraryPolicy(snapshot.libraryPolicy);
    setAppPreferences(snapshot.appPreferences);
    setIsEphemeralServerless(Boolean(snapshot.isEphemeralServerless));

    setAuthSession((prev) => ({
      role: snapshot.role,
      username: snapshot.currentAccount.username,
      loggedInAt: prev?.loggedInAt ?? new Date().toISOString(),
    }));

    if (snapshot.role === 'admin') {
      if (snapshot.members) setMembers(snapshot.members);
      if (snapshot.adminProfile) setAdminProfile(snapshot.adminProfile);
      setAdminInviteCode(snapshot.adminInviteCode);
      setVerificationTicket(undefined);
    } else {
      setAdminInviteCode(undefined);
      setVerificationTicket(snapshot.verificationTicket);
      if (snapshot.registrationTicket) {
        saveMemberRecoveryTicket(
          snapshot.currentAccount.id,
          snapshot.registrationTicket
        );
      }
      if (snapshot.userProfile) setUserProfile(snapshot.userProfile);
      if (snapshot.userNotifications)
        setUserNotifications(snapshot.userNotifications);
      if (snapshot.bookmarks) setBookmarkedIds(snapshot.bookmarks);
      if (snapshot.progressMap) setProgressMap(snapshot.progressMap);
      if (snapshot.readingHistory) setReadingHistory(snapshot.readingHistory);
      if (snapshot.readerSettings) setReaderSettings(snapshot.readerSettings);
    }
  }, []);

  const handleSessionUnauthorized = useCallback(
    async (err: ApiError): Promise<boolean> => {
      const activeId = currentAccountIdRef.current;
      if (err.code === 'ACCOUNT_NOT_SYNCED' && activeId) {
        const ticket = getMemberRecoveryTicket(activeId);
        const token = getAuthToken();
        if (ticket && token && !recoveringSessionRef.current) {
          recoveringSessionRef.current = true;
          try {
            const recovered = await apiRecoverFromTicket(ticket);
            applyServerSnapshot(recovered);
            return true;
          } catch (recErr) {
            if (
              recErr instanceof ApiError &&
              recErr.code === 'ACCOUNT_DELETED'
            ) {
              removeMemberRecoveryTicket(activeId);
            }
          } finally {
            recoveringSessionRef.current = false;
          }
        }
      } else if (err.code === 'ACCOUNT_DELETED' && activeId) {
        removeMemberRecoveryTicket(activeId);
      }
      clearClientSession(err.message);
      return false;
    },
    [applyServerSnapshot, clearClientSession]
  );

  const handleApiError = useCallback(
    (err: unknown, fallbackMessage?: string) => {
      if (err instanceof ApiError && err.status === 401) {
        void handleSessionUnauthorized(err);
        return;
      }
      showToast(
        err instanceof Error
          ? err.message
          : (fallbackMessage ?? 'Terjadi kendala saat menyinkronkan data.')
      );
    },
    [handleSessionUnauthorized, showToast]
  );

  // Fetch public guest catalog when unauthenticated & restore session on initial load
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [publicData, restored] = await Promise.all([
          apiFetchPublicCatalog().catch(() => null),
          apiRestoreSession().catch(() => ({ authenticated: false } as const)),
        ]);
        if (!active) return;

        if (publicData) {
          setBooks(publicData.books);
          setLibraryPolicy(publicData.libraryPolicy);
        }

        if (
          'authenticated' in restored &&
          restored.authenticated &&
          restored.token &&
          restored.currentAccount
        ) {
          setAuthToken(restored.token);
          applyServerSnapshot(restored as ServerStateSnapshot);
        } else if (
          'code' in restored &&
          restored.code === 'ACCOUNT_NOT_SYNCED' &&
          restored.accountId
        ) {
          const ticket = getMemberRecoveryTicket(restored.accountId);
          if (ticket) {
            try {
              const recovered = await apiRecoverFromTicket(ticket);
              if (!active) return;
              applyServerSnapshot(recovered);
            } catch (recErr) {
              if (
                active &&
                recErr instanceof ApiError &&
                recErr.code === 'ACCOUNT_DELETED'
              ) {
                removeMemberRecoveryTicket(restored.accountId);
                setLoginNotice(
                  'Akun Anda telah dihapus dan tidak lagi aktif.'
                );
              }
            }
          }
        } else if ('code' in restored && restored.code === 'ACCOUNT_DELETED') {
          if (restored.accountId) {
            removeMemberRecoveryTicket(restored.accountId);
          }
          setLoginNotice('Akun Anda telah dihapus dan tidak lagi aktif.');
        }
      } catch {
        // Ignore network check error during initial session probe
      } finally {
        if (active) setBootingSession(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [applyServerSnapshot]);

  // Keep guest portal catalog fresh when returning to Guest Mode
  useEffect(() => {
    if (authSession) return;
    apiFetchPublicCatalog()
      .then((res) => {
        setBooks(res.books);
        setLibraryPolicy(res.libraryPolicy);
      })
      .catch(() => undefined);
  }, [authSession]);

  // Apply language, theme, and root font size for the active account only
  useEffect(() => {
    document.documentElement.setAttribute(
      'data-app-theme',
      appPreferences.theme
    );
    document.documentElement.lang = appPreferences.language;
    const fontSizePx =
      appPreferences.fontSize === 'kecil'
        ? '14px'
        : appPreferences.fontSize === 'besar'
          ? '18px'
          : '16px';
    document.documentElement.style.fontSize = fontSizePx;
  }, [appPreferences]);

  const refreshFromServer = useCallback(async () => {
    try {
      const snapshot = await apiFetchState();
      applyServerSnapshot(snapshot);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        await handleSessionUnauthorized(err);
      }
    }
  }, [applyServerSnapshot, handleSessionUnauthorized]);

  // Real-time cross-device sync (SSE + reliable lightweight version polling)
  useEffect(() => {
    if (!authSession) return;

    let cancelled = false;
    let eventSource: EventSource | null = null;
    const isVercelHost =
      typeof window !== 'undefined' &&
      window.location.hostname.endsWith('.vercel.app');

    if (!isVercelHost) {
      try {
        eventSource = new EventSource('/api/events', { withCredentials: true });
        eventSource.addEventListener('sync', (evt) => {
          if (cancelled) return;
          try {
            const data = JSON.parse((evt as MessageEvent).data) as {
              version?: number;
            };
            if (
              typeof data.version === 'number' &&
              data.version !== serverVersionRef.current
            ) {
              void refreshFromServer();
            }
          } catch {
            void refreshFromServer();
          }
        });
      } catch {
        // Fallback to polling below
      }
    }

    const pollTimer = window.setInterval(async () => {
      if (cancelled || document.visibilityState === 'hidden') return;
      try {
        const { version } = await apiFetchSyncVersion();
        if (!cancelled && version !== serverVersionRef.current) {
          await refreshFromServer();
        }
      } catch (err) {
        if (!cancelled && err instanceof ApiError && err.status === 401) {
          await handleSessionUnauthorized(err);
        }
      }
    }, 3000);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void refreshFromServer();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      cancelled = true;
      eventSource?.close();
      window.clearInterval(pollTimer);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [authSession, handleSessionUnauthorized, refreshFromServer]);

  const isEn = appPreferences.language === 'en';

  // Derived data for current user
  const userLoans = useMemo(() => loans, [loans]);
  const userFines = useMemo(() => fines, [fines]);

  const unpaidUserFineTotal = useMemo(
    () =>
      userFines
        .filter((f) => f.status === 'belum_lunas')
        .reduce((sum, f) => sum + f.amount, 0),
    [userFines]
  );

  const mostRecentProgress = useMemo(() => {
    const entries = Object.values(progressMap);
    if (entries.length === 0) return undefined;
    return entries.sort((a, b) => b.lastReadAt.localeCompare(a.lastReadAt))[0];
  }, [progressMap]);

  const activeRecentBook = useMemo(() => {
    if (!mostRecentProgress) return undefined;
    return books.find((b) => b.id === mostRecentProgress.bookId);
  }, [mostRecentProgress, books]);

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = books.filter((book) => {
      if (selectedCategory !== 'Semua' && book.category !== selectedCategory) {
        return false;
      }
      if (!query) return true;
      return (
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.category.toLowerCase().includes(query) ||
        book.synopsis.toLowerCase().includes(query)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'judul') return a.title.localeCompare(b.title, 'id');
      if (sortBy === 'populer') return b.readCount - a.readCount;
      return b.year - a.year;
    });
  }, [books, searchQuery, selectedCategory, sortBy]);

  const pendingMembers = useMemo(
    () =>
      members
        .filter((m) => m.status === 'menunggu_konfirmasi')
        .sort((a, b) => {
          const timeA =
            a.verificationRequestedAt ?? a.registeredAt ?? a.joinedAt;
          const timeB =
            b.verificationRequestedAt ?? b.registeredAt ?? b.joinedAt;
          return timeB.localeCompare(timeA);
        }),
    [members]
  );

  // Auth Handlers
  const handleAuthSuccess = (
    res: AuthSuccessResponse,
    rememberMe: boolean,
    identifier: string
  ) => {
    setLoginNotice(null);
    setShowLoginView(false);
    setGuestDetailBook(null);
    setGuestReaderState(null);
    const nextRemember = rememberMe ? identifier : '';
    setRememberedIdentifier(nextRemember);
    writeRememberedId(nextRemember);

    applyServerSnapshot(res);

    const accountLangEn = res.appPreferences.language === 'en';
    if (res.role === 'admin') {
      setAdminTab('ringkasan');
      showToast(
        res.isNewRegistration
          ? accountLangEn
            ? `Admin account activated! Welcome on duty, ${res.adminProfile?.name ?? res.currentAccount.name}.`
            : `Akun admin berhasil terdaftar & aktif! Selamat bertugas, ${res.adminProfile?.name ?? res.currentAccount.name}.`
          : accountLangEn
            ? `Welcome back on duty, ${res.adminProfile?.name ?? res.currentAccount.name}.`
            : `Selamat bertugas, ${res.adminProfile?.name ?? res.currentAccount.name}.`
      );
    } else {
      setUserTab('katalog');
      const status = res.userProfile?.status ?? 'aktif';
      if (res.isNewRegistration) {
        showToast(
          accountLangEn
            ? 'Registration complete! Your account is awaiting admin confirmation before borrowing books.'
            : 'Pendaftaran berhasil! Akun Anda menunggu konfirmasi admin sebelum dapat meminjam buku.'
        );
      } else if (status === 'menunggu_konfirmasi') {
        showToast(
          accountLangEn
            ? `Welcome, ${res.currentAccount.name}. Your account is awaiting admin activation.`
            : `Selamat datang, ${res.currentAccount.name}. Akun Anda masih menunggu konfirmasi admin.`
        );
      } else {
        showToast(
          accountLangEn
            ? `Welcome back, ${res.currentAccount.name}.`
            : `Selamat datang kembali, ${res.currentAccount.name}.`
        );
      }
    }
  };

  const handleLogout = async () => {
    await apiLogout().catch(() => undefined);
    clearClientSession();
    setShowLoginView(false);
  };

  // Reading & History Helpers
  const buildNextReadingLog = (
    prev: ReadingHistoryLog[],
    book: Book,
    chapterIndex: number
  ): ReadingHistoryLog[] => {
    const chapter = book.chapters[chapterIndex] ?? book.chapters[0];
    if (!chapter) return prev;
    const nowIso = new Date().toISOString();
    const latest = prev[0];
    if (
      latest &&
      latest.bookId === book.id &&
      latest.chapterNumber === chapter.number
    ) {
      return [{ ...latest, readAt: nowIso }, ...prev.slice(1)];
    }
    const nextLog: ReadingHistoryLog = {
      id: `rh-${Date.now()}`,
      bookId: book.id,
      chapterNumber: chapter.number,
      chapterTitle: chapter.title,
      readAt: nowIso,
      durationMinutes: chapter.readingTimeMinutes,
    };
    return [nextLog, ...prev].slice(0, 30);
  };

  const toggleBookmark = async (bookId: string) => {
    const nextBookmarks = bookmarkedIds.includes(bookId)
      ? bookmarkedIds.filter((id) => id !== bookId)
      : [...bookmarkedIds, bookId];
    setBookmarkedIds(nextBookmarks);
    try {
      const state = await apiSaveReadingState({ bookmarks: nextBookmarks });
      applyServerSnapshot(state);
    } catch (err) {
      handleApiError(err);
    }
  };

  const openBookInReader = (book: Book, chapterIndex?: number) => {
    const targetIndex =
      chapterIndex !== undefined
        ? chapterIndex
        : (progressMap[book.id]?.chapterIndex ?? 0);

    setDetailBook(null);
    setReaderState({ book, chapterIndex: targetIndex });

    if (userNotifications.autoSaveProgress) {
      const nextProgress: Record<string, ReadingProgress> = {
        ...progressMap,
        [book.id]: {
          bookId: book.id,
          chapterIndex: targetIndex,
          lastReadAt: new Date().toISOString(),
          completedChapters: progressMap[book.id]?.completedChapters ?? [],
        },
      };
      const nextHistory = buildNextReadingLog(readingHistory, book, targetIndex);
      setProgressMap(nextProgress);
      setReadingHistory(nextHistory);
      void apiSaveReadingState({
        progressMap: nextProgress,
        readingHistory: nextHistory,
      })
        .then(applyServerSnapshot)
        .catch(() => undefined);
    }
  };

  const handleChangeReaderChapter = (nextIndex: number) => {
    if (!readerState) return;
    const { book } = readerState;
    setReaderState({ book, chapterIndex: nextIndex });
    if (userNotifications.autoSaveProgress) {
      const nextProgress: Record<string, ReadingProgress> = {
        ...progressMap,
        [book.id]: {
          bookId: book.id,
          chapterIndex: nextIndex,
          lastReadAt: new Date().toISOString(),
          completedChapters: progressMap[book.id]?.completedChapters ?? [],
        },
      };
      const nextHistory = buildNextReadingLog(readingHistory, book, nextIndex);
      setProgressMap(nextProgress);
      setReadingHistory(nextHistory);
      void apiSaveReadingState({
        progressMap: nextProgress,
        readingHistory: nextHistory,
      })
        .then(applyServerSnapshot)
        .catch(() => undefined);
    }
  };

  const handleMarkChapterComplete = (chapterId: string) => {
    if (!readerState) return;
    const bookId = readerState.book.id;
    const existing = progressMap[bookId] ?? {
      bookId,
      chapterIndex: readerState.chapterIndex,
      lastReadAt: new Date().toISOString(),
      completedChapters: [],
    };
    const done = existing.completedChapters.includes(chapterId);
    const nextProgress: Record<string, ReadingProgress> = {
      ...progressMap,
      [bookId]: {
        ...existing,
        lastReadAt: new Date().toISOString(),
        completedChapters: done
          ? existing.completedChapters
          : [...existing.completedChapters, chapterId],
      },
    };
    setProgressMap(nextProgress);
    void apiSaveReadingState({ progressMap: nextProgress })
      .then(applyServerSnapshot)
      .catch(() => undefined);
  };

  // Loan & Fine Handlers
  const handleConfirmBorrow = async (
    book: Book,
    durationDays: number,
    notes: string
  ) => {
    try {
      const { loan, state } = await apiBorrowBook({
        bookId: book.id,
        durationDays,
        notes,
      });
      applyServerSnapshot(state);
      setBorrowBook(null);
      showToast(
        loan.status === 'dipinjam'
          ? isEn
            ? `Successfully borrowed "${book.title}" until ${loan.dueDate}.`
            : `Berhasil meminjam "${book.title}" hingga ${loan.dueDate}.`
          : isEn
            ? `Borrow request for "${book.title}" sent to Admin.`
            : `Permohonan pinjam "${book.title}" dikirim ke Admin.`
      );
    } catch (err) {
      setBorrowBook(null);
      handleApiError(err);
    }
  };

  const handleCreateManualLoanAdmin = async (
    memberId: string,
    bookId: string,
    durationDays: number,
    notes: string
  ) => {
    const member = members.find((m) => m.id === memberId);
    const book = books.find((b) => b.id === bookId);
    try {
      const state = await apiAdminCreateLoan({
        memberId,
        bookId,
        durationDays,
        notes,
      });
      applyServerSnapshot(state);
      showToast(
        isEn
          ? `Loan of "${book?.title ?? bookId}" for ${member?.name ?? memberId} recorded.`
          : `Peminjaman "${book?.title ?? bookId}" untuk ${member?.name ?? memberId} berhasil dicatat.`
      );
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleExtendLoan = async (loanId: string) => {
    try {
      const state =
        authSession?.role === 'admin'
          ? await apiAdminExtendLoan(loanId)
          : await apiExtendLoan(loanId);
      applyServerSnapshot(state);
      showToast(
        isEn
          ? 'Loan period extended by 7 days.'
          : 'Masa peminjaman diperpanjang 7 hari.'
      );
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleReturnLoan = async (loanId: string) => {
    try {
      const state =
        authSession?.role === 'admin'
          ? await apiAdminReturnLoan(loanId)
          : await apiReturnLoan(loanId);
      applyServerSnapshot(state);
      showToast(
        isEn
          ? 'Book successfully returned to the library collection.'
          : 'Buku berhasil dikembalikan ke koleksi perpustakaan.'
      );
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleApproveLoan = async (loanId: string) => {
    try {
      const state = await apiAdminApproveLoan(loanId);
      applyServerSnapshot(state);
      showToast(
        isEn
          ? 'Loan approved and marked as active.'
          : 'Peminjaman disetujui dan berstatus aktif.'
      );
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleSimulateOverdue = async (loanId: string) => {
    try {
      const state = await apiAdminOverdueLoan(loanId);
      applyServerSnapshot(state);
      showToast(
        isEn
          ? 'Overdue status recorded & fine bill issued.'
          : 'Status keterlambatan dicatat & tagihan denda diterbitkan.'
      );
    } catch (err) {
      handleApiError(err);
    }
  };

  const handlePayFine = async (fineId: string, paymentMethod: string) => {
    try {
      const state = await apiPayFine(fineId, paymentMethod);
      applyServerSnapshot(state);
      showToast(
        isEn
          ? `Fine payment via ${paymentMethod} succeeded.`
          : `Pembayaran denda melalui ${paymentMethod} berhasil.`
      );
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleMarkFinePaidAdmin = async (fineId: string) => {
    try {
      const state = await apiAdminMarkFinePaid(fineId);
      applyServerSnapshot(state);
      showToast(
        isEn ? 'Fine bill marked as paid.' : 'Tagihan denda ditandai lunas.'
      );
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleWaiveFineAdmin = async (fineId: string) => {
    try {
      const state = await apiAdminWaiveFine(fineId);
      applyServerSnapshot(state);
      showToast(isEn ? 'Fine bill waived.' : 'Tagihan denda dibebaskan.');
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleSetMemberStatusAdmin = async (
    memberId: string,
    nextStatus: MemberStatus
  ): Promise<string | undefined> => {
    const targetMember = members.find((m) => m.id === memberId);
    try {
      const state = await apiAdminSetMemberStatus(memberId, nextStatus);
      applyServerSnapshot(state);
      const nameLabel = targetMember?.name ?? '';
      if (nextStatus === 'aktif') {
        showToast(
          isEn
            ? `Member account${nameLabel ? ` "${nameLabel}"` : ''} activated. Borrowing is now enabled.`
            : `Akun anggota${nameLabel ? ` "${nameLabel}"` : ''} diaktifkan. Fitur peminjaman kini terbuka.`
        );
      } else {
        showToast(
          isEn
            ? `Member account${nameLabel ? ` "${nameLabel}"` : ''} suspended.`
            : `Akun anggota${nameLabel ? ` "${nameLabel}"` : ''} ditangguhkan.`
        );
      }
      return state.activationCode;
    } catch (err) {
      handleApiError(err);
      return undefined;
    }
  };

  const handleImportMemberTicketAdmin = async (
    ticket: string
  ): Promise<string | undefined> => {
    const res = await apiAdminImportMemberTicket(ticket, true);
    applyServerSnapshot(res.state);
    showToast(
      isEn
        ? `Member "${res.importedMember.name}" confirmed & activated.`
        : `Anggota "${res.importedMember.name}" berhasil dikonfirmasi & diaktifkan.`
    );
    return res.activationCode;
  };

  const handleDeleteMemberAdmin = async (memberId: string) => {
    try {
      const res = await apiAdminDeleteMember(memberId);
      applyServerSnapshot(res.state);
      showToast(
        isEn
          ? `Member${res.removedName ? ` "${res.removedName}"` : ''} has been permanently deleted.`
          : `Anggota${res.removedName ? ` "${res.removedName}"` : ''} berhasil dihapus secara permanen.`
      );
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleResendVerification = async () => {
    try {
      const state = await apiResendVerification();
      applyServerSnapshot(state);
      showToast(
        isEn
          ? 'Verification resend request has been sent to the admin.'
          : 'Permintaan ulang verifikasi telah dikirim ke admin.'
      );
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleApplyActivationCode = async (code: string) => {
    const state = await apiUserApplyActivation(code);
    applyServerSnapshot(state);
    showToast(
      isEn
        ? 'Account activated! Book borrowing is now unlocked.'
        : 'Akun aktif! Fitur peminjaman buku kini sudah terbuka.'
    );
  };

  const handleAddMemberAdmin = async (name: string, email: string) => {
    try {
      const state = await apiAdminAddMember(name, email);
      applyServerSnapshot(state);
      showToast(
        isEn
          ? `New member "${name}" successfully registered.`
          : `Anggota baru "${name}" berhasil didaftarkan.`
      );
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleUpdateAccountCredentials = async ({
    newUsername,
    newPassword,
  }: {
    newUsername: string;
    newPassword?: string;
  }) => {
    const res = await apiUpdateAccountCredentials({ newUsername, newPassword });
    applyServerSnapshot(res);
    if (rememberedIdentifier) {
      setRememberedIdentifier(newUsername);
      writeRememberedId(newUsername);
    }
    showToast(
      isEn
        ? 'Account username & password updated successfully.'
        : 'Username & kata sandi akun berhasil diperbarui.'
    );
  };

  const handleDeleteMyAccount = async (password: string) => {
    const activeId = currentAccount?.id;
    await apiDeleteMyAccount(password);
    if (activeId) {
      removeMemberRecoveryTicket(activeId);
    }
    setRememberedIdentifier('');
    writeRememberedId('');
    clearClientSession(
      isEn
        ? 'Your account has been permanently deleted.'
        : 'Akun Anda telah dihapus secara permanen.'
    );
  };

  const handleResetAllData = async () => {
    try {
      const state = await apiAdminResetData();
      applyServerSnapshot(state);
      showToast(
        isEn
          ? 'All library data has been restored to defaults.'
          : 'Seluruh data perpustakaan dikembalikan ke kondisi awal.'
      );
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleTopPrimaryAction = () => {
    if (!authSession) return;
    if (authSession.role === 'user') {
      if (activeRecentBook && mostRecentProgress) {
        openBookInReader(activeRecentBook, mostRecentProgress.chapterIndex);
      } else if (books[0]) {
        openBookInReader(books[0], 0);
      }
    } else {
      setAdminTab('buku');
      setAdminAddBookOpen(true);
    }
  };

  const handleChangeAuthenticatedLanguage = async (nextLang: AppLanguage) => {
    const nextPrefs: AppPreferences = {
      ...appPreferences,
      language: nextLang,
    };
    setAppPreferences(nextPrefs);
    handleChangeGuestLanguage(nextLang);
    try {
      const state =
        authSession?.role === 'admin'
          ? await apiAdminSaveSettings({ appPreferences: nextPrefs })
          : await apiSaveUserPreferences({ appPreferences: nextPrefs });
      applyServerSnapshot(state);
    } catch (err) {
      handleApiError(err);
    }
  };

  if (bootingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF9FA] text-[#2D2226] p-6">
        <div className="text-center space-y-2">
          <p className="font-serif text-2xl font-semibold">Pustaka Nirmala</p>
          <p className="text-xs text-[#8C767F]">
            {guestLanguage === 'en'
              ? 'Connecting library catalog...'
              : 'Menghubungkan data perpustakaan...'}
          </p>
        </div>
      </div>
    );
  }

  if (!authSession) {
    if (showLoginView) {
      return (
        <LoginView
          language={guestLanguage}
          onChangeLanguage={handleChangeGuestLanguage}
          rememberedIdentifier={rememberedIdentifier}
          noticeMessage={loginNotice}
          onAuthSuccess={handleAuthSuccess}
          onBackToGuest={() => setShowLoginView(false)}
        />
      );
    }

    return (
      <>
        <GuestLibraryPortal
          language={guestLanguage}
          onChangeLanguage={handleChangeGuestLanguage}
          books={books}
          libraryName={libraryPolicy.libraryName}
          supportEmail={libraryPolicy.supportEmail}
          onOpenLogin={() => setShowLoginView(true)}
          onReadBook={(book, chapterIndex) => {
            setGuestDetailBook(null);
            setGuestReaderState({ book, chapterIndex: chapterIndex ?? 0 });
          }}
          onInspectBook={(book) => setGuestDetailBook(book)}
        />

        <BookDetailModal
          language={guestLanguage}
          book={guestDetailBook}
          isBookmarked={false}
          isBorrowedByUser={false}
          guestMode
          onClose={() => setGuestDetailBook(null)}
          onToggleBookmark={() => undefined}
          onBorrowBook={() => setShowLoginView(true)}
          onReadChapter={(book, idx) => {
            setGuestDetailBook(null);
            setGuestReaderState({ book, chapterIndex: idx ?? 0 });
          }}
        />

        {guestReaderState && (
          <BookReader
            language={guestLanguage}
            book={guestReaderState.book}
            chapterIndex={guestReaderState.chapterIndex}
            isBookmarked={false}
            settings={guestReaderSettings}
            completedChapters={[]}
            guestMode
            onClose={() => setGuestReaderState(null)}
            onChangeChapter={(idx) =>
              setGuestReaderState((prev) =>
                prev ? { ...prev, chapterIndex: idx } : null
              )
            }
            onMarkChapterComplete={() => undefined}
            onToggleBookmark={() => undefined}
            onUpdateSettings={setGuestReaderSettings}
          />
        )}
      </>
    );
  }

  const role = authSession.role;
  const activeBorrowedBookIds = userLoans
    .filter((l) => l.status !== 'dikembalikan')
    .map((l) => l.bookId);

  return (
    <div className="min-h-screen flex bg-[#FDF9FA] text-[#2D2226]">
      <Sidebar
        language={appPreferences.language}
        role={role}
        userTab={userTab}
        adminTab={adminTab}
        userProfile={userProfile}
        adminProfile={adminProfile}
        activeUserLoansCount={
          userLoans.filter((l) => l.status !== 'dikembalikan').length
        }
        unpaidUserFinesCount={
          userFines.filter((f) => f.status === 'belum_lunas').length
        }
        savedBooksCount={bookmarkedIds.length}
        historyCount={readingHistory.length}
        pendingAdminLoansCount={
          loans.filter(
            (l) => l.status === 'menunggu' || l.status === 'terlambat'
          ).length
        }
        unpaidAdminFinesCount={
          fines.filter((f) => f.status === 'belum_lunas').length
        }
        pendingAdminMembersCount={pendingMembers.length}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onSelectUserTab={setUserTab}
        onSelectAdminTab={setAdminTab}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopHeader
          language={appPreferences.language}
          role={role}
          userTab={userTab}
          adminTab={adminTab}
          hasActiveReading={Boolean(activeRecentBook)}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
          onPrimaryAction={handleTopPrimaryAction}
          onChangeLanguage={handleChangeAuthenticatedLanguage}
          onLogout={handleLogout}
        />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {role === 'user' ? (
            <>
              {userTab === 'katalog' && (
                <UserCatalogView
                  language={appPreferences.language}
                  books={filteredBooks}
                  allBooksCount={books.length}
                  userProfile={userProfile}
                  activeLoans={userLoans}
                  unpaidFineTotal={unpaidUserFineTotal}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                  bookmarkedIds={bookmarkedIds}
                  progressMap={progressMap}
                  onToggleBookmark={toggleBookmark}
                  onSelectDetail={(b) => setDetailBook(b)}
                  onReadBook={(b) => openBookInReader(b)}
                  onBorrowBook={(b) => setBorrowBook(b)}
                  onNavigateLoans={() => setUserTab('peminjaman')}
                  onNavigateFines={() => setUserTab('denda')}
                  verificationTicket={verificationTicket}
                  isEphemeralServerless={isEphemeralServerless}
                  onResendVerification={handleResendVerification}
                  onApplyActivationCode={handleApplyActivationCode}
                />
              )}

              {userTab === 'peminjaman' && (
                <UserLoansView
                  language={appPreferences.language}
                  accountStatus={userProfile.status}
                  verificationRequestedAt={
                    userProfile.verificationRequestedAt ??
                    userProfile.registeredAt
                  }
                  joinedAt={userProfile.joinedAt}
                  verificationResendCount={userProfile.verificationResendCount}
                  loans={userLoans}
                  books={books}
                  policy={libraryPolicy}
                  onExtendLoan={handleExtendLoan}
                  onReturnLoan={handleReturnLoan}
                  onReadBook={(b) => openBookInReader(b)}
                  onBrowseCatalog={() => setUserTab('katalog')}
                  verificationTicket={verificationTicket}
                  isEphemeralServerless={isEphemeralServerless}
                  onResendVerification={handleResendVerification}
                  onApplyActivationCode={handleApplyActivationCode}
                />
              )}

              {userTab === 'denda' && (
                <UserFinesView
                  language={appPreferences.language}
                  fines={userFines}
                  books={books}
                  policy={libraryPolicy}
                  onPayFine={handlePayFine}
                />
              )}

              {userTab === 'rak' && (
                <UserShelfView
                  language={appPreferences.language}
                  books={books}
                  bookmarkedIds={bookmarkedIds}
                  progressMap={progressMap}
                  onReadBook={openBookInReader}
                  onRemoveBookmark={toggleBookmark}
                  onBrowseCatalog={() => setUserTab('katalog')}
                />
              )}

              {userTab === 'historis' && (
                <UserHistoryView
                  language={appPreferences.language}
                  books={books}
                  progressMap={progressMap}
                  historyLogs={readingHistory}
                  onReadBook={openBookInReader}
                  onClearHistory={async () => {
                    setReadingHistory([]);
                    try {
                      const state = await apiSaveReadingState({
                        readingHistory: [],
                      });
                      applyServerSnapshot(state);
                      showToast(
                        isEn
                          ? 'Reading session history log has been cleared.'
                          : 'Log historis sesi membaca telah dibersihkan.'
                      );
                    } catch (err) {
                      handleApiError(err);
                    }
                  }}
                  onBrowseCatalog={() => setUserTab('katalog')}
                />
              )}

              {userTab === 'profil' && (
                <UserProfileView
                  language={appPreferences.language}
                  profile={userProfile}
                  totalLoansCount={userLoans.length}
                  booksReadCount={Object.keys(progressMap).length}
                  allAccounts={accounts}
                  onSaveProfile={async (next) => {
                    try {
                      const state = await apiSaveUserProfile(next);
                      applyServerSnapshot(state);
                      showToast(
                        isEn
                          ? 'Member profile updated successfully.'
                          : 'Profil anggota berhasil diperbarui.'
                      );
                    } catch (err) {
                      handleApiError(err);
                    }
                  }}
                  onUpdateCredentials={handleUpdateAccountCredentials}
                  onDeleteMyAccount={handleDeleteMyAccount}
                  onNotify={showToast}
                  onResendVerification={handleResendVerification}
                />
              )}

              {userTab === 'pengaturan' && (
                <UserSettingsView
                  appPreferences={appPreferences}
                  readerSettings={readerSettings}
                  notifications={userNotifications}
                  profile={userProfile}
                  allAccounts={accounts}
                  onSavePreferences={async (
                    nextAppPrefs,
                    nextReader,
                    nextNotifs
                  ) => {
                    try {
                      const state = await apiSaveUserPreferences({
                        appPreferences: nextAppPrefs,
                        readerSettings: nextReader,
                        notifications: nextNotifs,
                      });
                      applyServerSnapshot(state);
                      showToast(
                        nextAppPrefs.language === 'en'
                          ? 'Your account language, theme, font, and reader settings have been saved.'
                          : 'Pengaturan bahasa, tema, font, dan ruang baca akun Anda disimpan.'
                      );
                    } catch (err) {
                      handleApiError(err);
                    }
                  }}
                  onUpdateCredentials={handleUpdateAccountCredentials}
                  onDeleteMyAccount={handleDeleteMyAccount}
                  onNotify={showToast}
                />
              )}
            </>
          ) : (
            <>
              {pendingMembers.length > 0 && adminTab !== 'anggota' && (
                <div
                  role="status"
                  className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 rounded-2xl bg-[#FDF6ED] border border-[#F0D6B8] text-[#7A430F]"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <UserCheck className="w-5 h-5 text-[#9A5513] shrink-0 mt-0.5 sm:mt-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#2D2226]">
                        {isEn
                          ? `${pendingMembers.length} New Member ${pendingMembers.length === 1 ? 'Confirmation' : 'Confirmations'} Waiting`
                          : `${pendingMembers.length} Permintaan Konfirmasi Anggota Baru`}
                      </p>
                      <p className="text-xs text-[#6E5A62] truncate">
                        {isEn ? 'Latest:' : 'Terbaru:'} {pendingMembers[0].name}{' '}
                        {pendingMembers[0].username
                          ? `(@${pendingMembers[0].username})`
                          : ''}{' '}
                        · {pendingMembers[0].email}
                        {(pendingMembers[0].verificationResendCount ?? 0) > 0
                          ? isEn
                            ? ` · Resent ${pendingMembers[0].verificationResendCount}x`
                            : ` · Minta Ulang ${pendingMembers[0].verificationResendCount}x`
                          : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        handleSetMemberStatusAdmin(pendingMembers[0].id, 'aktif')
                      }
                      className="px-3.5 py-2 text-xs font-semibold text-[#FFFFFF] bg-[#B5536E] hover:bg-[#9E435C] rounded-xl cursor-pointer whitespace-nowrap"
                    >
                      {isEn
                        ? `Activate ${pendingMembers[0].name.split(' ')[0]}`
                        : `Aktifkan ${pendingMembers[0].name.split(' ')[0]}`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminTab('anggota')}
                      className="px-3.5 py-2 text-xs font-medium text-[#7D3148] bg-[#FFFFFF] hover:bg-[#FAF2F4] border border-[#EEDCE2] rounded-xl cursor-pointer whitespace-nowrap"
                    >
                      {isEn ? 'Review Queue' : 'Lihat Daftar'}
                    </button>
                  </div>
                </div>
              )}

              {adminTab === 'ringkasan' && (
                <AdminDashboardView
                  language={appPreferences.language}
                  books={books}
                  loans={loans}
                  fines={fines}
                  membersCount={members.length}
                  pendingMembers={pendingMembers}
                  onNavigateTab={setAdminTab}
                  onQuickAddBook={() => {
                    setAdminTab('buku');
                    setAdminAddBookOpen(true);
                  }}
                  onApproveLoan={handleApproveLoan}
                  onReturnLoan={handleReturnLoan}
                  onActivateMember={(memberId) =>
                    handleSetMemberStatusAdmin(memberId, 'aktif')
                  }
                />
              )}

              {adminTab === 'buku' && (
                <AdminBooksView
                  language={appPreferences.language}
                  books={books}
                  addModalOpen={adminAddBookOpen}
                  onOpenAddModal={() => setAdminAddBookOpen(true)}
                  onCloseAddModal={() => setAdminAddBookOpen(false)}
                  onAddBook={async (newBook) => {
                    try {
                      const state = await apiAdminAddBook(newBook);
                      applyServerSnapshot(state);
                      showToast(
                        isEn
                          ? `Book "${newBook.title}" added to collection.`
                          : `Buku "${newBook.title}" ditambahkan ke koleksi.`
                      );
                    } catch (err) {
                      handleApiError(err);
                    }
                  }}
                  onUpdateBook={async (updated) => {
                    try {
                      const state = await apiAdminUpdateBook(updated);
                      applyServerSnapshot(state);
                      showToast(
                        isEn
                          ? `"${updated.title}" updated successfully.`
                          : `Data "${updated.title}" berhasil diperbarui.`
                      );
                    } catch (err) {
                      handleApiError(err);
                    }
                  }}
                  onDeleteBook={async (bookId) => {
                    try {
                      const state = await apiAdminDeleteBook(bookId);
                      applyServerSnapshot(state);
                      showToast(
                        isEn
                          ? 'Book collection item removed successfully.'
                          : 'Koleksi buku berhasil dihapus.'
                      );
                    } catch (err) {
                      handleApiError(err);
                    }
                  }}
                />
              )}

              {adminTab === 'peminjaman' && (
                <AdminLoansView
                  language={appPreferences.language}
                  loans={loans}
                  books={books}
                  members={members}
                  maxLoanDays={libraryPolicy.maxLoanDays}
                  onCreateManualLoan={handleCreateManualLoanAdmin}
                  onApproveLoan={handleApproveLoan}
                  onReturnLoan={handleReturnLoan}
                  onExtendLoan={handleExtendLoan}
                  onSimulateOverdue={handleSimulateOverdue}
                />
              )}

              {adminTab === 'denda' && (
                <AdminFinesView
                  language={appPreferences.language}
                  fines={fines}
                  books={books}
                  onMarkFinePaid={handleMarkFinePaidAdmin}
                  onWaiveFine={handleWaiveFineAdmin}
                />
              )}

              {adminTab === 'anggota' && (
                <AdminMembersView
                  language={appPreferences.language}
                  members={members}
                  isEphemeralServerless={isEphemeralServerless}
                  onAddMember={handleAddMemberAdmin}
                  onActivateMember={(memberId) =>
                    handleSetMemberStatusAdmin(memberId, 'aktif')
                  }
                  onSuspendMember={(memberId) =>
                    handleSetMemberStatusAdmin(memberId, 'ditangguhkan')
                  }
                  onDeleteMember={handleDeleteMemberAdmin}
                  onImportMemberTicket={handleImportMemberTicketAdmin}
                  onRefreshSync={refreshFromServer}
                />
              )}

              {adminTab === 'profil' && (
                <AdminProfileView
                  language={appPreferences.language}
                  profile={adminProfile}
                  totalBooksCount={books.length}
                  totalLoansHandled={loans.length}
                  totalMembersCount={members.length}
                  allAccounts={accounts}
                  currentAccountId={currentAccount?.id ?? 'adm-rani-01'}
                  onSaveProfile={async (next) => {
                    try {
                      const state = await apiAdminSaveProfile(next);
                      applyServerSnapshot(state);
                      showToast(
                        isEn
                          ? 'Admin profile updated successfully.'
                          : 'Profil admin berhasil diperbarui.'
                      );
                    } catch (err) {
                      handleApiError(err);
                    }
                  }}
                  onUpdateCredentials={handleUpdateAccountCredentials}
                  onNotify={showToast}
                />
              )}

              {adminTab === 'pengaturan' && (
                <AdminSettingsView
                  appPreferences={appPreferences}
                  policy={libraryPolicy}
                  adminProfile={adminProfile}
                  adminInviteCode={adminInviteCode}
                  allAccounts={accounts}
                  currentAccountId={currentAccount?.id ?? 'adm-rani-01'}
                  onSaveSettings={async (nextPolicy, nextAppPrefs) => {
                    try {
                      const state = await apiAdminSaveSettings({
                        policy: nextPolicy,
                        appPreferences: nextAppPrefs,
                      });
                      applyServerSnapshot(state);
                      showToast(
                        nextAppPrefs.language === 'en'
                          ? 'Admin system, theme, language & font size settings saved.'
                          : 'Pengaturan sistem, tema, bahasa & ukuran font admin disimpan.'
                      );
                    } catch (err) {
                      handleApiError(err);
                    }
                  }}
                  onUpdateCredentials={handleUpdateAccountCredentials}
                  onRotateAdminInviteCode={async () => {
                    try {
                      const state = await apiAdminRotateInviteCode();
                      applyServerSnapshot(state);
                      showToast(
                        isEn
                          ? 'New admin invite token generated.'
                          : 'Token undangan admin baru berhasil dibuat.'
                      );
                    } catch (err) {
                      handleApiError(err);
                    }
                  }}
                  onNotify={showToast}
                  onResetAllData={handleResetAllData}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals & Reader */}
      <BookDetailModal
        language={appPreferences.language}
        accountStatus={userProfile.status}
        book={detailBook}
        isBookmarked={
          detailBook ? bookmarkedIds.includes(detailBook.id) : false
        }
        isBorrowedByUser={
          detailBook ? activeBorrowedBookIds.includes(detailBook.id) : false
        }
        progress={detailBook ? progressMap[detailBook.id] : undefined}
        onClose={() => setDetailBook(null)}
        onToggleBookmark={toggleBookmark}
        onBorrowBook={(b) => setBorrowBook(b)}
        onReadChapter={openBookInReader}
      />

      <BorrowModal
        language={appPreferences.language}
        book={borrowBook}
        policy={libraryPolicy}
        onClose={() => setBorrowBook(null)}
        onConfirmBorrow={handleConfirmBorrow}
      />

      {readerState && (
        <BookReader
          language={appPreferences.language}
          book={readerState.book}
          chapterIndex={readerState.chapterIndex}
          isBookmarked={bookmarkedIds.includes(readerState.book.id)}
          settings={readerSettings}
          completedChapters={
            progressMap[readerState.book.id]?.completedChapters ?? []
          }
          onClose={() => setReaderState(null)}
          onChangeChapter={handleChangeReaderChapter}
          onMarkChapterComplete={handleMarkChapterComplete}
          onToggleBookmark={() => toggleBookmark(readerState.book.id)}
          onUpdateSettings={(nextReader) => {
            setReaderSettings(nextReader);
            void apiSaveReadingState({ readerSettings: nextReader })
              .then(applyServerSnapshot)
              .catch(() => undefined);
          }}
        />
      )}

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 bg-[#2D2226] text-[#FDF9FA] text-sm rounded-xl shadow-lg max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-[#F3B5C6] shrink-0" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label={isEn ? 'Close notification' : 'Tutup notifikasi'}
            className="p-1 text-[#D7BFC7] hover:text-[#FFFFFF] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
