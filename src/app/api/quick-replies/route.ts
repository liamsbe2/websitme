import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  const replies = db.prepare('SELECT * FROM quick_replies ORDER BY order_no ASC').all();
  return NextResponse.json({ replies });
}

export async function POST(req: NextRequest) {
  const { label, message } = await req.json();
  if (!label || !message) return NextResponse.json({ error: 'label and message required' }, { status: 400 });

  const maxOrder = (db.prepare('SELECT MAX(order_no) as m FROM quick_replies').get() as { m: number }).m ?? 0;
  const result = db.prepare('INSERT INTO quick_replies (label, message, order_no) VALUES (?, ?, ?)').run(label, message, maxOrder + 1);
  return NextResponse.json({ success: true, id: result.lastInsertRowid });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  db.prepare('DELETE FROM quick_replies WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
