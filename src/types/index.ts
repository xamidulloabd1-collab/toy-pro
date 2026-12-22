export type EventType =
  | 'wedding' | 'engagement' | 'nikoh' | 'birthday'
  | 'anniversary' | 'family' | 'corporate' | 'private';

export type EventStatus = 'planning' | 'preparation' | 'confirmed' | 'completed' | 'cancelled';

export type Currency = 'UZS' | 'USD' | 'EUR';

export interface EventRecord {
  id: string;
  userId?: string;
  title: string;
  type: EventType;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  address: string;
  expectedGuests: number;
  budget: number;
  currency: Currency;
  description: string;
  coverImage?: string;
  organizerName: string;
  organizerPhone: string;
  status: EventStatus;
  createdAt: string;
  updatedAt: string;
}

export type GuestGroup = "groom_family" | "bride_family" | "relatives" | "friends" | "colleagues" | "other";
export type InvitationStatus = 'not_sent' | 'sent' | 'delivered';
export type AttendanceStatus = 'pending' | 'confirmed' | 'declined';

export interface GuestRecord {
  id: string;
  eventId: string;
  fullName: string;
  phone: string;
  group: GuestGroup;
  family: string;
  accompanying: number;
  invitationStatus: InvitationStatus;
  attendanceStatus: AttendanceStatus;
  tableId?: string;
  notes: string;
  createdAt: string;
}

export type TableShape = 'round' | 'rectangle' | 'oval' | 'square';

export interface TableRecord {
  id: string;
  eventId: string;
  name: string;
  capacity: number;
  shape: TableShape;
  x: number;
  y: number;
  width: number;
  height: number;
  createdAt: string;
}

export type PaymentStatus = 'unpaid' | 'partial' | 'paid';

export interface ExpenseRecord {
  id: string;
  eventId: string;
  title: string;
  category: string;
  planned: number;
  actual: number;
  paid: number;
  currency: Currency;
  dueDate?: string;
  vendorId?: string;
  notes: string;
  createdAt: string;
}

export interface VendorRecord {
  id: string;
  eventId?: string;
  name: string;
  contactPerson: string;
  phone: string;
  category: string;
  address: string;
  description: string;
  priceEstimate: number;
  agreedPrice: number;
  currency: Currency;
  paymentStatus: PaymentStatus;
  favorite: boolean;
  notes: string;
  createdAt: string;
}

export type TimelineStatus = 'planned' | 'in_progress' | 'done' | 'cancelled';

export interface TimelineItem {
  id: string;
  eventId: string;
  title: string;
  startTime: string;
  endTime: string;
  location: string;
  responsible: string;
  description: string;
  status: TimelineStatus;
  order: number;
}

export type Priority = 'low' | 'medium' | 'high';

export interface ChecklistTask {
  id: string;
  eventId: string;
  title: string;
  category: string;
  responsible: string;
  dueDate?: string;
  priority: Priority;
  completed: boolean;
  createdAt: string;
}

export type InvitationTemplate =
  | 'classic_ivory' | 'modern_minimal' | 'floral_garden'
  | 'traditional_uzbek' | 'contemporary_luxury' | 'editorial_typography';

export interface InvitationRecord {
  id: string;
  eventId: string;
  template: InvitationTemplate;
  hostNames: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  address: string;
  message: string;
  dressCode: string;
  primaryColor: string;
  fontFamily: string;
  updatedAt: string;
}
