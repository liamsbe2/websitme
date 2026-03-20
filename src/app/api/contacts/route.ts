import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const stage = searchParams.get('stage');

  let query = 'SELECT * FROM contacts';
  const conditions: string[] = [];
  const params: string[] = [];

  if (status && status !== 'all') { conditions.push("status = ?"); params.push(status); }
  if (stage && stage !== 'all') { conditions.push("crm_stage = ?"); params.push(stage); }
  if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
  query += ' ORDER BY created_at DESC';

  const contacts = db.prepare(query).all(...params);
  return NextResponse.json({ contacts });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { place_id, name, address, phone, email, contact_method } = body;

  if (!place_id || !name) {
    return NextResponse.json({ error: 'place_id and name are required' }, { status: 400 });
  }

  try {
    const result = db.prepare(`
      INSERT INTO contacts (place_id, name, address, phone, email, contact_method, status, crm_stage)
      VALUES (?, ?, ?, ?, ?, ?, 'sent', 'contacted')
      ON CONFLICT(place_id) DO UPDATE SET
        status = 'sent', contact_method = excluded.contact_method, updated_at = datetime('now')
    `).run(place_id, name, address, phone ?? null, email ?? null, contact_method ?? 'whatsapp');

    return NextResponse.json({ success: true, id: result.lastInsertRowid });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Insert failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
