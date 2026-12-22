'use client';
import { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Save, Copy, Download, Eye } from 'lucide-react';
import { db } from '@/lib/database/db';
import { uid } from '@/lib/utils';
import { useAppStore, useDictionary } from '@/stores/app-store';
import { formatDate } from '@/lib/formatting';
import type { InvitationRecord, InvitationTemplate } from '@/types';

const TEMPLATES: Array<{ id: InvitationTemplate; name: string; bg: string; fg: string; accent: string; serif: boolean }> = [
  { id: 'classic_ivory', name: 'Classic Ivory', bg: '#F7F4EE', fg: '#352D29', accent: '#A88B58', serif: true },
  { id: 'modern_minimal', name: 'Modern Minimal', bg: '#FFFEFC', fg: '#292725', accent: '#929B84', serif: false },
  { id: 'floral_garden', name: 'Floral Garden', bg: '#F0F4EC', fg: '#352D29', accent: '#929B84', serif: true },
  { id: 'traditional_uzbek', name: 'Traditional Uzbek', bg: '#3A2E26', fg: '#F7F4EE', accent: '#D8C29A', serif: true },
  { id: 'contemporary_luxury', name: 'Contemporary Luxury', bg: '#292725', fg: '#D8C29A', accent: '#A88B58', serif: true },
  { id: 'editorial_typography', name: 'Editorial Typography', bg: '#FFFEFC', fg: '#352D29', accent: '#C9A5A0', serif: false },
];

export default function InvitationsPage() {
  const { t } = useDictionary();
  const { currentEventId, setCurrentEventId } = useAppStore();
  const events = useLiveQuery(() => db.events.toArray(), []) || [];
  const currentEvent = events.find(e => e.id === currentEventId) || events[0];

  useEffect(() => {
    if (!currentEventId && events.length > 0) setCurrentEventId(events[0].id);
  }, [currentEventId, events, setCurrentEventId]);

  const invitation = useLiveQuery(
    () => currentEvent ? db.invitations.where('eventId').equals(currentEvent.id).first() : undefined,
    [currentEvent?.id]
  );

  const [draft, setDraft] = useState<InvitationRecord | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (invitation) {
      setDraft(invitation);
    } else if (currentEvent) {
      setDraft({
        id: uid('inv'),
        eventId: currentEvent.id,
        template: 'classic_ivory',
        hostNames: currentEvent.organizerName || '',
        title: currentEvent.title,
        date: currentEvent.date,
        time: currentEvent.startTime,
        venue: currentEvent.venue,
        address: currentEvent.address,
        message: "Sizni aziz to‘yimizga taklif qilamiz!",
        dressCode: '',
        primaryColor: '#A88B58',
        fontFamily: 'Cormorant Garamond',
        updatedAt: new Date().toISOString(),
      });
    }
  }, [invitation, currentEvent]);

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    try {
      const existing = await db.invitations.where('eventId').equals(draft.eventId).first();
      if (existing) {
        await db.invitations.update(existing.id, { ...draft, updatedAt: new Date().toISOString() });
      } else {
        await db.invitations.add({ ...draft, updatedAt: new Date().toISOString() });
      }
      toast.success(t.common.save);
    } catch (e) {
      console.error(e);
      toast.error('Saqlashda xato');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyText = () => {
    if (!draft) return;
    const text = `${draft.title}\n${formatDate(draft.date)} — ${draft.time}\n${draft.venue}\n${draft.address}\n\n${draft.message}`;
    navigator.clipboard.writeText(text);
    toast.success('Matn nusxalandi');
  };

  const handlePrint = () => {
    if (!draft) return;
    const tpl = TEMPLATES.find(t2 => t2.id === draft.template) || TEMPLATES[0];
    const html = `
      <html><head><title>${draft.title}</title>
      <style>
        body { margin: 0; font-family: 'Georgia', serif; background: ${tpl.bg}; color: ${tpl.fg}; }
        .card { max-width: 700px; margin: 40px auto; padding: 60px 40px; text-align: center; border: 2px solid ${tpl.accent}; }
        h1 { font-size: 42px; margin: 0 0 20px; color: ${tpl.accent}; }
        .date { font-size: 22px; margin: 20px 0; }
        .venue { font-size: 18px; margin: 10px 0; }
        .msg { font-size: 16px; margin-top: 30px; font-style: italic; }
      </style></head><body>
      <div class="card">
        <h1>${draft.title}</h1>
        <div class="date">${formatDate(draft.date)} — ${draft.time}</div>
        <div class="venue">${draft.venue}</div>
        <div class="venue">${draft.address}</div>
        <div class="msg">${draft.message}</div>
      </div>
      </body></html>
    `;
    const w = window.open('', '_blank');
    if (w) {
      w.document.write(html);
      w.document.close();
      setTimeout(() => w.print(), 300);
    }
  };

  if (!currentEvent || !draft) {
    return <div className="max-w-4xl"><p className="text-[#B9AEA1]">{t.common.empty}</p></div>;
  }

  const tpl = TEMPLATES.find(t2 => t2.id === draft.template) || TEMPLATES[0];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-4xl font-serif text-[#352D29]">{t.nav.invitations}</h1>
          <p className="text-sm text-[#B9AEA1] mt-1">{currentEvent.title}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleCopyText}
            className="flex items-center gap-2 px-4 py-2 rounded-md border border-[#E5DFD3] bg-[#FFFEFC] text-sm">
            <Copy size={16} /> Nusxa
          </button>
          <button onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 rounded-md border border-[#E5DFD3] bg-[#FFFEFC] text-sm">
            <Download size={16} /> Chop etish (PDF)
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-[#352D29] text-[#F7F4EE] rounded-md text-sm font-medium disabled:opacity-50">
            <Save size={16} /> {saving ? '...' : t.common.save}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-[#B9AEA1] mb-2">Shablon</label>
            <div className="grid grid-cols-2 gap-2">
              {TEMPLATES.map(tp => (
                <button key={tp.id}
                  onClick={() => setDraft({ ...draft, template: tp.id, primaryColor: tp.accent })}
                  className={`p-3 rounded-md border-2 text-left transition-all ${draft.template === tp.id ? 'border-[#A88B58]' : 'border-[#E5DFD3]'}`}
                  style={{ background: tp.bg, color: tp.fg }}>
                  <div className="text-xs font-semibold mb-1">{tp.name}</div>
                  <div className="h-1" style={{ background: tp.accent }} />
                </button>
              ))}
            </div>
          </div>

          <Field label="Tashkilotchilar (er-xotin yoki mehmon)">
            <input value={draft.hostNames} onChange={e => setDraft({ ...draft, hostNames: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Sarlavha">
            <input value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Sana">
              <input type="date" value={draft.date} onChange={e => setDraft({ ...draft, date: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
            </Field>
            <Field label="Vaqt">
              <input type="time" value={draft.time} onChange={e => setDraft({ ...draft, time: e.target.value })}
                className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
            </Field>
          </div>
          <Field label="Joy">
            <input value={draft.venue} onChange={e => setDraft({ ...draft, venue: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Manzil">
            <input value={draft.address} onChange={e => setDraft({ ...draft, address: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Xabar">
            <textarea value={draft.message} onChange={e => setDraft({ ...draft, message: e.target.value })}
              rows={3} className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
          <Field label="Dress code (ixtiyoriy)">
            <input value={draft.dressCode} onChange={e => setDraft({ ...draft, dressCode: e.target.value })}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </Field>
        </div>

        <div className="lg:col-span-3">
          <div className="flex items-center gap-2 mb-2 text-sm text-[#B9AEA1]">
            <Eye size={14} /> Live preview
          </div>
          <div className="p-4 bg-[#F7F4EE] rounded-lg">
            <div className="rounded-lg border-2 p-10 text-center max-w-xl mx-auto"
              style={{ background: tpl.bg, borderColor: tpl.accent, color: tpl.fg }}>
              {draft.hostNames && (
                <div className="text-sm uppercase tracking-widest mb-4" style={{ color: tpl.accent }}>
                  {draft.hostNames}
                </div>
              )}
              <div className="text-xs mb-6" style={{ color: tpl.accent }}>
                ✦ ✦ ✦
              </div>
              <h2 className={`text-4xl mb-6 ${tpl.serif ? 'font-serif' : ''}`}
                style={{ color: tpl.accent, fontStyle: tpl.serif ? 'normal' : 'normal' }}>
                {draft.title}
              </h2>
              <div className="text-lg mb-2 font-mono">{formatDate(draft.date)}</div>
              <div className="text-lg mb-6 font-mono">{draft.time}</div>
              <div className="text-base mb-1">{draft.venue}</div>
              <div className="text-sm mb-6" style={{ color: tpl.accent }}>{draft.address}</div>
              <div className="text-sm italic max-w-md mx-auto mb-4">{draft.message}</div>
              {draft.dressCode && (
                <div className="text-xs mt-6">Dress code: {draft.dressCode}</div>
              )}
            </div>
          </div>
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
