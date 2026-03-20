import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await req.json();
  const fields: string[] = [];
  const values: unknown[] = [];

  if (body.status !== undefined) { fields.push('status = ?'); values.push(body.status); }
  if (body.crm_stage !== undefined) { fields.push('crm_stage = ?'); values.push(body.crm_stage); }
  if (body.notes !== undefined) { fields.push('notes = ?'); values.push(body.notes); }
  if (body.email !== undefined) { fields.push('email = ?'); values.push(body.email); }

  if (!fields.length) return NextResponse.json({ error: 'Nothing to update' }, { status: 400 });

  fields.push("updated_at = datetime('now')");
  values.push(id);

  db.prepare(`UPDATE contacts SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return NextResponse.json({ success: true });
}
