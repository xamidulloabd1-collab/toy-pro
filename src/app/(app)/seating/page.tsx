'use client';
import { useState, useEffect, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { toast } from 'sonner';
import { Plus, Trash2, Users as UsersIcon, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { db } from '@/lib/database/db';
import { uid } from '@/lib/utils';
import { useAppStore, useDictionary } from '@/stores/app-store';
import type { TableRecord, GuestRecord, TableShape } from '@/types';

const SHAPES: TableShape[] = ['round', 'rectangle', 'oval', 'square'];

export default function SeatingPage() {
  const { t } = useDictionary();
  const { currentEventId, setCurrentEventId } = useAppStore();
  const events = useLiveQuery(() => db.events.toArray(), []) || [];
  const currentEvent = events.find(e => e.id === currentEventId) || events[0];

  useEffect(() => {
    if (!currentEventId && events.length > 0) setCurrentEventId(events[0].id);
  }, [currentEventId, events, setCurrentEventId]);

  const tables = useLiveQuery(
    () => currentEvent ? db.seatingTables.where('eventId').equals(currentEvent.id).toArray() : [],
    [currentEvent?.id]
  ) || [];
  const guests = useLiveQuery(
    () => currentEvent ? db.guests.where('eventId').equals(currentEvent.id).toArray() : [],
    [currentEvent?.id]
  ) || [];

  const [zoom, setZoom] = useState(1);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedTable, setSelectedTable] = useState<string | null>(null);
  const [showTableForm, setShowTableForm] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);

  const assignedGuests = new Set(guests.filter(g => g.tableId).map(g => g.id));
  const unassigned = guests.filter(g => !g.tableId);

  const getGuestsForTable = (tableId: string) => guests.filter(g => g.tableId === tableId);
  const getTableOccupancy = (tableId: string) => {
    const gs = getGuestsForTable(tableId);
    return gs.reduce((s, g) => s + 1 + (g.accompanying || 0), 0);
  };

  const handleMouseDown = (e: React.MouseEvent, table: TableRecord) => {
    if ((e.target as HTMLElement).tagName === 'BUTTON') return;
    setDragging(table.id);
    setDragStart({ x: e.clientX - table.x * zoom, y: e.clientY - table.y * zoom });
    setSelectedTable(table.id);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragging) return;
    const newX = (e.clientX - dragStart.x) / zoom;
    const newY = (e.clientY - dragStart.y) / zoom;
    db.seatingTables.update(dragging, {
      x: Math.round(newX / 10) * 10,
      y: Math.round(newY / 10) * 10,
    });
  };

  const handleMouseUp = () => setDragging(null);

  const addTable = async (data: { name: string; capacity: number; shape: TableShape }) => {
    if (!currentEvent) return;
    const maxX = tables.reduce((m, t2) => Math.max(m, t2.x + t2.width), 0);
    const w = data.shape === 'rectangle' ? 200 : 120;
    const h = data.shape === 'rectangle' ? 80 : 120;
    await db.seatingTables.add({
      id: uid('tbl'), eventId: currentEvent.id,
      name: data.name, capacity: data.capacity, shape: data.shape,
      x: Math.min(800, maxX + 40), y: 100,
      width: w, height: h,
      createdAt: new Date().toISOString(),
    });
    toast.success(t.common.add);
  };

  const deleteTable = async (table: TableRecord) => {
    if (!confirm(`${table.name} — ${t.common.delete}?`)) return;
    await db.transaction('rw', db.seatingTables, db.guests, async () => {
      await db.guests.where('tableId').equals(table.id).modify({ tableId: undefined });
      await db.seatingTables.delete(table.id);
    });
    toast.success(t.common.delete);
  };

  const assignGuest = async (guest: GuestRecord, tableId: string) => {
    const table = tables.find(t2 => t2.id === tableId);
    if (!table) return;
    const occ = getTableOccupancy(tableId);
    const guestSize = 1 + (guest.accompanying || 0);
    if (occ + guestSize > table.capacity) {
      toast.error(`${table.name}: ${t.seating.overCapacity}! (${occ + guestSize}/${table.capacity})`);
      return;
    }
    await db.guests.update(guest.id, { tableId });
    toast.success(`${guest.fullName} → ${table.name}`);
  };

  const unassignGuest = async (guest: GuestRecord) => {
    await db.guests.update(guest.id, { tableId: undefined });
  };

  if (!currentEvent) return <div className="max-w-4xl"><p className="text-[#B9AEA1]">{t.common.empty}</p></div>;

  return (
    <div className="max-w-full">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div>
          <h1 className="text-4xl font-serif text-[#352D29]">{t.nav.seating}</h1>
          <p className="text-sm text-[#B9AEA1] mt-1">{currentEvent.title}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setZoom(z => Math.max(0.5, z - 0.1))}
            className="p-2 rounded-md border border-[#E5DFD3] bg-[#FFFEFC]"><ZoomOut size={16} /></button>
          <span className="px-3 py-2 text-sm font-mono bg-[#FFFEFC] border border-[#E5DFD3] rounded-md">
            {Math.round(zoom * 100)}%
          </span>
          <button onClick={() => setZoom(z => Math.min(2, z + 0.1))}
            className="p-2 rounded-md border border-[#E5DFD3] bg-[#FFFEFC]"><ZoomIn size={16} /></button>
          <button onClick={() => setZoom(1)}
            className="p-2 rounded-md border border-[#E5DFD3] bg-[#FFFEFC]"><RotateCcw size={16} /></button>
          <button onClick={() => setShowTableForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[#352D29] text-[#F7F4EE] rounded-md text-sm font-medium">
            <Plus size={16} /> {t.seating.addTable}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3">
          <div
            ref={canvasRef}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="relative bg-[#FFFEFC] border border-[#E5DFD3] rounded-lg overflow-auto"
            style={{
              height: '600px',
              backgroundImage: 'radial-gradient(circle, #E5DFD3 1px, transparent 1px)',
              backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
            }}
          >
            <div style={{ transform: `scale(${zoom})`, transformOrigin: 'top left', position: 'relative', minWidth: '1000px', minHeight: '800px' }}>
              {tables.map(table => {
                const occ = getTableOccupancy(table.id);
                const over = occ > table.capacity;
                return (
                  <div
                    key={table.id}
                    onMouseDown={(e) => handleMouseDown(e, table)}
                    onClick={() => setSelectedTable(table.id)}
                    style={{
                      position: 'absolute',
                      left: table.x, top: table.y,
                      width: table.width, height: table.height,
                      cursor: dragging === table.id ? 'grabbing' : 'grab',
                    }}
                    className={`rounded-lg border-2 flex flex-col items-center justify-center text-center select-none transition-shadow ${
                      over ? 'border-[#C9A5A0] bg-[#C9A5A0]/10' :
                      selectedTable === table.id ? 'border-[#A88B58] bg-[#D8C29A]/20' :
                      'border-[#D8C29A] bg-[#F7F4EE] hover:shadow-md'
                    } ${table.shape === 'round' ? 'rounded-full' : ''}`}
                  >
                    <div className="font-medium text-xs text-[#352D29]">{table.name}</div>
                    <div className={`text-xs font-mono ${over ? 'text-[#C9A5A0]' : 'text-[#A88B58]'}`}>
                      {occ}/{table.capacity}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
            <h3 className="font-medium text-[#352D29] mb-3 flex items-center gap-2">
              <UsersIcon size={16} /> {t.seating.unassigned} ({unassigned.length})
            </h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {unassigned.length === 0 && <div className="text-xs text-[#B9AEA1]">Barcha mehmonlar joylashtirildi</div>}
              {unassigned.map(g => (
                <div key={g.id} className="p-2 bg-[#F7F4EE] rounded text-xs">
                  <div className="font-medium text-[#352D29]">{g.fullName}</div>
                  <div className="text-[#B9AEA1]">+{g.accompanying}</div>
                  <select
                    onChange={e => e.target.value && assignGuest(g, e.target.value)}
                    className="mt-1 w-full text-xs px-1 py-1 rounded border border-[#E5DFD3] bg-white"
                    defaultValue=""
                  >
                    <option value="">Stolga biriktirish...</option>
                    {tables.map(t2 => (
                      <option key={t2.id} value={t2.id}>{t2.name} ({getTableOccupancy(t2.id)}/{t2.capacity})</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {selectedTable && (() => {
            const t2 = tables.find(x => x.id === selectedTable);
            if (!t2) return null;
            const gs = getGuestsForTable(t2.id);
            return (
              <div className="p-4 bg-[#FFFEFC] rounded-lg border border-[#E5DFD3]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-[#352D29]">{t2.name}</h3>
                  <button onClick={() => deleteTable(t2)} className="text-[#C9A5A0]"><Trash2 size={14} /></button>
                </div>
                <div className="text-xs text-[#B9AEA1] mb-2">
                  {getTableOccupancy(t2.id)} / {t2.capacity}
                </div>
                <div className="space-y-1">
                  {gs.map(g => (
                    <div key={g.id} className="flex items-center justify-between text-xs p-1.5 bg-[#F7F4EE] rounded">
                      <span>{g.fullName}</span>
                      <button onClick={() => unassignGuest(g)} className="text-[#C9A5A0]">×</button>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {showTableForm && (
        <TableForm onSave={async (d) => { await addTable(d); setShowTableForm(false); }}
          onCancel={() => setShowTableForm(false)} />
      )}
    </div>
  );
}

function TableForm({ onSave, onCancel }: {
  onSave: (data: { name: string; capacity: number; shape: TableShape }) => void;
  onCancel: () => void;
}) {
  const { t } = useDictionary();
  const [name, setName] = useState('Stol');
  const [capacity, setCapacity] = useState(10);
  const [shape, setShape] = useState<TableShape>('round');

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-[#FFFEFC] rounded-lg max-w-md w-full p-6">
        <h2 className="text-2xl font-serif text-[#352D29] mb-4">{t.seating.addTable}</h2>
        <div className="space-y-3">
          <label className="block">
            <span className="text-xs uppercase text-[#B9AEA1]">Nomi</span>
            <input value={name} onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </label>
          <label className="block">
            <span className="text-xs uppercase text-[#B9AEA1]">{t.seating.capacity}</span>
            <input type="number" min={1} value={capacity} onChange={e => setCapacity(+e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm" />
          </label>
          <label className="block">
            <span className="text-xs uppercase text-[#B9AEA1]">Shakl</span>
            <select value={shape} onChange={e => setShape(e.target.value as TableShape)}
              className="w-full px-3 py-2 rounded-md border border-[#E5DFD3] text-sm">
              {SHAPES.map(s => <option key={s} value={s}>{t.seating.shapes[s]}</option>)}
            </select>
          </label>
        </div>
        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onCancel} className="px-4 py-2 rounded-md border border-[#E5DFD3] text-sm">{t.common.cancel}</button>
          <button onClick={() => onSave({ name, capacity, shape })}
            className="px-4 py-2 rounded-md bg-[#352D29] text-[#F7F4EE] text-sm">{t.common.save}</button>
        </div>
      </div>
    </div>
  );
}
