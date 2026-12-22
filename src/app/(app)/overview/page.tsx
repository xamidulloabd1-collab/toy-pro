'use client';
import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/database/db';
import { useAppStore, useDictionary } from '@/stores/app-store';
import { useAuthStore } from '@/stores/auth-store';
import { summarizeGuests, summarizeBudget, checklistProgress } from '@/lib/calculations';
import { formatCurrency, daysUntil, formatDate } from '@/lib/formatting';
import { Users, Wallet, CheckSquare, Clock, CalendarHeart } from 'lucide-react';

export default function OverviewPage() {
  const { currentEventId, setCurrentEventId } = useAppStore();
  const { user } = useAuthStore();
  const { t } = useDictionary();

  const events = useLiveQuery(
    () => user ? db.events.where('userId').equals(user.id).toArray() : [],
    [user?.id]
  ) || [];

  const currentEvent = events.find((e) => e.id === currentEventId) || events[0];

  useEffect(() => {
    if (!currentEventId && events.length > 0) {
      setCurrentEventId(events[0].id);
    }
  }, [currentEventId, events, setCurrentEventId]);

  const guests = useLiveQuery(
    () => currentEvent ? db.guests.where('eventId').equals(currentEvent.id).toArray() : [],
    [currentEvent?.id]
  ) || [];
  const expenses = useLiveQuery(
    () => currentEvent ? db.expenses.where('eventId').equals(currentEvent.id).toArray() : [],
    [currentEvent?.id]
  ) || [];
  const tasks = useLiveQuery(
    () => currentEvent ? db.checklists.where('eventId').equals(currentEvent.id).toArray() : [],
    [currentEvent?.id]
  ) || [];

  const gs = summarizeGuests(guests);
  const bs = summarizeBudget(expenses, currentEvent?.budget || 0);
  const cp = checklistProgress(tasks);

  if (!currentEvent) {
    return (
      <div className="max-w-4xl mx-auto text-center py-20 animate-slide-up">
        <CalendarHeart size={48} className="mx-auto text-[#A88B58] mb-4 animate-float" />
        <h1 className="text-4xl font-serif text-[#352D29] mb-2">Xush kelibsiz, {user?.fullName}!</h1>
        <p className="text-[#B9AEA1] mb-6">Birinchi to‘yingizni yaratib, rejalashtirishni boshlang.</p>
        <a href="/events" className="inline-flex items-center gap-2 px-6 py-3 bg-[#352D29] text-[#F7F4EE] rounded-md text-sm font-medium hover:bg-[#292725] btn-press">
          + {t.event.createEvent}
        </a>
      </div>
    );
  }

  const days = daysUntil(currentEvent.date);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8 animate-slide-up">
        <div className="text-sm uppercase tracking-widest text-[#A88B58] mb-2">
          {t.event.statuses[currentEvent.status]}
        </div>
        <h1 className="text-5xl font-serif text-[#352D29] mb-2">{currentEvent.title}</h1>
        <div className="flex items-center gap-4 text-[#352D29]/70 flex-wrap">
          <span>{formatDate(currentEvent.date)}</span>
          <span>·</span>
          <span>{currentEvent.venue}</span>
          <span>·</span>
          <span className="font-mono text-[#A88B58] font-medium">
            {days > 0 ? `${days} ${t.event.daysLeft}` : 'Bugun'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 stagger">
        <StatCard icon={<Users size={20} />} label={t.nav.guests} value={`${gs.confirmed} / ${gs.invited}`} sub={`${gs.attendancePct}% ${t.guest.attendance.toLowerCase()}`} />
        <StatCard icon={<Wallet size={20} />} label={t.nav.budget} value={formatCurrency(bs.actual, currentEvent.currency)} sub={`${bs.paymentPct}% ${t.budget.paid.toLowerCase()}`} />
        <StatCard icon={<CheckSquare size={20} />} label={t.nav.checklist} value={`${cp.done} / ${cp.total}`} sub={`${cp.pct}% ${t.checklist.progress.toLowerCase()}`} />
        <StatCard icon={<Clock size={20} />} label={t.event.date} value={days > 0 ? `${days}` : '0'} sub={t.event.daysLeft} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 stagger">
        <div className="p-6 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3] hover-lift">
          <h2 className="text-2xl font-serif text-[#352D29] mb-4">{t.nav.guests}</h2>
          <div className="space-y-3">
            <ProgressRow label={t.guest.attendanceStatuses.confirmed} value={gs.confirmed} max={gs.invited} color="#929B84" />
            <ProgressRow label={t.guest.attendanceStatuses.pending} value={gs.pending} max={guests.length} color="#D8C29A" />
            <ProgressRow label={t.guest.attendanceStatuses.declined} value={gs.declined} max={guests.length} color="#C9A5A0" />
          </div>
        </div>

        <div className="p-6 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3] hover-lift">
          <h2 className="text-2xl font-serif text-[#352D29] mb-4">{t.nav.budget}</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><div className="text-xs uppercase text-[#B9AEA1]">{t.budget.planned}</div><div className="font-mono text-lg text-[#352D29]">{formatCurrency(bs.planned, currentEvent.currency)}</div></div>
            <div><div className="text-xs uppercase text-[#B9AEA1]">{t.budget.actual}</div><div className="font-mono text-lg text-[#352D29]">{formatCurrency(bs.actual, currentEvent.currency)}</div></div>
            <div><div className="text-xs uppercase text-[#B9AEA1]">{t.budget.paid}</div><div className="font-mono text-lg text-[#929B84]">{formatCurrency(bs.paid, currentEvent.currency)}</div></div>
            <div><div className="text-xs uppercase text-[#B9AEA1]">{t.budget.outstanding}</div><div className="font-mono text-lg text-[#C9A5A0]">{formatCurrency(bs.outstanding, currentEvent.currency)}</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub: string }) {
  return (
    <div className="p-5 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3] hover:border-[#D8C29A] hover-lift">
      <div className="flex items-center gap-2 text-[#A88B58] mb-3">
        {icon}
        <span className="text-xs uppercase tracking-wider">{label}</span>
      </div>
      <div className="font-mono text-2xl text-[#352D29] mb-1">{value}</div>
      <div className="text-xs text-[#B9AEA1]">{sub}</div>
    </div>
  );
}

function ProgressRow({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-[#352D29]">{label}</span>
        <span className="font-mono text-[#352D29]">{value}</span>
      </div>
      <div className="h-2 bg-[#F7F4EE] rounded-full overflow-hidden">
        <div className="h-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}
