'use client';
import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { db } from '@/lib/database/db';
import { uid } from '@/lib/utils';
import { useDictionary, useAppStore } from '@/stores/app-store';
import { useAuthStore } from '@/stores/auth-store';
import { formatDate, formatCurrency, daysUntil } from '@/lib/formatting';
import type { EventRecord, EventType, EventStatus } from '@/types';

const EVENT_TYPES: EventType[] = ['wedding','engagement','nikoh','birthday','anniversary','family','corporate','private'];
const EVENT_STATUSES: EventStatus[] = ['planning','preparation','confirmed','completed','cancelled'];

export default function EventsPage() {
  const { t } = useDictionary();
  const { setCurrentEventId, currentEventId } = useAppStore();
  const { user } = useAuthStore();

  const events = useLiveQuery(
    () => user ? db.events.where('userId').equals(user.id).toArray() : [],
    [user?.id]
  ) || [];

  const [query, setQuery] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<EventRecord | null>(null);

  useEffect(() => {
    if (events.length > 0 && !currentEventId) {
      setCurrentEventId(events[0].id);
    }
  }, [events, currentEventId, setCurrentEventId]);

  const filtered = events.filter(e =>
    e.title.toLowerCase().includes(query.toLowerCase()) ||
    e.venue.toLowerCase().includes(query.toLowerCase())
  );

  const handleSave = async (data: Partial<EventRecord>) => {
    if (!user) return;
    if (editing) {
      await db.events.update(editing.id, { ...data, updatedAt: new Date().toISOString() });
      toast.success(t.common.save);
    } else {
      const id = uid('evt');
      const ev: EventRecord = {
        id, userId: user.id,
        title: data.title || 'Yangi to‘y', type: data.type || 'wedding',
        date: data.date || new Date().toISOString().slice(0, 10),
        startTime: data.startTime || '18:00', endTime: data.endTime || '23:00',
        venue: data.venue || '', address: data.address || '',
        expectedGuests: data.expectedGuests || 100,
        budget: data.budget || 0, currency: data.currency || 'UZS',
        description: data.description || '',
        organizerName: data.organizerName || user.fullName,
        organizerPhone: data.organizerPhone || user.phone || '',
        status: data.status || 'planning',
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      };
      await db.events.add(ev);
      setCurrentEventId(id);
      toast.success(t.common.save);
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleDelete = async (ev: EventRecord) => {
    if (!confirm(`${ev.title} — ${t.common.delete}?`)) return;
    const tables = [
      db.events, db.guests, db.seatingTables, db.expenses,
      db.vendors, db.timelines, db.checklists, db.invitations,
    ];
    await db.transaction('rw', tables, async () => {
      await db.events.delete(ev.id);
      await db.guests.where('eventId').equals(ev.id).delete();
      await db.seatingTables.where('eventId').equals(ev.id).delete();
      await db.expenses.where('eventId').equals(ev.id).delete();
      await db.vendors.where('eventId').equals(ev.id).delete();
      await db.timelines.where('eventId').equals(ev.id).delete();
      await db.checklists.where('eventId').equals(ev.id).delete();
      await db.invitations.where('eventId').equals(ev.id).delete();
    });
    if (currentEventId === ev.id) setCurrentEventId(null);
    toast.success(t.common.delete);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-4xl font-serif text-[#352D29]">{t.nav.events}</h1>
          {user && <p className="text-sm text-[#B9AEA1] mt-1">{user.fullName} · {events.length} ta to‘y</p>}
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-[#352D29] text-[#F7F4EE] rounded-md text-sm font-medium hover:bg-[#292725] btn-press"
        >
          <Plus size={16} /> {t.event.createEvent}
        </button>
      </div>

      <div className="relative max-w-md mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B9AEA1]" size={16} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.common.search + '...'}
          className="w-full pl-9 pr-3 py-2 rounded-md border border-[#E5DFD3] bg-[#FFFEFC] text-sm"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
          <div className="text-[#B9AEA1] mb-4">{t.common.empty}</div>
          <button onClick={() => { setEditing(null); setShowForm(true); }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#352D29] text-[#F7F4EE] rounded-md text-sm">
            <Plus size={16} /> {t.event.createEvent}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 stagger">
          {filtered.map((ev) => {
            const days = daysUntil(ev.date);
            const active = ev.id === currentEventId;
            return (
              <div
                key={ev.id}
                className={`p-5 rounded-lg border bg-[#FFFEFC] transition-all hover-lift ${active ? 'border-[#A88B58] shadow-md' : 'border-[#E5DFD3]'}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#A88B58]">
                      {t.event.types[ev.type]}
                    </div>
                    <h3 className="font-serif text-xl text-[#352D29] mt-1">{ev.title}</h3>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => { setEditing(ev); setShowForm(true); }}
                      className="p-1.5 hover:bg-[#F7F4EE] rounded text-[#352D29] btn-press"><Edit size={14} /></button>
                    <button onClick={() => handleDelete(ev)}
                      className="p-1.5 hover:bg-[#F7F4EE] rounded text-[#C9A5A0] btn-press"><Trash2 size={14} /></button>
                  </div>
                </div>
                <div className="space-y-1 text-sm text-[#352D29]/70">
                  <div>{formatDate(ev.date)}</div>
                  <div>{ev.venue}</div>
                  <div className="font-mono">{formatCurrency(ev.budget, ev.currency)}</div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs px-2 py-1 rounded bg-[#F7F4EE] text-[#352D29]">
                    {t.event.statuses[ev.status]}
                  </span>
                  <button
                    onClick={() => setCurrentEventId(ev.id)}
                    className="text-xs text-[#A88B58] hover:underline btn-press"
                  >
                    {active ? '✓ Faol' : 'Tanlash'}
                  </button>
                </div>
                {days > 0 && days < 60 && (
                  <div className="mt-2 text-xs font-mono text-[#A88B58]">
                    {days} {t.event.daysLeft}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <EventForm event={editing} onSave={handleSave} onCancel={() => { setShowForm(false); setEditing(null); }} />
      )}
    </div>
  );
}

function EventForm({ event, onSave, onCancel }: {
  event: EventRecord | null;
  onSave: (data: Partial<EventRecord>) => void;
  onCancel: () => void;
}) {
  const { t } = useDictionary();
  const [form, setForm] = useState<Partial<EventRecord>>(
    event || {
      type: 'wedding', status: 'planning', currency: 'UZS',
      date: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      startTime: '18:00', endTime: '23:00',
    }
  );
  const set = (k: keyof EventRecord, v: unknown) => setForm(f => ({ ...f, [k]: v }));
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-[#FFFEFC] rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 animate-scale-in">
        <h2 className="text-2xl font-serif text-[#352D29] mb-4">
          {event ? t.common.edit : t.event.createEvent}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label={t.event.title}><input value={form.title || ''} onChange={e => set('title', e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" /></Field>
          <Field label={t.event.type}>
            <select value={form.type} onChange={e => set('type', e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm">
              {EVENT_TYPES.map(ty => <option key={ty} value={ty}>{t.event.types[ty]}</option>)}
            </select>
          </Field>
          <Field label={t.event.date}><input type="date" value={form.date || ''} onChange={e => set('date', e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" /></Field>
          <Field label={t.event.status}>
            <select value={form.status} onChange={e => set('status', e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm">
              {EVENT_STATUSES.map(st => <option key={st} value={st}>{t.event.statuses[st]}</option>)}
            </select>
          </Field>
          <Field label={t.event.startTime}><input type="time" value={form.startTime || ''} onChange={e => set('startTime', e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" /></Field>
          <Field label={t.event.endTime}><input type="time" value={form.endTime || ''} onChange={e => set('endTime', e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" /></Field>
          <Field label={t.event.venue}><input value={form.venue || ''} onChange={e => set('venue', e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" /></Field>
          <Field label={t.event.address}><input value={form.address || ''} onChange={e => set('address', e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" /></Field>
          <Field label={t.event.expectedGuests}><input type="number" value={form.expectedGuests || 0} onChange={e => set('expectedGuests', +e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" /></Field>
          <Field label={t.event.budget}><input type="number" value={form.budget || 0} onChange={e => set('budget', +e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" /></Field>
          <Field label={t.event.organizer}><input value={form.organizerName || ''} onChange={e => set('organizerName', e.target.value)} className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" /></Field>
          <Field label={t.event.description}><textarea value={form.description || ''} onChange={e => set('description', e.target.value)} rows={2} className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" /></Field>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onCancel} className="px-4 py-2 rounded-md border border-[#E5DFD3] text-sm btn-press">{t.common.cancel}</button>
          <button onClick={() => onSave(form)} className="px-4 py-2 rounded-md bg-[#352D29] text-[#F7F4EE] text-sm btn-press">{t.common.save}</button>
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
