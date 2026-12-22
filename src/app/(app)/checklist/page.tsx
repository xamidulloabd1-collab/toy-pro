'use client';
import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Plus, Trash2, CheckSquare } from 'lucide-react';
import { db } from '@/lib/database/db';
import { uid } from '@/lib/utils';
import { useAppStore, useDictionary } from '@/stores/app-store';
import { checklistProgress } from '@/lib/calculations';
import type { ChecklistTask, Priority } from '@/types';

const CATEGORIES = ['before','venue','guest','invitations','decoration','catering','clothing','photography','transportation','final'];
const PRIORITIES: Priority[] = ['low','medium','high'];

export default function ChecklistPage() {
  const { t } = useDictionary();
  const { currentEventId, setCurrentEventId } = useAppStore();
  const events = useLiveQuery(() => db.events.toArray(), []) || [];
  const currentEvent = events.find(e => e.id === currentEventId) || events[0];

  useEffect(() => {
    if (!currentEventId && events.length > 0) setCurrentEventId(events[0].id);
  }, [currentEventId, events, setCurrentEventId]);

  const tasks = useLiveQuery(
    () => currentEvent ? db.checklists.where('eventId').equals(currentEvent.id).toArray() : [],
    [currentEvent?.id]
  ) || [];

  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('all');

  const filtered = tasks.filter(t2 => {
    if (filter === 'pending') return !t2.completed;
    if (filter === 'done') return t2.completed;
    return true;
  });
  const cp = checklistProgress(tasks);

  const handleToggle = async (task: ChecklistTask) => {
    await db.checklists.update(task.id, { completed: !task.completed });
  };

  const handleDelete = async (task: ChecklistTask) => {
    if (!confirm(`${task.title} — ${t.common.delete}?`)) return;
    await db.checklists.delete(task.id);
    toast.success(t.common.delete);
  };

  if (!currentEvent) return <div className="max-w-4xl"><p className="text-[#B9AEA1]">{t.common.empty}</p></div>;

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-4xl font-serif text-[#352D29]">{t.nav.checklist}</h1>
          <p className="text-sm text-[#B9AEA1] mt-1">{currentEvent.title}</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#352D29] text-[#F7F4EE] rounded-md text-sm font-medium"
        >
          <Plus size={16} /> {t.checklist.addTask}
        </button>
      </div>

      <div className="p-5 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3] mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-[#352D29]">{t.checklist.progress}</span>
          <span className="font-mono text-[#A88B58]">{cp.pct}% ({cp.done}/{cp.total})</span>
        </div>
        <div className="h-3 bg-[#F7F4EE] rounded-full overflow-hidden">
          <div className="h-full bg-[#929B84] transition-all" style={{ width: `${cp.pct}%` }} />
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        {(['all','pending','done'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-md text-xs ${filter === f ? 'bg-[#352D29] text-[#F7F4EE]' : 'bg-[#FFFEFC] border border-[#E5DFD3] text-[#352D29]'}`}>
            {f === 'all' ? 'Barchasi' : f === 'pending' ? 'Kutilmoqda' : 'Bajarildi'}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
          <CheckSquare className="mx-auto text-[#B9AEA1] mb-3" size={32} />
          <div className="text-[#B9AEA1]">{t.common.empty}</div>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(task => (
            <div key={task.id} className="flex items-center gap-3 p-4 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
              <input type="checkbox" checked={task.completed} onChange={() => handleToggle(task)}
                className="w-4 h-4 accent-[#929B84]" />
              <div className="flex-1">
                <div className={`font-medium ${task.completed ? 'line-through text-[#B9AEA1]' : 'text-[#352D29]'}`}>
                  {task.title}
                </div>
                <div className="text-xs text-[#B9AEA1] mt-1 flex gap-3">
                  <span>{task.category}</span>
                  {task.dueDate && <span className="font-mono">{task.dueDate}</span>}
                </div>
              </div>
              <span className={`text-xs px-2 py-1 rounded ${
                task.priority === 'high' ? 'bg-[#C9A5A0]/20 text-[#C9A5A0]' :
                task.priority === 'medium' ? 'bg-[#D8C29A]/30 text-[#A88B58]' :
                'bg-[#929B84]/20 text-[#929B84]'
              }`}>
                {t.checklist.priorities[task.priority]}
              </span>
              <button onClick={() => handleDelete(task)}
                className="p-1.5 hover:bg-[#F7F4EE] rounded text-[#C9A5A0]">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <TaskForm
          onSave={async (data) => {
            if (!currentEvent) return;
            await db.checklists.add({
              id: uid('chk'), eventId: currentEvent.id,
              title: data.title || '', category: data.category || 'before',
              responsible: data.responsible || '', dueDate: data.dueDate,
              priority: data.priority || 'medium',
              completed: false, createdAt: new Date().toISOString(),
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

function TaskForm({ onSave, onCancel }: {
  onSave: (data: Partial<ChecklistTask>) => void;
  onCancel: () => void;
}) {
  const { t } = useDictionary();
  const [form, setForm] = useState<Partial<ChecklistTask>>({
    category: 'before', priority: 'medium',
  });
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-[#FFFEFC] rounded-lg max-w-xl w-full p-6">
        <h2 className="text-2xl font-serif text-[#352D29] mb-4">{t.checklist.addTask}</h2>
        <div className="grid grid-cols-1 gap-4">
          <Field label="Vazifa">
            <input value={form.title || ''} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Kategoriya">
            <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm">
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </Field>
          <Field label="Mas'ul">
            <input value={form.responsible || ''} onChange={e => setForm(f => ({ ...f, responsible: e.target.value }))}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Muddat">
            <input type="date" value={form.dueDate || ''} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Muhimlik">
            <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value as Priority }))}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm">
              {PRIORITIES.map(p => <option key={p} value={p}>{t.checklist.priorities[p]}</option>)}
            </select>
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
