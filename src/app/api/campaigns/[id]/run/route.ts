import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { searchBusinessesWithoutWebsite } from '@/lib/google-maps';
import type { Campaign } from '@/types';

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const campaign = db.prepare('SELECT * FROM campaigns WHERE id = ?').get(id) as Campaign | undefined;
  if (!campaign) return NextResponse.json({ error: 'Campaign not found' }, { status: 404 });

  const cities: string[] = JSON.parse(campaign.cities);
  const allBusinesses = [];

  for (const city of cities) {
    try {
      const businesses = await searchBusinessesWithoutWebsite(campaign.keyword, city);
      const filtered = businesses.filter((b) => {
        if (campaign.min_rating && (b.rating ?? 0) < campaign.min_rating) return false;
        if (campaign.min_reviews && (b.review_count ?? 0) < campaign.min_reviews) return false;
        return true;
      });
      allBusinesses.push(...filtered);
    } catch { /* skip failed city */ }
  }

  // Deduplicate by place_id
  const seen = new Set<string>();
  const unique = allBusinesses.filter((b) => {
    if (seen.has(b.place_id)) return false;
    seen.add(b.place_id);
    return true;
  });

  db.prepare("UPDATE campaigns SET last_run_at = datetime('now') WHERE id = ?").run(id);

  return NextResponse.json({ businesses: unique, total: unique.length });
}
