import {
  Bookmark,
  BookOpen,
  Clock,
  CreditCard,
  LayoutDashboard,
  Library,
  LogOut,
  Settings,
  User,
  Users,
  X,
} from 'lucide-react';
import type {
  AdminNavTab,
  AdminProfile,
  AppLanguage,
  AppRole,
  UserNavTab,
  UserProfile,
} from '../types/library.ts';

interface SidebarProps {
  language: AppLanguage;
  role: AppRole;
  userTab: UserNavTab;
  adminTab: AdminNavTab;
  userProfile: UserProfile;
  adminProfile: AdminProfile;
  activeUserLoansCount: number;
  unpaidUserFinesCount: number;
  savedBooksCount: number;
  historyCount: number;
  pendingAdminLoansCount: number;
  unpaidAdminFinesCount: number;
  pendingAdminMembersCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectUserTab: (tab: UserNavTab) => void;
  onSelectAdminTab: (tab: AdminNavTab) => void;
  onLogout: () => void;
}

export function Sidebar({
  language,
  role,
  userTab,
  adminTab,
  userProfile,
  adminProfile,
  activeUserLoansCount,
  unpaidUserFinesCount,
  savedBooksCount,
  historyCount,
  pendingAdminLoansCount,
  unpaidAdminFinesCount,
  pendingAdminMembersCount,
  mobileOpen,
  onCloseMobile,
  onSelectUserTab,
  onSelectAdminTab,
  onLogout,
}: SidebarProps) {
  const isEn = language === 'en';

  const userLinks: { id: UserNavTab; label: string; icon: typeof Library; count?: number }[] = [
    { id: 'katalog', label: isEn ? 'Book Catalog' : 'Katalog Buku', icon: Library },
    { id: 'peminjaman', label: isEn ? 'My Loans' : 'Peminjaman Saya', icon: BookOpen, count: activeUserLoansCount },
    { id: 'denda', label: isEn ? 'Fines & Bills' : 'Denda & Tagihan', icon: CreditCard, count: unpaidUserFinesCount },
    { id: 'rak', label: isEn ? 'Reading Shelf' : 'Rak Tersimpan', icon: Bookmark, count: savedBooksCount },
    { id: 'historis', label: isEn ? 'History' : 'Historis Baca', icon: Clock, count: historyCount },
    { id: 'profil', label: isEn ? 'Profile' : 'Profil Saya', icon: User },
    { id: 'pengaturan', label: isEn ? 'Settings' : 'Pengaturan', icon: Settings },
  ];

  const adminLinks: { id: AdminNavTab; label: string; icon: typeof Library; count?: number }[] = [
    { id: 'ringkasan', label: isEn ? 'Overview' : 'Ringkasan', icon: LayoutDashboard },
    { id: 'buku', label: isEn ? 'Book Collection' : 'Koleksi Buku', icon: Library },
    { id: 'peminjaman', label: isEn ? 'Loans Queue' : 'Sirkulasi Pinjam', icon: BookOpen, count: pendingAdminLoansCount },
    { id: 'denda', label: isEn ? 'Fines' : 'Data Denda', icon: CreditCard, count: unpaidAdminFinesCount },
    { id: 'anggota', label: isEn ? 'Members' : 'Anggota', icon: Users, count: pendingAdminMembersCount },
    { id: 'profil', label: isEn ? 'Admin Profile' : 'Profil Admin', icon: User },
    { id: 'pengaturan', label: isEn ? 'Settings' : 'Pengaturan', icon: Settings },
  ];

  const content = (
    <div className="flex flex-col h-full w-64 bg-white border-r border-[#EEDCE2]">
      <div className="px-5 py-5 border-b border-[#F4EAEE] flex items-center justify-between">
        <div>
          <p className="font-serif text-lg font-bold text-[#2D2226]">
            Pustaka Nirmala
          </p>
          <p className="text-[11px] text-[#8C767F]">
            {role === 'admin'
              ? isEn ? 'Librarian Desk' : 'Portal Pustakawan'
              : isEn ? 'Member Portal' : 'Portal Pemustaka'}
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-[#8C767F] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {role === 'user'
          ? userLinks.map((item) => {
              const Icon = item.icon;
              const active = userTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectUserTab(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#B5536E] text-white'
                      : 'text-[#5C4951] hover:bg-[#FAF2F4]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span
                      className={`text-[11px] tabular-nums font-bold px-1.5 py-0.5 rounded ${
                        active ? 'bg-white/20 text-white' : 'bg-[#FAF2F4] text-[#7D3148]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })
          : adminLinks.map((item) => {
              const Icon = item.icon;
              const active = adminTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectAdminTab(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#B5536E] text-white'
                      : 'text-[#5C4951] hover:bg-[#FAF2F4]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span
                      className={`text-[11px] tabular-nums font-bold px-1.5 py-0.5 rounded ${
                        active ? 'bg-white/20 text-white' : 'bg-[#FAF2F4] text-[#7D3148]'
                      }`}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
      </nav>

      <div className="p-4 border-t border-[#F4EAEE] space-y-3">
        <div className="px-1 flex items-center gap-2.5">
          {(role === 'admin' ? adminProfile.avatarUrl : userProfile.avatarUrl) ? (
            <img
              src={
                role === 'admin' ? adminProfile.avatarUrl : userProfile.avatarUrl
              }
              alt={role === 'admin' ? adminProfile.name : userProfile.name}
              className="w-9 h-9 rounded-full object-cover border border-[#EEDCE2] shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-[#FAF2F4] border border-[#EEDCE2] text-[#B5536E] flex items-center justify-center font-serif text-xs font-bold shrink-0">
              {(role === 'admin' ? adminProfile.name : userProfile.name)
                .split(/\s+/)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase() ?? '')
                .join('')}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#2D2226] truncate">
              {role === 'admin' ? adminProfile.name : userProfile.name}
            </p>
            <p className="text-[11px] text-[#8C767F] truncate">
              @{role === 'admin' ? adminProfile.username : userProfile.username}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-[#EEDCE2] text-xs font-semibold text-[#7D3148] hover:bg-[#FAF2F4] cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{isEn ? 'Sign Out / Guest Mode' : 'Keluar / Mode Tamu'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block shrink-0">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-black/45">
          {content}
        </div>
      )}
    </>
  );
}
