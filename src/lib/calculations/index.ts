import Decimal from 'decimal.js';
import type { ExpenseRecord, GuestRecord, ChecklistTask, TimelineItem } from '@/types';

export function summarizeGuests(guests: GuestRecord[]) {
  const invited = guests.reduce((s, g) => s + 1 + (g.accompanying || 0), 0);
  const confirmed = guests
    .filter(g => g.attendanceStatus === 'confirmed')
    .reduce((s, g) => s + 1 + (g.accompanying || 0), 0);
  const pending = guests.filter(g => g.attendanceStatus === 'pending').length;
  const declined = guests.filter(g => g.attendanceStatus === 'declined').length;
  const attendancePct = invited ? Math.round((confirmed / invited) * 100) : 0;
  return { invited, confirmed, pending, declined, attendancePct };
}

export function summarizeBudget(expenses: ExpenseRecord[], totalBudget: number) {
  let planned = new Decimal(0);
  let actual = new Decimal(0);
  let paid = new Decimal(0);
  for (const e of expenses) {
    planned = planned.plus(e.planned || 0);
    actual = actual.plus(e.actual || 0);
    paid = paid.plus(e.paid || 0);
  }
  const outstanding = actual.minus(paid);
  const remaining = new Decimal(totalBudget).minus(actual);
  const paymentPct = actual.gt(0) ? paid.div(actual).mul(100).toNumber() : 0;
  return {
    planned: planned.toNumber(),
    actual: actual.toNumber(),
    paid: paid.toNumber(),
    outstanding: Math.max(0, outstanding.toNumber()),
    remaining: remaining.toNumber(),
    paymentPct: Math.round(paymentPct),
  };
}

export function checklistProgress(tasks: ChecklistTask[]) {
  const total = tasks.length;
  const done = tasks.filter(t => t.completed).length;
  return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
}

export function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function timelineConflicts(items: TimelineItem[]): Array<[string, string]> {
  const conflicts: Array<[string, string]> = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (!a.startTime || !a.endTime || !b.startTime || !b.endTime) continue;
      const as = toMinutes(a.startTime), ae = toMinutes(a.endTime);
      const bs = toMinutes(b.startTime), be = toMinutes(b.endTime);
      if (as < be && bs < ae) conflicts.push([a.id, b.id]);
    }
  }
  return conflicts;
}
