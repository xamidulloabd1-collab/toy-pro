'use client';
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { RotateCcw, Database, Globe, LogOut } from 'lucide-react';
import { db } from '@/lib/database/db';
import { resetDemoData } from '@/lib/database/seed';
import { useAppStore, useDictionary } from '@/stores/app-store';
import { useAuthStore } from '@/stores/auth-store';
import type { Lang } from '@/i18n';

export default function SettingsPage() {
  const router = useRouter();
  const { t } = useDictionary();
  const { language, setLanguage } = useAppStore();
  const { user, logout } = useAuthStore();
  const [resetting, setResetting] = useState(false);

  const counts = useLiveQuery(async () => {
    if (!user) return { events: 0, guests: 0, expenses: 0, vendors: 0, tables: 0, tasks: 0 };
    const evs = await db.events.where('userId').equals(user.id).toArray();
    const ids = evs.map(e => e.id);
    return {
      events: evs.length,
      guests: ids.length ? await db.guests.where('eventId').anyOf(ids).count() : 0,
      expenses: ids.length ? await db.expenses.where('eventId').anyOf(ids).count() : 0,
      vendors: ids.length ? await db.vendors.where('eventId').anyOf(ids).count() : 0,
      tables: ids.length ? await db.seatingTables.where('eventId').anyOf(ids).count() : 0,
      tasks: ids.length ? await db.checklists.where('eventId').anyOf(ids).count() : 0,
    };
  }, [user?.id]) || { events: 0, guests: 0, expenses: 0, vendors: 0, tables: 0, tasks: 0 };

  const handleReset = async () => {
    if (!user) return;
    if (!confirm('Sizning barcha to‘ylaringiz va ma‘lumotlaringiz o‘chiriladi va demo qayta yaratiladi. Davom etilsinmi?')) return;
    setResetting(true);
    try {
      await resetDemoData(user.id, user.fullName);
      toast.success('Demo ma‘lumotlar qayta yaratildi');
      setTimeout(() => window.location.reload(), 800);
    } catch (e) {
      console.error(e);
      toast.error('Xato');
    } finally {
      setResetting(false);
    }
  };

  const handleLogout = () => {
    if (!confirm('Chiqishni tasdiqlaysizmi?')) return;
    logout();
    router.replace('/login');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-4xl font-serif text-[#352D29] mb-6">{t.nav.settings}</h1>

      {user && (
        <div className="mb-4 p-6 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
          <h2 className="font-medium text-[#352D29] mb-2">Hisob</h2>
          <div className="text-sm text-[#352D29]">{user.fullName}</div>
          <div className="text-xs text-[#B9AEA1]">{user.email}</div>
          <button onClick={handleLogout}
            className="mt-4 flex items-center gap-2 px-4 py-2 rounded-md bg-[#C9A5A0] text-white text-sm btn-press">
            <LogOut size={16} /> Chiqish
          </button>
        </div>
      )}

      <div className="space-y-4 stagger">
        <div className="p-6 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
          <h2 className="font-medium text-[#352D29] mb-4 flex items-center gap-2"><Globe size={18} /> Til</h2>
          <div className="flex gap-2">
            {(['uz','ru','en'] as Lang[]).map(l => (
              <button key={l} onClick={() => setLanguage(l)}
                className={`px-4 py-2 rounded-md text-sm btn-press ${language === l ? 'bg-[#352D29] text-[#F7F4EE]' : 'bg-[#FFFEFC] border border-[#E5DFD3] text-[#352D29]'}`}>
                {l === 'uz' ? "O‘zbekcha" : l === 'ru' ? 'Русский' : 'English'}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
          <h2 className="font-medium text-[#352D29] mb-4 flex items-center gap-2"><Database size={18} /> Sizning ma‘lumotlaringiz</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
            {Object.entries(counts).map(([k, v]) => (
              <div key={k} className="p-3 bg-[#F7F4EE] rounded-md">
                <div className="text-xs uppercase text-[#B9AEA1]">{k}</div>
                <div className="font-mono text-lg text-[#352D29]">{v}</div>
              </div>
            ))}
          </div>
          <button onClick={handleReset} disabled={resetting}
            className="flex items-center gap-2 px-4 py-2 rounded-md bg-[#C9A5A0] text-white text-sm disabled:opacity-50 btn-press">
            <RotateCcw size={16} /> {resetting ? 'Qayta yaratilmoqda...' : 'Demo ma‘lumotlarni qayta o‘rnatish'}
          </button>
          <p className="text-xs text-[#B9AEA1] mt-2">
            Diqqat: faqat sizning to‘ylaringiz o‘chiriladi va yangi demo yaratiladi.
          </p>
        </div>
      </div>
    </div>
  );
}
