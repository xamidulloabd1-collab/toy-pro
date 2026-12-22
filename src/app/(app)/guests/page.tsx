'use client';
import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Plus, Search, Edit, Trash2, Upload, Users as UsersIcon } from 'lucide-react';
import { db } from '@/lib/database/db';
import { uid } from '@/lib/utils';
import { useAppStore, useDictionary } from '@/stores/app-store';
import { summarizeGuests } from '@/lib/calculations';
import { formatNumber } from '@/lib/formatting';
import type { GuestRecord, GuestGroup, AttendanceStatus, InvitationStatus } from '@/types';
import Papa from 'papaparse';

const GROUPS: GuestGroup[] = ['groom_family','bride_family','relatives','friends','colleagues','other'];
const ATTENDANCE: AttendanceStatus[] = ['pending','confirmed','declined'];
const INVITATIONS: InvitationStatus[] = ['not_sent','sent','delivered'];

const GROUP_COLORS: Record<GuestGroup, string> = {
  groom_family: '#A88B58',
  bride_family: '#C9A5A0',
  relatives: '#929B84',
  friends: '#352D29',
  colleagues: '#B9AEA1',
  other: '#D8C29A',
};

export default function GuestsPage() {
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

  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState<GuestGroup | 'all'>('all');
  const [attendanceFilter, setAttendanceFilter] = useState<AttendanceStatus | 'all'>('all');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<GuestRecord | null>(null);

  const filtered = guests.filter(g => {
    if (query && !g.fullName.toLowerCase().includes(query.toLowerCase()) &&
        !(g.phone || '').includes(query)) return false;
    if (groupFilter !== 'all' && g.group !== groupFilter) return false;
    if (attendanceFilter !== 'all' && g.attendanceStatus !== attendanceFilter) return false;
    return true;
  });

  const stats = summarizeGuests(guests);

  const handleSave = async (data: Partial<GuestRecord>) => {
    if (!currentEvent) return;
    if (editing) {
      await db.guests.update(editing.id, data);
      toast.success(t.common.save);
    } else {
      const dup = guests.find(g =>
        g.fullName.trim().toLowerCase() === (data.fullName || '').trim().toLowerCase() &&
        (g.phone || '') === (data.phone || '')
      );
      if (dup && !confirm('Bu ismli mehmon allaqachon mavjud. Baribir qo‘shilsinmi?')) return;
      const g: GuestRecord = {
        id: uid('gst'), eventId: currentEvent.id,
        fullName: data.fullName || '',
        phone: data.phone || '',
        group: data.group || 'other',
        family: data.family || '',
        accompanying: data.accompanying || 0,
        invitationStatus: data.invitationStatus || 'not_sent',
        attendanceStatus: data.attendanceStatus || 'pending',
        notes: data.notes || '',
        createdAt: new Date().toISOString(),
      };
      await db.guests.add(g);
      toast.success(t.common.add);
    }
    setShowForm(false);
    setEditing(null);
  };

  const handleDelete = async (g: GuestRecord) => {
    if (!confirm(`${g.fullName} — ${t.common.delete}?`)) return;
    await db.guests.delete(g.id);
    toast.success(t.common.delete);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentEvent) return;
    Papa.parse(file, {
      header: true, skipEmptyLines: true,
      complete: async (results) => {
        const rows = results.data as Array<Record<string, string>>;
        let added = 0;
        for (const r of rows) {
          const fullName = r.fullName || r.name || r['F.I.Sh.'] || r['Имя'] || '';
          if (!fullName) continue;
          await db.guests.add({
            id: uid('gst'), eventId: currentEvent.id,
            fullName: fullName.trim(),
            phone: r.phone || '',
            group: (r.group as GuestGroup) || 'other',
            family: r.family || '',
            accompanying: parseInt(r.accompanying || '0') || 0,
            invitationStatus: 'not_sent',
            attendanceStatus: 'pending',
            notes: '',
            createdAt: new Date().toISOString(),
          });
          added++;
        }
        toast.success(`${added} ta mehmon qo‘shildi`);
      },
    });
    e.target.value = '';
  };

  if (!currentEvent) {
    return <div className="max-w-4xl"><p className="text-[#B9AEA1]">{t.common.empty}</p></div>;
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-4xl font-serif text-[#352D29]">{t.nav.guests}</h1>
          <p className="text-sm text-[#B9AEA1] mt-1">{currentEvent.title}</p>
        </div>
        <div className="flex gap-2">
          <label className="flex items-center gap-2 px-4 py-2 rounded-md border border-[#E5DFD3] bg-[#FFFEFC] text-sm cursor-pointer hover:border-[#D8C29A]">
            <Upload size={16} />
            CSV
            <input type="file" accept=".csv" onChange={handleImport} className="hidden" />
          </label>
          <button
            onClick={() => { setEditing(null); setShowForm(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-[#352D29] text-[#F7F4EE] rounded-md text-sm font-medium hover:bg-[#292725]"
          >
            <Plus size={16} /> {t.common.add}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <MiniStat label="Jami taklif" value={formatNumber(stats.invited)} />
        <MiniStat label={t.guest.attendanceStatuses.confirmed} value={formatNumber(stats.confirmed)} color="#929B84" />
        <MiniStat label={t.guest.attendanceStatuses.pending} value={formatNumber(stats.pending)} color="#D8C29A" />
        <MiniStat label={t.guest.attendanceStatuses.declined} value={formatNumber(stats.declined)} color="#C9A5A0" />
      </div>

      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B9AEA1]" size={16} />
          <input
            value={query} onChange={e => setQuery(e.target.value)}
            placeholder={t.common.search + '...'}
            className="w-full pl-9 pr-3 py-2 rounded-md border border-[#E5DFD3] bg-[#FFFEFC] text-sm"
          />
        </div>
        <select value={groupFilter} onChange={e => setGroupFilter(e.target.value as GuestGroup | 'all')}
          className="px-3 py-2 rounded-md border border-[#E5DFD3] bg-[#FFFEFC] text-sm">
          <option value="all">Barcha guruhlar</option>
          {GROUPS.map(g => <option key={g} value={g}>{t.guest.groups[g]}</option>)}
        </select>
        <select value={attendanceFilter} onChange={e => setAttendanceFilter(e.target.value as AttendanceStatus | 'all')}
          className="px-3 py-2 rounded-md border border-[#E5DFD3] bg-[#FFFEFC] text-sm">
          <option value="all">Barcha holatlar</option>
          {ATTENDANCE.map(a => <option key={a} value={a}>{t.guest.attendanceStatuses[a]}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 text-center bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
          <UsersIcon className="mx-auto text-[#B9AEA1] mb-3" size={32} />
          <div className="text-[#B9AEA1]">{t.common.empty}</div>
        </div>
      ) : (
        <div className="bg-[#FFFEFC] rounded-lg border border-[#E5DFD3] overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#F7F4EE] border-b border-[#E5DFD3]">
              <tr>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider text-[#B9AEA1]">{t.guest.fullName}</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider text-[#B9AEA1]">{t.guest.group}</th>
                <th className="text-center px-4 py-3 text-xs uppercase tracking-wider text-[#B9AEA1]">+</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider text-[#B9AEA1]">{t.guest.attendance}</th>
                <th className="text-left px-4 py-3 text-xs uppercase tracking-wider text-[#B9AEA1]">{t.guest.invitation}</th>
                <th className="text-right px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(g => (
                <tr key={g.id} className="border-b border-[#E5DFD3] last:border-0 hover:bg-[#F7F4EE]/50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#352D29]">{g.fullName}</div>
                    {g.phone && <div className="text-xs text-[#B9AEA1] font-mono">{g.phone}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: GROUP_COLORS[g.group] }} />
                      {t.guest.groups[g.group]}
                    </span>
                  </td>
                  <td className="text-center px-4 py-3 font-mono text-[#352D29]">{g.accompanying}</td>
                  <td className="px-4 py-3">
                    <select
                      value={g.attendanceStatus}
                      onChange={async (e) => {
                        await db.guests.update(g.id, { attendanceStatus: e.target.value as AttendanceStatus });
                      }}
                      className="text-xs px-2 py-1 rounded border border-[#E5DFD3] bg-white"
                    >
                      {ATTENDANCE.map(a => <option key={a} value={a}>{t.guest.attendanceStatuses[a]}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={g.invitationStatus}
                      onChange={async (e) => {
                        await db.guests.update(g.id, { invitationStatus: e.target.value as InvitationStatus });
                      }}
                      className="text-xs px-2 py-1 rounded border border-[#E5DFD3] bg-white"
                    >
                      {INVITATIONS.map(i => <option key={i} value={i}>{t.guest.invitationStatuses[i]}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => { setEditing(g); setShowForm(true); }}
                      className="p-1.5 hover:bg-[#F7F4EE] rounded text-[#352D29]" aria-label={t.common.edit}>
                      <Edit size={14} />
                    </button>
                    <button onClick={() => handleDelete(g)}
                      className="p-1.5 hover:bg-[#F7F4EE] rounded text-[#C9A5A0]" aria-label={t.common.delete}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <GuestForm
          guest={editing}
          onSave={handleSave}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}
    </div>
  );
}

function MiniStat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="p-4 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
      <div className="text-xs uppercase tracking-wider text-[#B9AEA1] mb-1">{label}</div>
      <div className="font-mono text-xl" style={{ color: color || '#352D29' }}>{value}</div>
    </div>
  );
}

function GuestForm({ guest, onSave, onCancel }: {
  guest: GuestRecord | null;
  onSave: (data: Partial<GuestRecord>) => void;
  onCancel: () => void;
}) {
  const { t } = useDictionary();
  const [form, setForm] = useState<Partial<GuestRecord>>(
    guest || { group: 'other', attendanceStatus: 'pending', invitationStatus: 'not_sent', accompanying: 0 }
  );
  const set = (k: keyof GuestRecord, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-[#FFFEFC] rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto p-6">
        <h2 className="text-2xl font-serif text-[#352D29] mb-4">
          {guest ? t.common.edit : t.common.add}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label={t.guest.fullName}>
            <input value={form.fullName || ''} onChange={e => set('fullName', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label={t.guest.phone}>
            <input value={form.phone || ''} onChange={e => set('phone', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label={t.guest.group}>
            <select value={form.group} onChange={e => set('group', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm">
              {GROUPS.map(g => <option key={g} value={g}>{t.guest.groups[g]}</option>)}
            </select>
          </Field>
          <Field label={t.guest.family}>
            <input value={form.family || ''} onChange={e => set('family', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label={t.guest.accompanying}>
            <input type="number" min={0} value={form.accompanying || 0}
              onChange={e => set('accompanying', +e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label={t.guest.attendance}>
            <select value={form.attendanceStatus} onChange={e => set('attendanceStatus', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm">
              {ATTENDANCE.map(a => <option key={a} value={a}>{t.guest.attendanceStatuses[a]}</option>)}
            </select>
          </Field>
          <Field label={t.guest.invitation}>
            <select value={form.invitationStatus} onChange={e => set('invitationStatus', e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm">
              {INVITATIONS.map(i => <option key={i} value={i}>{t.guest.invitationStatuses[i]}</option>)}
            </select>
          </Field>
          <Field label={t.guest.notes}>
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
