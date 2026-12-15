import type {
  AdminProfile,
  AdminTier,
  AppPreferences,
  AppRole,
  Book,
  FineRecord,
  LibraryPolicySettings,
  LoanRecord,
  MemberRecord,
  MemberStatus,
  PublicAccount,
  ReaderSettings,
  ReadingHistoryLog,
  ReadingProgress,
  UserNotificationSettings,
  UserProfile,
} from '../types/library.ts';

const AUTH_TOKEN_KEY = 'pn_auth_token_v1';
const TICKETS_STORAGE_KEY = 'pn_member_tickets_v1';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export interface ServerStateSnapshot {
  version: number;
  role: AppRole;
  cloudSyncMode?: 'kv' | 'blob' | 'ephemeral' | 'local';
  isEphemeralServerless?: boolean;
  currentAccount: PublicAccount;
  accounts: PublicAccount[];
  books: Book[];
  loans: LoanRecord[];
  fines: FineRecord[];
  members?: MemberRecord[];
  userProfile?: UserProfile;
  adminProfile?: AdminProfile;
  adminInviteCode?: string;
  registrationTicket?: string;
  verificationTicket?: string;
  userNotifications?: UserNotificationSettings;
  bookmarks?: string[];
  progressMap?: Record<string, ReadingProgress>;
  readingHistory?: ReadingHistoryLog[];
  readerSettings?: ReaderSettings;
  libraryPolicy: LibraryPolicySettings;
  appPreferences: AppPreferences;
}

export interface AuthSuccessResponse extends ServerStateSnapshot {
  token: string;
  isNewRegistration?: boolean;
}

export interface RestoreSessionResponse extends Partial<ServerStateSnapshot> {
  authenticated: boolean;
  token?: string;
  code?: string;
  accountId?: string;
}

export interface PublicCatalogResponse {
  version: number;
  books: Book[];
  libraryPolicy: LibraryPolicySettings;
}

export function getAuthToken(): string | null {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage quota/access errors
  }
}

function readTicketsMap(): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(TICKETS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveMemberRecoveryTicket(accountId: string, ticket: string): void {
  try {
    const map = readTicketsMap();
    map[accountId] = ticket;
    window.localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function getMemberRecoveryTicket(accountId: string): string | null {
  const map = readTicketsMap();
  return map[accountId] ?? null;
}

export function getAllMemberRecoveryTickets(): string[] {
  return Object.values(readTicketsMap());
}

export function removeMemberRecoveryTicket(accountId: string): void {
  try {
    const map = readTicketsMap();
    delete map[accountId];
    window.localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAuthToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = {};
    }
  }

  if (!res.ok) {
    const msg =
      typeof data.message === 'string'
        ? data.message
        : `Permintaan gagal (${res.status})`;
    const code = typeof data.code === 'string' ? data.code : undefined;
    throw new ApiError(msg, res.status, code);
  }

  return data as T;
}

export async function apiFetchPublicCatalog(): Promise<PublicCatalogResponse> {
  return requestJson<PublicCatalogResponse>('/api/public/catalog');
}

export async function apiRestoreSession(): Promise<RestoreSessionResponse> {
  return requestJson<RestoreSessionResponse>('/api/auth/session');
}

export async function apiRecoverFromTicket(
  ticket: string
): Promise<AuthSuccessResponse> {
  const res = await requestJson<AuthSuccessResponse>('/api/auth/recover-ticket', {
    method: 'POST',
    body: JSON.stringify({ ticket }),
  });
  setAuthToken(res.token);
  return res;
}

export async function apiLogin(
  identifier: string,
  password: string
): Promise<AuthSuccessResponse> {
  const res = await requestJson<AuthSuccessResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      identifier,
      password,
      recoveryTickets: getAllMemberRecoveryTickets(),
    }),
  });
  setAuthToken(res.token);
  return res;
}

export async function apiSignup(payload: {
  name: string;
  username: string;
  email: string;
  password: string;
}): Promise<AuthSuccessResponse> {
  const res = await requestJson<AuthSuccessResponse>('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAuthToken(res.token);
  return res;
}

export async function apiAdminCaptcha(): Promise<{
  question: string;
  captchaToken: string;
}> {
  return requestJson('/api/auth/admin-captcha');
}

export async function apiAdminSendOtp(email: string): Promise<{
  ok: boolean;
  otpToken: string;
  previewCode: string;
  email: string;
}> {
  return requestJson('/api/auth/admin-otp/send', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function apiAdminVerifyOtp(payload: {
  email: string;
  otp: string;
  otpToken: string;
}): Promise<{ ok: boolean; verifiedEmailToken: string; email: string }> {
  return requestJson('/api/auth/admin-otp/verify', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiAdminSignup(payload: {
  name: string;
  email: string;
  username: string;
  password: string;
  adminTier: AdminTier;
  inviteCode: string;
  captchaToken: string;
  captchaAnswer: string;
  verifiedEmailToken: string;
}): Promise<AuthSuccessResponse> {
  const res = await requestJson<AuthSuccessResponse>('/api/auth/admin-signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  setAuthToken(res.token);
  return res;
}

export async function apiForgotVerify(identifier: string): Promise<{
  username: string;
  resetToken: string;
}> {
  return requestJson('/api/auth/forgot/verify', {
    method: 'POST',
    body: JSON.stringify({ identifier }),
  });
}

export async function apiForgotReset(payload: {
  resetToken: string;
  newPassword: string;
}): Promise<{ ok: boolean; username: string }> {
  return requestJson('/api/auth/forgot/reset', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiLogout(): Promise<void> {
  await requestJson('/api/auth/logout', { method: 'POST' });
}

export async function apiFetchSyncVersion(): Promise<{ version: number }> {
  return requestJson('/api/sync-version');
}

export async function apiFetchState(): Promise<ServerStateSnapshot> {
  return requestJson('/api/state');
}

export async function apiSaveUserProfile(
  profile: Partial<UserProfile>
): Promise<ServerStateSnapshot> {
  return requestJson('/api/user/profile', {
    method: 'PUT',
    body: JSON.stringify(profile),
  });
}

export async function apiResendVerification(): Promise<ServerStateSnapshot> {
  return requestJson('/api/user/resend-verification', { method: 'POST' });
}

export async function apiUserApplyActivation(
  activationCode: string
): Promise<ServerStateSnapshot> {
  return requestJson('/api/user/apply-activation', {
    method: 'POST',
    body: JSON.stringify({ activationCode }),
  });
}

export async function apiSaveUserPreferences(payload: {
  appPreferences?: AppPreferences;
  readerSettings?: ReaderSettings;
  notifications?: UserNotificationSettings;
}): Promise<ServerStateSnapshot> {
  return requestJson('/api/user/preferences', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function apiSaveReadingState(payload: {
  bookmarks?: string[];
  progressMap?: Record<string, ReadingProgress>;
  readingHistory?: ReadingHistoryLog[];
  readerSettings?: ReaderSettings;
}): Promise<ServerStateSnapshot> {
  return requestJson('/api/user/reading', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function apiBorrowBook(payload: {
  bookId: string;
  durationDays: number;
  notes?: string;
}): Promise<{ loan: LoanRecord; state: ServerStateSnapshot }> {
  return requestJson('/api/user/loans', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiExtendLoan(loanId: string): Promise<ServerStateSnapshot> {
  return requestJson(`/api/user/loans/${encodeURIComponent(loanId)}/extend`, {
    method: 'POST',
  });
}

export async function apiReturnLoan(loanId: string): Promise<ServerStateSnapshot> {
  return requestJson(`/api/user/loans/${encodeURIComponent(loanId)}/return`, {
    method: 'POST',
  });
}

export async function apiPayFine(
  fineId: string,
  paymentMethod: string
): Promise<ServerStateSnapshot> {
  return requestJson(`/api/user/fines/${encodeURIComponent(fineId)}/pay`, {
    method: 'POST',
    body: JSON.stringify({ paymentMethod }),
  });
}

export async function apiSendAccountOtp(email: string): Promise<{
  ok: boolean;
  previewCode: string;
  email: string;
}> {
  return requestJson('/api/account/otp/send', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function apiVerifyAccountOtp(otp: string): Promise<{ ok: boolean }> {
  return requestJson('/api/account/otp/verify', {
    method: 'POST',
    body: JSON.stringify({ otp }),
  });
}

export async function apiUpdateAccountCredentials(payload: {
  newUsername: string;
  newPassword?: string;
}): Promise<AuthSuccessResponse> {
  const res = await requestJson<AuthSuccessResponse>('/api/account/credentials', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  setAuthToken(res.token);
  return res;
}

export async function apiDeleteMyAccount(password: string): Promise<void> {
  await requestJson('/api/account/me', {
    method: 'DELETE',
    body: JSON.stringify({ password }),
  });
}

// ---------------- ADMIN API ----------------

export async function apiAdminAddBook(book: Book): Promise<ServerStateSnapshot> {
  return requestJson('/api/admin/books', {
    method: 'POST',
    body: JSON.stringify(book),
  });
}

export async function apiAdminUpdateBook(
  book: Book
): Promise<ServerStateSnapshot> {
  return requestJson(`/api/admin/books/${encodeURIComponent(book.id)}`, {
    method: 'PUT',
    body: JSON.stringify(book),
  });
}

export async function apiAdminDeleteBook(
  bookId: string
): Promise<ServerStateSnapshot> {
  return requestJson(`/api/admin/books/${encodeURIComponent(bookId)}`, {
    method: 'DELETE',
  });
}

export async function apiAdminCreateLoan(payload: {
  memberId: string;
  bookId: string;
  durationDays: number;
  notes?: string;
}): Promise<ServerStateSnapshot> {
  return requestJson('/api/admin/loans', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function apiAdminApproveLoan(
  loanId: string
): Promise<ServerStateSnapshot> {
  return requestJson(`/api/admin/loans/${encodeURIComponent(loanId)}/approve`, {
    method: 'POST',
  });
}

export async function apiAdminExtendLoan(
  loanId: string
): Promise<ServerStateSnapshot> {
  return requestJson(`/api/admin/loans/${encodeURIComponent(loanId)}/extend`, {
    method: 'POST',
  });
}

export async function apiAdminReturnLoan(
  loanId: string
): Promise<ServerStateSnapshot> {
  return requestJson(`/api/admin/loans/${encodeURIComponent(loanId)}/return`, {
    method: 'POST',
  });
}

export async function apiAdminOverdueLoan(
  loanId: string
): Promise<ServerStateSnapshot> {
  return requestJson(`/api/admin/loans/${encodeURIComponent(loanId)}/overdue`, {
    method: 'POST',
  });
}

export async function apiAdminMarkFinePaid(
  fineId: string
): Promise<ServerStateSnapshot> {
  return requestJson(`/api/admin/fines/${encodeURIComponent(fineId)}/paid`, {
    method: 'POST',
  });
}

export async function apiAdminWaiveFine(
  fineId: string
): Promise<ServerStateSnapshot> {
  return requestJson(`/api/admin/fines/${encodeURIComponent(fineId)}/waive`, {
    method: 'POST',
  });
}

export async function apiAdminAddMember(
  name: string,
  email: string
): Promise<ServerStateSnapshot> {
  return requestJson('/api/admin/members', {
    method: 'POST',
    body: JSON.stringify({ name, email }),
  });
}

export async function apiAdminImportMemberTicket(
  ticket: string,
  activateNow = true
): Promise<{
  importedMember: MemberRecord;
  activationCode?: string;
  state: ServerStateSnapshot;
}> {
  return requestJson('/api/admin/members/import-ticket', {
    method: 'POST',
    body: JSON.stringify({ ticket, activateNow }),
  });
}

export async function apiAdminSetMemberStatus(
  memberId: string,
  status: MemberStatus
): Promise<ServerStateSnapshot & { activationCode?: string }> {
  return requestJson(
    `/api/admin/members/${encodeURIComponent(memberId)}/status`,
    {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }
  );
}

export async function apiAdminDeleteMember(memberId: string): Promise<{
  removedName?: string;
  state: ServerStateSnapshot;
}> {
  return requestJson(`/api/admin/members/${encodeURIComponent(memberId)}`, {
    method: 'DELETE',
  });
}

export async function apiAdminSaveProfile(
  profile: AdminProfile
): Promise<ServerStateSnapshot> {
  return requestJson('/api/admin/profile', {
    method: 'PUT',
    body: JSON.stringify(profile),
  });
}

export async function apiAdminRotateInviteCode(): Promise<ServerStateSnapshot> {
  return requestJson('/api/admin/invite-code/rotate', { method: 'POST' });
}

export async function apiAdminSaveSettings(payload: {
  policy?: LibraryPolicySettings;
  appPreferences?: AppPreferences;
}): Promise<ServerStateSnapshot> {
  return requestJson('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function apiAdminResetData(): Promise<ServerStateSnapshot> {
  return requestJson('/api/admin/reset', { method: 'POST' });
}
