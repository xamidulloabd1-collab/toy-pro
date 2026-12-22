'use client';
import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Star, Store } from 'lucide-react';
import { db } from '@/lib/database/db';
import { uid } from '@/lib/utils';
import { useAppStore, useDictionary } from '@/stores/app-store';
import { formatCurrency } from '@/lib/formatting';
import type { VendorRecord, PaymentStatus } from '@/types';

const CATEGORIES = ['venue','catering','photography','videography','decoration','flowers','music','transport','equipment','printing','other'];
const PAYMENT_STATUSES: PaymentStatus[] = ['unpaid','partial','paid'];

export default function VendorsPage() {
  const { t } = useDictionary();
  const { currentEventId, setCurrentEventId } = useAppStore();
  const events = useLiveQuery(() => db.events.toArray(), []) || [];
  const currentEvent = events.find(e => e.id === currentEventId) || events[0];

  useEffect(() => {
    if (!currentEventId && events.length > 0) setCurrentEventId(events[0].id);
  }, [currentEventId, events, setCurrentEventId]);

  const vendors = useLiveQuery(
    () => currentEvent ? db.vendors.where('eventId').equals(currentEvent.id).toArray() : [],
    [currentEvent?.id]
  ) || [];

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<VendorRecord | null>(null);
  const [catFilter, setCatFilter] = useState<string>('all');

  const filtered = catFilter === 'all' ? vendors : vendors.filter(v => v.category === catFilter);

  const handleSave = async (data: Partial<VendorRecord>) => {
    if (!currentEvent) return;
    if (editing) {
      await db.vendors.update(editing.id, data);
      toast.success(t.common.save);
    } else {
      await db.vendors.add({
        id: uid('vnd'), eventId: currentEvent.id,
        name: data.name || '', contactPerson: data.contactPerson || '',
        phone: data.phone || '', category: data.category || 'other',
        address: data.address || '', description: data.description || '',
        priceEstimate: data.priceEstimate || 0, agreedPrice: data.agreedPrice || 0,
        currency: data.currency || currentEvent.currency,
        paymentStatus: data.paymentStatus || 'unpaid',
        favorite: false, notes: data.notes || '',
        createdAt: new Date().toISOString(),
      });
      toast.success(t.common.add);
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleDelete = async (v: VendorRecord) => {
    if (!confirm(`${v.name} — ${t.common.delete}?`)) return;
    await db.vendors.delete(v.id);
    toast.success(t.common.delete);
  };

  const toggleFav = async (v: VendorRecord) => {
    await db.vendors.update(v.id, { favorite: !v.favorite });
  };

  if (!currentEvent) return <div className="max-w-4xl"><p className="text-[#B9AEA1]">{t.common.empty}</p></div>;

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-4xl font-serif text-[#352D29]">{t.nav.vendors}</h1>
          <p className="text-sm text-[#B9AEA1] mt-1">{currentEvent.title}</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-[#352D29] text-[#F7F4EE] rounded-md text-sm font-medium"
        >
          <Plus size={16} /> {t.vendor.addVendor}
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button onClick={() => setCatFilter('all')}
          className={`px-3 py-1.5 rounded-md text-xs ${catFilter === 'all' ? 'bg-[#352D29] text-[#F7F4EE]' : 'bg-[#FFFEFC] border border-[#E5DFD3] text-[#352D29]'}`}>
          Barchasi
        </button>
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCatFilter(c)}
            className={`px-3 py-1.5 rounded-md text-xs ${catFilter === c ? 'bg-[#352D29] text-[#F7F4EE]' : 'bg-[#FFFEFC] border border-[#E5DFD3] text-[#352D29]'}`}>
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
          <Store className="mx-auto text-[#B9AEA1] mb-3" size={32} />
          <div className="text-[#B9AEA1]">{t.common.empty}</div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(v => (
            <div key={v.id} className="p-5 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3] hover:border-[#D8C29A] transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <div className="text-xs uppercase tracking-wider text-[#A88B58]">{v.category}</div>
                  <h3 className="font-serif text-xl text-[#352D29] mt-1 truncate">{v.name}</h3>
                </div>
                <button onClick={() => toggleFav(v)}
                  className={`p-1.5 rounded ${v.favorite ? 'text-[#A88B58]' : 'text-[#B9AEA1]'}`}>
                  <Star size={16} fill={v.favorite ? 'currentColor' : 'none'} />
                </button>
              </div>
              {v.contactPerson && (
                <div className="text-sm text-[#352D29]/70 mb-1">{v.contactPerson}</div>
              )}
              {v.phone && (
                <div className="text-sm font-mono text-[#B9AEA1] mb-2">{v.phone}</div>
              )}
              <div className="space-y-1 text-sm mt-3 pt-3 border-t border-[#E5DFD3]">
                <div className="flex justify-between">
                  <span className="text-[#B9AEA1]">{t.vendor.priceEstimate}</span>
                  <span className="font-mono text-[#352D29]">{formatCurrency(v.priceEstimate, v.currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#B9AEA1]">{t.vendor.agreedPrice}</span>
                  <span className="font-mono text-[#A88B58]">{formatCurrency(v.agreedPrice, v.currency)}</span>
                </div>
              </div>
              <div className="flex items-center justify-between mt-3">
                <span className={`text-xs px-2 py-1 rounded ${
                  v.paymentStatus === 'paid' ? 'bg-[#929B84]/20 text-[#929B84]' :
                  v.paymentStatus === 'partial' ? 'bg-[#D8C29A]/30 text-[#A88B58]' :
                  'bg-[#C9A5A0]/20 text-[#C9A5A0]'
                }`}>
                  {v.paymentStatus}
                </span>
                <div className="flex gap-1">
                  <button onClick={() => { setEditing(v); setShowForm(true); }}
                    className="p-1.5 hover:bg-[#F7F4EE] rounded text-[#352D29]"><Edit size={14} /></button>
                  <button onClick={() => handleDelete(v)}
                    className="p-1.5 hover:bg-[#F7F4EE] rounded text-[#C9A5A0]"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <VendorForm
          vendor={editing}
          currency={currentEvent.currency}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}
    </div>
  );
}

function VendorForm({ vendor, currency, onSave, onCancel }: {
  vendor: VendorRecord | null;
  currency: string;
  onSave: (data: Partial<VendorRecord>) => void;
  onCancel: () => void;
}) {
  const { t } = useDictionary();
  const [form, setForm] = useState<Partial<VendorRecord>>(
    vendor || { category: 'other', paymentStatus: 'unpaid', currency: currency as VendorRecord['currency'] }
  );
  const set = (k: keyof VendorRecord, v: unknown) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-[#FFFEFC] rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-2xl font-serif text-[#352D29] mb-4">
          {vendor ? t.common.edit : t.vendor.addVendor}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Nomi">
            <input value={form.name || ''} onChange={e => set('name', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Kategoriya">
            <select value={form.category} onChange={e => set('category', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Aloqa shaxsi">
            <input value={form.contactPerson || ''} onChange={e => set('contactPerson', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Telefon">
            <input value={form.phone || ''} onChange={e => set('phone', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label={t.vendor.priceEstimate}>
            <input type="number" value={form.priceEstimate || 0}
              onChange={e => set('priceEstimate', +e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label={t.vendor.agreedPrice}>
            <input type="number" value={form.agreedPrice || 0}
              onChange={e => set('agreedPrice', +e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="To‘lov holati">
            <select value={form.paymentStatus} onChange={e => set('paymentStatus', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm">
              {PAYMENT_STATUSES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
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
