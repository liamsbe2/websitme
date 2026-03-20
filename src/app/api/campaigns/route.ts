import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  const campaigns = db.prepare('SELECT * FROM campaigns ORDER BY created_at DESC').all();
  return NextResponse.json({ campaigns });
}

export async function POST(req: NextRequest) {
  const { name, keyword, cities, radius, min_rating, min_reviews } = await req.json();
  if (!name || !keyword || !cities) return NextResponse.json({ error: 'name, keyword, cities required' }, { status: 400 });

  const citiesJson = Array.isArray(cities) ? JSON.stringify(cities) : cities;
  const result = db.prepare(`
    INSERT INTO campaigns (name, keyword, cities, radius, min_rating, min_reviews)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(name, keyword, citiesJson, radius ?? 5000, min_rating ?? 0, min_reviews ?? 0);

  return NextResponse.json({ success: true, id: result.lastInsertRowid });
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  db.prepare('DELETE FROM campaigns WHERE id = ?').run(id);
  return NextResponse.json({ success: true });
}
