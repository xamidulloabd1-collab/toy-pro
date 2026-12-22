'use client';
import { useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { db } from '@/lib/database/db';
import { useAppStore, useDictionary } from '@/stores/app-store';
import { summarizeGuests, summarizeBudget, checklistProgress } from '@/lib/calculations';
import { formatCurrency } from '@/lib/formatting';

const COLORS = ['#A88B58', '#C9A5A0', '#929B84', '#D8C29A', '#352D29', '#B9AEA1', '#292725', '#F7F4EE'];

export default function AnalyticsPage() {
  const { t } = useDictionary();
  const { currentEventId, setCurrentEventId } = useAppStore();
  const events = useLiveQuery(() => db.events.toArray(), []) || [];
  const currentEvent = events.find(e => e.id === currentEventId) || events[0];

  useEffect(() => {
    if (!currentEventId && events.length > 0) setCurrentEventId(events[0].id);
  }, [currentEventId, events, setCurrentEventId]);

  const guests = useLiveQuery(
    () => currentEvent ? db.guests.where('eventId').equals(currentEvent.id).toArray() : [],
    [currentEvent?.id]
  ) || [];
  const expenses = useLiveQuery(
    () => currentEvent ? db.expenses.where('eventId').equals(currentEvent.id).toArray() : [],
    [currentEvent?.id]
  ) || [];
  const vendors = useLiveQuery(
    () => currentEvent ? db.vendors.where('eventId').equals(currentEvent.id).toArray() : [],
    [currentEvent?.id]
  ) || [];
  const tasks = useLiveQuery(
    () => currentEvent ? db.checklists.where('eventId').equals(currentEvent.id).toArray() : [],
    [currentEvent?.id]
  ) || [];

  if (!currentEvent) return <div className="max-w-4xl"><p className="text-[#B9AEA1]">{t.common.empty}</p></div>;

  const gs = summarizeGuests(guests);
  const bs = summarizeBudget(expenses, currentEvent.budget);
  const cp = checklistProgress(tasks);

  const guestData = [
    { name: t.guest.attendanceStatuses.confirmed, value: gs.confirmed },
    { name: t.guest.attendanceStatuses.pending, value: gs.pending },
    { name: t.guest.attendanceStatuses.declined, value: gs.declined },
  ];

  const expenseByCategory = Object.entries(
    expenses.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.actual;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  const vendorData = Object.entries(
    vendors.reduce((acc, v) => {
      acc[v.category] = (acc[v.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  return (
    <div className="max-w-7xl mx-auto">
      <h1 className="text-4xl font-serif text-[#352D29] mb-6">{t.nav.analytics}</h1>
      <p className="text-sm text-[#B9AEA1] mb-6">{currentEvent.title}</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Stat label={t.nav.guests} value={gs.invited.toString()} />
        <Stat label={t.guest.attendanceStatuses.confirmed} value={`${gs.attendancePct}%`} color="#929B84" />
        <Stat label={t.budget.actual} value={formatCurrency(bs.actual, currentEvent.currency)} />
        <Stat label={t.checklist.progress} value={`${cp.pct}%`} color="#A88B58" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
          <h3 className="font-medium text-[#352D29] mb-4">Mehmonlar holati</h3>
          {gs.invited > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={guestData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {guestData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>

        <div className="p-6 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
          <h3 className="font-medium text-[#352D29] mb-4">Xarajatlar kategoriya bo‘yicha</h3>
          {expenseByCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={expenseByCategory}>
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => formatCurrency(Number(v), currentEvent.currency)} />
                <Bar dataKey="value" fill="#A88B58" />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>

        <div className="p-6 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
          <h3 className="font-medium text-[#352D29] mb-4">Yetkazib beruvchilar</h3>
          {vendorData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie data={vendorData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {vendorData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>

        <div className="p-6 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
          <h3 className="font-medium text-[#352D29] mb-4">Budjet taqsimoti</h3>
          <div className="space-y-3">
            <Bar2 label={t.budget.planned} value={bs.planned} max={Math.max(bs.planned, bs.actual, currentEvent.budget)} color="#D8C29A" currency={currentEvent.currency} />
            <Bar2 label={t.budget.actual} value={bs.actual} max={Math.max(bs.planned, bs.actual, currentEvent.budget)} color="#A88B58" currency={currentEvent.currency} />
            <Bar2 label={t.budget.paid} value={bs.paid} max={Math.max(bs.planned, bs.actual, currentEvent.budget)} color="#929B84" currency={currentEvent.currency} />
            <Bar2 label={t.budget.outstanding} value={bs.outstanding} max={Math.max(bs.planned, bs.actual, currentEvent.budget)} color="#C9A5A0" currency={currentEvent.currency} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="p-4 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
      <div className="text-xs uppercase tracking-wider text-[#B9AEA1] mb-1">{label}</div>
      <div className="font-mono text-xl" style={{ color: color || '#352D29' }}>{value}</div>
    </div>
  );
}

function Bar2({ label, value, max, color, currency }: {
  label: string; value: number; max: number; color: string; currency: 'UZS' | 'USD' | 'EUR';
}) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-[#352D29]">{label}</span>
        <span className="font-mono text-[#352D29] text-xs">{formatCurrency(value, currency)}</span>
      </div>
      <div className="h-2 bg-[#F7F4EE] rounded-full overflow-hidden">
        <div className="h-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

function EmptyChart() {
  return <div className="h-[300px] flex items-center justify-center text-sm text-[#B9AEA1]">Ma'lumot yo‘q</div>;
}
