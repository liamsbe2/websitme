import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function PATCH(req: NextRequest) {
  const { id, crm_stage } = await req.json();
  if (!id || !crm_stage) return NextResponse.json({ error: 'id and crm_stage required' }, { status: 400 });

  db.prepare("UPDATE contacts SET crm_stage = ?, updated_at = datetime('now') WHERE id = ?").run(crm_stage, id);
  return NextResponse.json({ success: true });
}
