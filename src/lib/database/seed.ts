import { db } from './db';
import { uid } from '@/lib/utils';
import type { EventRecord } from '@/types';

export async function seedDemoDataForUser(userId: string, organizerName: string) {
  const existing = await db.events.where('userId').equals(userId).count();
  if (existing > 0) return;

  const now = new Date();
  const futureDate = new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000)
    .toISOString().slice(0, 10);

  const eventId = uid('evt');
  const event: EventRecord = {
    id: eventId,
    userId,
    title: `${organizerName} to‘yi (demo)`,
    type: 'wedding',
    date: futureDate,
    startTime: '18:00',
    endTime: '23:00',
    venue: 'Registon saroyi',
    address: "Samarqand sh., Registon ko‘chasi 1",
    expectedGuests: 250,
    budget: 180000000,
    currency: 'UZS',
    description: "Demo to‘y — barcha ma'lumotlar namunaviy.",
    organizerName,
    organizerPhone: '+998901234567',
    status: 'preparation',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await db.events.add(event);

  const guests = [
    { fullName: "Akmal Karimov", group: "groom_family" as const, accompanying: 2 },
    { fullName: "Zulfiya Rasulova", group: "bride_family" as const, accompanying: 3 },
    { fullName: "Bobur Alimov", group: "friends" as const, accompanying: 1 },
    { fullName: "Nilufar Yusupova", group: "relatives" as const, accompanying: 0 },
    { fullName: "Sardor Toshmatov", group: "colleagues" as const, accompanying: 1 },
    { fullName: "Malika Ismoilova", group: "friends" as const, accompanying: 2 },
  ];
  for (const g of guests) {
    await db.guests.add({
      id: uid('gst'), eventId, fullName: g.fullName,
      phone: '+99890' + Math.floor(1000000 + Math.random() * 8999999),
      group: g.group, family: '', accompanying: g.accompanying,
      invitationStatus: 'sent',
      attendanceStatus: Math.random() > 0.4 ? 'confirmed' : 'pending',
      notes: '', createdAt: new Date().toISOString(),
    });
  }

  await db.seatingTables.add({
    id: uid('tbl'), eventId, name: "Stol 1", capacity: 10, shape: 'round',
    x: 100, y: 100, width: 120, height: 120,
    createdAt: new Date().toISOString(),
  });
  await db.seatingTables.add({
    id: uid('tbl'), eventId, name: "Stol 2", capacity: 12, shape: 'rectangle',
    x: 300, y: 100, width: 200, height: 80,
    createdAt: new Date().toISOString(),
  });

  const expenses = [
    { title: "To‘yxona", category: "venue", planned: 50000000, actual: 52000000, paid: 30000000 },
    { title: "Ovqatlanish", category: "catering", planned: 60000000, actual: 58000000, paid: 58000000 },
    { title: "Suratga olish", category: "photography", planned: 8000000, actual: 8500000, paid: 5000000 },
    { title: "Bezash", category: "decoration", planned: 15000000, actual: 14000000, paid: 10000000 },
  ];
  for (const e of expenses) {
    await db.expenses.add({
      id: uid('exp'), eventId, title: e.title, category: e.category,
      planned: e.planned, actual: e.actual, paid: e.paid,
      currency: 'UZS', notes: '', createdAt: new Date().toISOString(),
    });
  }

  const vendors = [
    { name: "Registon saroyi", category: "venue", priceEstimate: 55000000, agreedPrice: 52000000 },
    { name: "Surat Ustasi", category: "photography", priceEstimate: 10000000, agreedPrice: 8500000 },
  ];
  for (const v of vendors) {
    await db.vendors.add({
      id: uid('vnd'), eventId, name: v.name, contactPerson: "Aloqa shaxsi",
      phone: "+998901234567", category: v.category, address: '',
      description: 'Demo', priceEstimate: v.priceEstimate, agreedPrice: v.agreedPrice,
      currency: 'UZS', paymentStatus: 'partial', favorite: false, notes: '',
      createdAt: new Date().toISOString(),
    });
  }

  const timeline = [
    { title: "Mehmonlar kelishi", startTime: "18:00", endTime: "18:30" },
    { title: "Nikoh marosimi", startTime: "18:30", endTime: "19:15" },
    { title: "Bayram dasturxoni", startTime: "19:15", endTime: "20:30" },
    { title: "Musiqa va raqs", startTime: "20:30", endTime: "23:00" },
  ];
  let order = 0;
  for (const t of timeline) {
    await db.timelines.add({
      id: uid('tml'), eventId, title: t.title,
      startTime: t.startTime, endTime: t.endTime,
      location: '', responsible: '', description: '',
      status: 'planned', order: order++,
    });
  }

  const checklistItems = [
    { title: "To‘yxonani bron qilish", category: "venue", priority: "high" as const },
    { title: "Taklifnomalarni yuborish", category: "invitations", priority: "high" as const },
    { title: "Menyu tanlash", category: "catering", priority: "medium" as const },
    { title: "Kelin-kuyov liboslari", category: "clothing", priority: "medium" as const },
    { title: "Suratchi bilan uchrashuv", category: "photography", priority: "low" as const },
  ];
  for (const c of checklistItems) {
    await db.checklists.add({
      id: uid('chk'), eventId, title: c.title, category: c.category,
      responsible: '', priority: c.priority, completed: false,
      createdAt: new Date().toISOString(),
    });
  }
}

export async function resetDemoData(userId: string, organizerName: string) {
  const userEvents = await db.events.where('userId').equals(userId).toArray();
  for (const ev of userEvents) {
    await db.guests.where('eventId').equals(ev.id).delete();
    await db.seatingTables.where('eventId').equals(ev.id).delete();
    await db.expenses.where('eventId').equals(ev.id).delete();
    await db.vendors.where('eventId').equals(ev.id).delete();
    await db.timelines.where('eventId').equals(ev.id).delete();
    await db.checklists.where('eventId').equals(ev.id).delete();
    await db.invitations.where('eventId').equals(ev.id).delete();
  }
  await db.events.where('userId').equals(userId).delete();
  return seedDemoDataForUser(userId, organizerName);
}
