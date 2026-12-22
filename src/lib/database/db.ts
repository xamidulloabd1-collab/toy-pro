import Dexie, { type Table } from 'dexie';
import type {
  EventRecord, GuestRecord, TableRecord, ExpenseRecord,
  VendorRecord, TimelineItem, ChecklistTask, InvitationRecord
} from '@/types';
import type { UserRecord } from '@/types/auth';

export class ToyyproDB extends Dexie {
  users!: Table<UserRecord, string>;
  events!: Table<EventRecord, string>;
  guests!: Table<GuestRecord, string>;
  seatingTables!: Table<TableRecord, string>;
  expenses!: Table<ExpenseRecord, string>;
  vendors!: Table<VendorRecord, string>;
  timelines!: Table<TimelineItem, string>;
  checklists!: Table<ChecklistTask, string>;
  invitations!: Table<InvitationRecord, string>;

  constructor() {
    super('toyypro_db');
    this.version(3).stores({
      users: 'id, email',
      events: 'id, userId, title, type, status, date',
      guests: 'id, eventId, group, attendanceStatus, tableId',
      seatingTables: 'id, eventId',
      expenses: 'id, eventId, category',
      vendors: 'id, eventId, category',
      timelines: 'id, eventId, order',
      checklists: 'id, eventId, completed, category',
      invitations: 'id, eventId',
    });
  }
}

export const db = new ToyyproDB();
