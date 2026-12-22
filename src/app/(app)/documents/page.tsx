'use client';
import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { FileText, Download } from 'lucide-react';
import { db } from '@/lib/database/db';
import { useAppStore, useDictionary } from '@/stores/app-store';
import { summarizeGuests, summarizeBudget, checklistProgress } from '@/lib/calculations';
import { formatCurrency, formatDate } from '@/lib/formatting';

export default function DocumentsPage() {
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
  const tasks = useLiveQuery(
    () => currentEvent ? db.checklists.where('eventId').equals(currentEvent.id).toArray() : [],
    [currentEvent?.id]
  ) || [];
  const timeline = useLiveQuery(
    () => currentEvent ? db.timelines.where('eventId').equals(currentEvent.id).sortBy('order') : [],
    [currentEvent?.id]
  ) || [];

  if (!currentEvent) return <div className="max-w-4xl"><p className="text-[#B9AEA1]">{t.common.empty}</p></div>;

  const gs = summarizeGuests(guests);
  const bs = summarizeBudget(expenses, currentEvent.budget);
  const cp = checklistProgress(tasks);

  const exportJSON = () => {
    const data = { event: currentEvent, guests, expenses, tasks, timeline, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentEvent.title.replace(/\s+/g, '_')}_export.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('JSON eksport qilindi');
  };

  const exportCSV = (rows: string[][], filename: string) => {
    const csv = rows.map(r => r.map(c => `"${(c || '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV eksport qilindi');
  };

  const exportGuestsCSV = () => {
    const rows = [['F.I.Sh.', 'Telefon', 'Guruh', 'Hamroh', 'Kelish', 'Taklifnoma']];
    for (const g of guests) {
      rows.push([g.fullName, g.phone, g.group, String(g.accompanying), g.attendanceStatus, g.invitationStatus]);
    }
    exportCSV(rows, `${currentEvent.title.replace(/\s+/g, '_')}_guests.csv`);
  };

  const exportBudgetCSV = () => {
    const rows = [['Nomi', 'Kategoriya', 'Reja', 'Haqiqiy', 'To‘langan']];
    for (const e of expenses) {
      rows.push([e.title, e.category, String(e.planned), String(e.actual), String(e.paid)]);
    }
    exportCSV(rows, `${currentEvent.title.replace(/\s+/g, '_')}_budget.csv`);
  };

  const printReport = () => {
    const html = `
      <html><head><title>${currentEvent.title} — Hisobot</title>
      <style>
        body { font-family: Georgia, serif; max-width: 800px; margin: 40px auto; padding: 20px; color: #352D29; }
        h1 { font-size: 32px; border-bottom: 2px solid #A88B58; padding-bottom: 10px; }
        h2 { font-size: 20px; color: #A88B58; margin-top: 30px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
        .box { padding: 15px; border: 1px solid #E5DFD3; border-radius: 8px; }
        .label { font-size: 11px; text-transform: uppercase; color: #B9AEA1; }
        .val { font-size: 20px; font-family: monospace; margin-top: 5px; }
        table { width: 100%; border-collapse: collapse; margin: 15px 0; }
        th, td { padding: 8px; text-align: left; border-bottom: 1px solid #E5DFD3; font-size: 12px; }
        th { background: #F7F4EE; text-transform: uppercase; font-size: 10px; }
        .footer { margin-top: 40px; text-align: center; font-size: 11px; color: #B9AEA1; }
      </style></head><body>
      <h1>${currentEvent.title}</h1>
      <p>${formatDate(currentEvent.date)} · ${currentEvent.venue}</p>
      <p>${currentEvent.address}</p>
      
      <h2>Umumiy ma'lumotlar</h2>
      <div class="grid">
        <div class="box"><div class="label">Jami taklif</div><div class="val">${gs.invited}</div></div>
        <div class="box"><div class="label">Tasdiqlangan</div><div class="val">${gs.confirmed} (${gs.attendancePct}%)</div></div>
        <div class="box"><div class="label">Budjet</div><div class="val">${formatCurrency(bs.actual, currentEvent.currency)}</div></div>
        <div class="box"><div class="label">Vazifalar</div><div class="val">${cp.done}/${cp.total} (${cp.pct}%)</div></div>
      </div>

      <h2>Mehmonlar (${guests.length})</h2>
      <table><thead><tr><th>F.I.Sh.</th><th>Guruh</th><th>+</th><th>Holat</th></tr></thead><tbody>
      ${guests.map(g => `<tr><td>${g.fullName}</td><td>${g.group}</td><td>${g.accompanying}</td><td>${g.attendanceStatus}</td></tr>`).join('')}
      </tbody></table>

      <h2>Xarajatlar (${expenses.length})</h2>
      <table><thead><tr><th>Nomi</th><th>Reja</th><th>Haqiqiy</th><th>To‘langan</th></tr></thead><tbody>
      ${expenses.map(e => `<tr><td>${e.title}</td><td>${formatCurrency(e.planned, e.currency)}</td><td>${formatCurrency(e.actual, e.currency)}</td><td>${formatCurrency(e.paid, e.currency)}</td></tr>`).join('')}
      </tbody></table>

      <div class="footer">To‘yPro — ${new Date().toLocaleString('uz-UZ')}</div>
      </body></html>
    `;
    const w = window.open('', '_blank');
    if (w) {
      w.document.write(html);
      w.document.close();
      setTimeout(() => w.print(), 300);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-4xl font-serif text-[#352D29] mb-6">{t.nav.documents}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <DocCard
          icon={<FileText size={24} />}
          title="To‘liq hisobot (PDF)"
          desc="Barcha ma'lumotlar bilan chop etish"
          onAction={printReport}
          actionLabel="Chop etish"
        />
        <DocCard
          icon={<Download size={24} />}
          title="Mehmonlar ro‘yxati (CSV)"
          desc={`${guests.length} ta mehmon`}
          onAction={exportGuestsCSV}
          actionLabel="Yuklab olish"
        />
        <DocCard
          icon={<Download size={24} />}
          title="Budjet hisoboti (CSV)"
          desc={`${expenses.length} ta xarajat`}
          onAction={exportBudgetCSV}
          actionLabel="Yuklab olish"
        />
        <DocCard
          icon={<Download size={24} />}
          title="To‘liq ma'lumot (JSON)"
          desc="Barcha ma'lumotlar bir faylda"
          onAction={exportJSON}
          actionLabel="Yuklab olish"
        />
      </div>
    </div>
  );
}

function DocCard({ icon, title, desc, onAction, actionLabel }: {
  icon: React.ReactNode; title: string; desc: string;
  onAction: () => void; actionLabel: string;
}) {
  return (
    <div className="p-5 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3] hover:border-[#D8C29A] transition-colors">
      <div className="text-[#A88B58] mb-3">{icon}</div>
      <h3 className="font-medium text-[#352D29] mb-1">{title}</h3>
      <p className="text-xs text-[#B9AEA1] mb-4">{desc}</p>
      <button onClick={onAction}
        className="w-full px-3 py-2 bg-[#352D29] text-[#F7F4EE] rounded-md text-sm">
        {actionLabel}
      </button>
    </div>
  );
}
