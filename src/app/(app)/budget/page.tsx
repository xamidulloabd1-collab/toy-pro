'use client';
import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Wallet } from 'lucide-react';
import { db } from '@/lib/database/db';
import { uid } from '@/lib/utils';
import { useAppStore, useDictionary } from '@/stores/app-store';
import { summarizeBudget } from '@/lib/calculations';
import { formatCurrency } from '@/lib/formatting';
import type { ExpenseRecord, Currency, PaymentStatus } from '@/types';

const CATEGORIES = ['venue','catering','decoration','photography','videography','music','clothing','invitations','transportation','flowers','lighting','equipment','accommodation','other'];

export default function BudgetPage() {
  const { t } = useDictionary();
  const { currentEventId, setCurrentEventId } = useAppStore();
  const events = useLiveQuery(() => db.events.toArray(), []) || [];
  const currentEvent = events.find(e => e.id === currentEventId) || events[0];

  useEffect(() => {
    if (!currentEventId && events.length > 0) setCurrentEventId(events[0].id);
  }, [currentEventId, events, setCurrentEventId]);

  const expenses = useLiveQuery(
    () => currentEvent ? db.expenses.where('eventId').equals(currentEvent.id).toArray() : [],
    [currentEvent?.id]
  ) || [];

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ExpenseRecord | null>(null);
  const [catFilter, setCatFilter] = useState<string>('all');

  const filtered = catFilter === 'all' ? expenses : expenses.filter(e => e.category === catFilter);
  const sum = summarizeBudget(expenses, currentEvent?.budget || 0);
  const budget = currentEvent?.budget || 0;
  const usagePct = budget > 0 ? Math.min(100, Math.round((sum.actual / budget) * 100)) : 0;

  const handleSave = async (data: Partial<ExpenseRecord>) => {
    if (!currentEvent) return;
    if (editing) {
      await db.expenses.update(editing.id, data);
      toast.success(t.common.save);
    } else {
      await db.expenses.add({
        id: uid('exp'), eventId: currentEvent.id,
        title: data.title || '', category: data.category || 'other',
        planned: data.planned || 0, actual: data.actual || 0, paid: data.paid || 0,
        currency: data.currency || currentEvent.currency,
        dueDate: data.dueDate, vendorId: data.vendorId,
        notes: data.notes || '', createdAt: new Date().toISOString(),
      });
      toast.success(t.common.add);
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleDelete = async (e: ExpenseRecord) => {
    if (!confirm(`${e.title} — ${t.common.delete}?`)) return;
    await db.expenses.delete(e.id);
    toast.success(t.common.delete);
  };

  const getPaymentStatus = (e: ExpenseRecord): PaymentStatus => {
    if (e.paid <= 0) return 'unpaid';
    if (e.paid >= e.actual) return 'paid';
    return 'partial';
  };

  if (!currentEvent) return <div className="max-w-4xl"><p className="text-[#B9AEA1]">{t.common.empty}</p></div>;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-4xl font-serif text-[#352D29]">{t.nav.budget}</h1>
          <p className="text-sm text-[#B9AEA1] mt-1">{currentEvent.title}</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-[#352D29] text-[#F7F4EE] rounded-md text-sm font-medium hover:bg-[#292725]"
        >
          <Plus size={16} /> {t.budget.addExpense}
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Stat label={t.budget.planned} value={formatCurrency(sum.planned, currentEvent.currency)} />
        <Stat label={t.budget.actual} value={formatCurrency(sum.actual, currentEvent.currency)} />
        <Stat label={t.budget.paid} value={formatCurrency(sum.paid, currentEvent.currency)} color="#929B84" />
        <Stat label={t.budget.outstanding} value={formatCurrency(sum.outstanding, currentEvent.currency)} color="#C9A5A0" />
      </div>

      <div className="p-5 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3] mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-[#352D29]">Budjet ishlatilishi</span>
          <span className="font-mono text-[#A88B58]">{usagePct}%</span>
        </div>
        <div className="h-3 bg-[#F7F4EE] rounded-full overflow-hidden">
          <div className={`h-full transition-all ${usagePct > 90 ? 'bg-[#C9A5A0]' : usagePct > 75 ? 'bg-[#D8C29A]' : 'bg-[#929B84]'}`}
            style={{ width: `${usagePct}%` }} />
        </div>
        <div className="flex justify-between text-xs text-[#B9AEA1] mt-2 font-mono">
          <span>{formatCurrency(sum.actual, currentEvent.currency)}</span>
          <span>{formatCurrency(budget, currentEvent.currency)}</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button onClick={() => setCatFilter('all')}
          className={`px-3 py-1.5 rounded-md text-xs ${catFilter === 'all' ? 'bg-[#352D29] text-[#F7F4EE]' : 'bg-[#FFFEFC] border border-[#E5DFD3] text-[#352D29]'}`}>
          Barchasi
        </button>
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCatFilter(c)}
            className={`px-3 py-1.5 rounded-md text-xs ${catFilter === c ? 'bg-[#352D29] text-[#F7F4EE]' : 'bg-[#FFFEFC] border border-[#E5DFD3] text-[#352D29]'}`}>
            {(t.budget.categories as Record<string, string>)[c]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
          <Wallet className="mx-auto text-[#B9AEA1] mb-3" size={32} />
          <div className="text-[#B9AEA1]">{t.common.empty}</div>
        </div>
      ) : (
        <div className="bg-[#FFFEFC] rounded-lg border border-[#E5DFD3] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#F7F4EE] border-b border-[#E5DFD3]">
              <tr>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider text-[#B9AEA1]">Nomi</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider text-[#B9AEA1]">Kategoriya</th>
                <th className="text-right px-4 py-3 text-xs uppercase tracking-wider text-[#B9AEA1]">{t.budget.planned}</th>
                <th className="text-right px-4 py-3 text-xs uppercase tracking-wider text-[#B9AEA1]">{t.budget.actual}</th>
                <th className="text-right px-4 py-3 text-xs uppercase tracking-wider text-[#B9AEA1]">{t.budget.paid}</th>
                <th className="text-right px-4 py-3 text-xs uppercase tracking-wider text-[#B9AEA1]">Qarz</th>
                <th className="text-center px-4 py-3 text-xs uppercase tracking-wider text-[#B9AEA1]">Holat</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(e => {
                const ps = getPaymentStatus(e);
                const debt = Math.max(0, e.actual - e.paid);
                return (
                  <tr key={e.id} className="border-b border-[#E5DFD3] last:border-0 hover:bg-[#F7F4EE]/50">
                    <td className="px-4 py-3 font-medium text-[#352D29]">{e.title}</td>
                    <td className="px-4 py-3 text-[#B9AEA1]">{(t.budget.categories as Record<string, string>)[e.category] || e.category}</td>
                    <td className="px-4 py-3 text-right font-mono text-[#352D29]">{formatCurrency(e.planned, e.currency)}</td>
                    <td className="px-4 py-3 text-right font-mono text-[#352D29]">{formatCurrency(e.actual, e.currency)}</td>
                    <td className="px-4 py-3 text-right font-mono text-[#929B84]">{formatCurrency(e.paid, e.currency)}</td>
                    <td className="px-4 py-3 text-right font-mono text-[#C9A5A0]">{formatCurrency(debt, e.currency)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-1 rounded ${
                        ps === 'paid' ? 'bg-[#929B84]/20 text-[#929B84]' :
                        ps === 'partial' ? 'bg-[#D8C29A]/30 text-[#A88B58]' :
                        'bg-[#C9A5A0]/20 text-[#C9A5A0]'
                      }`}>
                        {ps === 'paid' ? 'To‘langan' : ps === 'partial' ? 'Qisman' : 'To‘lanmagan'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => { setEditing(e); setShowForm(true); }}
                        className="p-1.5 hover:bg-[#F7F4EE] rounded text-[#352D29]"><Edit size={14} /></button>
                      <button onClick={() => handleDelete(e)}
                        className="p-1.5 hover:bg-[#F7F4EE] rounded text-[#C9A5A0]"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <ExpenseForm
          expense={editing}
          currency={currentEvent.currency}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="p-4 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
      <div className="text-xs uppercase tracking-wider text-[#B9AEA1] mb-1">{label}</div>
      <div className="font-mono text-lg" style={{ color: color || '#352D29' }}>{value}</div>
    </div>
  );
}

function ExpenseForm({ expense, currency, onSave, onCancel }: {
  expense: ExpenseRecord | null;
  currency: Currency;
  onSave: (data: Partial<ExpenseRecord>) => void;
  onCancel: () => void;
}) {
  const { t } = useDictionary();
  const [form, setForm] = useState<Partial<ExpenseRecord>>(
    expense || { category: 'other', planned: 0, actual: 0, paid: 0, currency }
  );
  const set = (k: keyof ExpenseRecord, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-[#FFFEFC] rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-2xl font-serif text-[#352D29] mb-4">
          {expense ? t.common.edit : t.budget.addExpense}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Nomi">
            <input value={form.title || ''} onChange={e => set('title', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Kategoriya">
            <select value={form.category} onChange={e => set('category', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm">
              {CATEGORIES.map(c => (
                <option key={c} value={c}>{(t.budget.categories as Record<string, string>)[c]}</option>
              ))}
            </select>
          </Field>
          <Field label={t.budget.planned}>
            <input type="number" min={0} value={form.planned || 0}
              onChange={e => set('planned', +e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label={t.budget.actual}>
            <input type="number" min={0} value={form.actual || 0}
              onChange={e => set('actual', +e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label={t.budget.paid}>
            <input type="number" min={0} value={form.paid || 0}
              onChange={e => set('paid', +e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="To‘lov sanasi">
            <input type="date" value={form.dueDate || ''}
              onChange={e => set('dueDate', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Izoh">
            <input value={form.notes || ''} onChange={e => set('notes', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onCancel} className="px-4 py-2 rounded-md border border-[#E5DFD3] text-sm">
            {t.common.cancel}
          </button>
          <button onClick={() => onSave(form)} className="px-4 py-2 rounded-md bg-[#352D29] text-[#F7F4EE] text-sm">
            {t.common.save}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs uppercase tracking-wider text-[#B9AEA1] mb-1">{label}</span>
      {children}
    </label>
  );
}
