'use client';
import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Plus, Trash2, Clock, AlertTriangle } from 'lucide-react';
import { db } from '@/lib/database/db';
import { uid } from '@/lib/utils';
import { useAppStore, useDictionary } from '@/stores/app-store';
import { timelineConflicts, toMinutes } from '@/lib/calculations';
import type { TimelineItem, TimelineStatus } from '@/types';

const STATUSES: TimelineStatus[] = ['planned','in_progress','done','cancelled'];

export default function TimelinePage() {
  const { t } = useDictionary();
  const { currentEventId, setCurrentEventId } = useAppStore();
  const events = useLiveQuery(() => db.events.toArray(), []) || [];
  const currentEvent = events.find(e => e.id === currentEventId) || events[0];

  useEffect(() => {
    if (!currentEventId && events.length > 0) setCurrentEventId(events[0].id);
  }, [currentEventId, events, setCurrentEventId]);

  const items = useLiveQuery(
    () => currentEvent ? db.timelines.where('eventId').equals(currentEvent.id).sortBy('order') : [],
    [currentEvent?.id]
  ) || [];

  const [showForm, setShowForm] = useState(false);
  const conflicts = timelineConflicts(items);
  const conflictIds = new Set(conflicts.flat());

  const handleDelete = async (item: TimelineItem) => {
    if (!confirm(`${item.title} — ${t.common.delete}?`)) return;
    await db.timelines.delete(item.id);
    toast.success(t.common.delete);
  };

  const handleStatus = async (item: TimelineItem, status: TimelineStatus) => {
    await db.timelines.update(item.id, { status });
  };

  const handleMove = async (item: TimelineItem, dir: -1 | 1) => {
    const idx = items.findIndex(i => i.id === item.id);
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const other = items[target];
    await db.timelines.update(item.id, { order: other.order });
    await db.timelines.update(other.id, { order: item.order });
  };

  if (!currentEvent) return <div className="max-w-4xl"><p className="text-[#B9AEA1]">{t.common.empty}</p></div>;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-4xl font-serif text-[#352D29]">{t.nav.timeline}</h1>
          <p className="text-sm text-[#B9AEA1] mt-1">{currentEvent.title}</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#352D29] text-[#F7F4EE] rounded-md text-sm font-medium"
        >
          <Plus size={16} /> {t.timeline.addItem}
        </button>
      </div>

      {conflicts.length > 0 && (
        <div className="mb-4 p-4 bg-[#C9A5A0]/10 border border-[#C9A5A0]/30 rounded-lg flex items-start gap-3">
          <AlertTriangle className="text-[#C9A5A0] shrink-0 mt-0.5" size={18} />
          <div className="text-sm text-[#352D29]">
            <strong>{t.timeline.conflict}:</strong> {conflicts.length} ta vaqt to‘qnashuvi aniqlandi.
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="p-12 text-center bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
          <Clock className="mx-auto text-[#B9AEA1] mb-3" size={32} />
          <div className="text-[#B9AEA1]">{t.common.empty}</div>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => {
            const duration = toMinutes(item.endTime) - toMinutes(item.startTime);
            const isConflict = conflictIds.has(item.id);
            return (
              <div key={item.id}
                className={`p-4 bg-[#FFFEFC] rounded-lg border ${isConflict ? 'border-[#C9A5A0]' : 'border-[#E5DFD3]'}`}>
                <div className="flex items-start gap-4">
                  <div className="text-center shrink-0">
                    <div className="font-mono text-lg text-[#A88B58]">{item.startTime}</div>
                    <div className="text-xs text-[#B9AEA1] font-mono">{duration} min</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-[#352D29]">{item.title}</h3>
                      {isConflict && <AlertTriangle size={14} className="text-[#C9A5A0]" />}
                    </div>
                    <div className="text-xs text-[#B9AEA1] flex gap-3 flex-wrap">
                      <span>→ {item.endTime}</span>
                      {item.location && <span>· {item.location}</span>}
                      {item.responsible && <span>· {item.responsible}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={() => handleMove(item, -1)} disabled={idx === 0}
                      className="p-1 hover:bg-[#F7F4EE] rounded text-[#352D29] disabled:opacity-30">↑</button>
                    <button onClick={() => handleMove(item, 1)} disabled={idx === items.length - 1}
                      className="p-1 hover:bg-[#F7F4EE] rounded text-[#352D29] disabled:opacity-30">↓</button>
                  </div>
                  <select value={item.status} onChange={e => handleStatus(item, e.target.value as TimelineStatus)}
                    className="text-xs px-2 py-1 rounded border border-[#E5DFD3] bg-white">
                    {STATUSES.map(s => <option key={s} value={s}>{t.timeline.statuses[s]}</option>)}
                  </select>
                  <button onClick={() => handleDelete(item)}
                    className="p-1.5 hover:bg-[#F7F4EE] rounded text-[#C9A5A0]">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <TimelineForm
          onSave={async (data) => {
            if (!currentEvent) return;
            const maxOrder = items.reduce((m, i) => Math.max(m, i.order), -1);
            await db.timelines.add({
              id: uid('tml'), eventId: currentEvent.id,
              title: data.title || '',
              startTime: data.startTime || '18:00',
              endTime: data.endTime || '19:00',
              location: data.location || '', responsible: data.responsible || '',
              description: data.description || '',
              status: 'planned', order: maxOrder + 1,
            });
            toast.success(t.common.add);
            setShowForm(false);
          }}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
}

function TimelineForm({ onSave, onCancel }: {
  onSave: (data: Partial<TimelineItem>) => void;
  onCancel: () => void;
}) {
  const { t } = useDictionary();
  const [form, setForm] = useState<Partial<TimelineItem>>({
    startTime: '18:00', endTime: '19:00',
  });
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-[#FFFEFC] rounded-lg max-w-xl w-full p-6">
        <h2 className="text-2xl font-serif text-[#352D29] mb-4">{t.timeline.addItem}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="Nomi">
            <input value={form.title || ''} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm md:col-span-2" />
          </Field>
          <Field label="Boshlanish">
            <input type="time" value={form.startTime || ''}
              onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Tugash">
            <input type="time" value={form.endTime || ''}
              onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Joy">
            <input value={form.location || ''}
              onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Mas'ul">
            <input value={form.responsible || ''}
              onChange={e => setForm(f => ({ ...f, responsible: e.target.value }))}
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
