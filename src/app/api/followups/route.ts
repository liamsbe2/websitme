import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  const followups = db.prepare(`
    SELECT f.*, c.name as contact_name, c.phone as contact_phone
    FROM followups f JOIN contacts c ON f.contact_id = c.id
    ORDER BY f.scheduled_at ASC
  `).all();
  return NextResponse.json({ followups });
}

export async function POST(req: NextRequest) {
  const { contact_id, message, delay_days = 3 } = await req.json();
  if (!contact_id || !message) return NextResponse.json({ error: 'contact_id and message required' }, { status: 400 });

  const scheduledAt = new Date(Date.now() + delay_days * 24 * 60 * 60 * 1000).toISOString();
  const result = db.prepare("INSERT INTO followups (contact_id, scheduled_at, message) VALUES (?, ?, ?)").run(contact_id, scheduledAt, message);
  return NextResponse.json({ success: true, id: result.lastInsertRowid });
}

export async function PATCH(req: NextRequest) {
  const { id, status } = await req.json();
  db.prepare("UPDATE followups SET status = ? WHERE id = ?").run(status, id);
  return NextResponse.json({ success: true });
}
