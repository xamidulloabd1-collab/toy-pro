'use client';
import { useRouter } from 'next/navigation';
import { Search, Bell, User, Globe, LogOut } from 'lucide-react';
import { useAppStore, useDictionary } from '@/stores/app-store';
import { useAuthStore } from '@/stores/auth-store';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/database/db';
import type { Lang } from '@/i18n';

export function Topbar() {
  const router = useRouter();
  const { currentEventId, setCurrentEventId, language, setLanguage } = useAppStore();
  const { user, logout } = useAuthStore();

  // Foydalanuvchiga tegishli to‘ylar
  const events = useLiveQuery(
    () => user ? db.events.where('userId').equals(user.id).toArray() : [],
    [user?.id]
  ) || [];
  const { t } = useDictionary();

  const handleLogout = () => {
    if (!confirm('Chiqishni tasdiqlaysizmi?')) return;
    logout();
    router.replace('/login');
  };

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 h-16 px-6 border-b border-[#E5DFD3] bg-[#FFFEFC]/90 backdrop-blur">
      <div className="flex-1 max-w-md relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B9AEA1]" size={16} />
        <input
          type="search"
          placeholder={t.common.search + '...'}
          className="w-full pl-9 pr-3 py-2 rounded-md border border-[#E5DFD3] bg-[#F7F4EE] text-sm focus:outline-none focus:ring-2 focus:ring-[#A88B58] transition-all"
        />
      </div>

      <select
        value={currentEventId || ''}
        onChange={(e) => setCurrentEventId(e.target.value || null)}
        className="px-3 py-2 rounded-md border border-[#E5DFD3] bg-[#F7F4EE] text-sm max-w-[220px]"
      >
        <option value="">— {t.nav.events} —</option>
        {events.map((ev) => (
          <option key={ev.id} value={ev.id}>{ev.title}</option>
        ))}
      </select>

      <div className="flex items-center gap-1">
        <Globe size={16} className="text-[#B9AEA1]" />
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as Lang)}
          className="px-2 py-1 rounded-md text-sm bg-transparent border border-[#E5DFD3]"
        >
          <option value="uz">UZ</option>
          <option value="ru">RU</option>
          <option value="en">EN</option>
        </select>
      </div>

      <button className="p-2 rounded-md hover:bg-[#F7F4EE] btn-press" aria-label="Notifications">
        <Bell size={18} className="text-[#352D29]" />
      </button>

      <div className="relative group">
        <button className="p-2 rounded-md hover:bg-[#F7F4EE] btn-press flex items-center gap-2">
          <User size={18} className="text-[#352D29]" />
          {user && <span className="hidden md:inline text-sm text-[#352D29] max-w-[120px] truncate">{user.fullName}</span>}
        </button>
        <div className="absolute right-0 top-full mt-1 w-56 bg-[#FFFEFC] border border-[#E5DFD3] rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-30">
          {user && (
            <div className="p-3 border-b border-[#E5DFD3]">
              <div className="text-sm font-medium text-[#352D29]">{user.fullName}</div>
              <div className="text-xs text-[#B9AEA1] truncate">{user.email}</div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-[#C9A5A0] hover:bg-[#F7F4EE]"
          >
            <LogOut size={14} /> Chiqish
          </button>
        </div>
      </div>
    </header>
  );
}
