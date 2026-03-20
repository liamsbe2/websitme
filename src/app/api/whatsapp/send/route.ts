import { NextRequest, NextResponse } from 'next/server';
import { sendWhatsAppMessage } from '@/lib/whatsapp-client';
import db from '@/lib/db';

export async function POST(req: NextRequest) {
  const { phone, message, contactId } = await req.json();

  if (!phone || !message) {
    return NextResponse.json({ error: 'phone and message are required' }, { status: 400 });
  }

  const result = await sendWhatsAppMessage(phone, message);

  // Update contact status if contactId provided
  if (contactId && result.success) {
    db.prepare("UPDATE contacts SET status = 'sent', updated_at = datetime('now') WHERE id = ?").run(contactId);
  }

  return NextResponse.json(result);
}
