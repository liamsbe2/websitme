import { NextRequest, NextResponse } from 'next/server';
import { searchBusinessesWithoutWebsite } from '@/lib/google-maps';
import db from '@/lib/db';
import crypto from 'crypto';

export async function POST(req: NextRequest) {
  const { keyword, location, radius } = await req.json();

  if (!keyword || !location) {
    return NextResponse.json({ error: 'keyword and location are required' }, { status: 400 });
  }

  // Check cache (24h TTL)
  const cacheKey = crypto.createHash('md5').update(`${keyword}|${location}|${radius}`).digest('hex');
  const cached = db.prepare("SELECT results, created_at FROM search_cache WHERE cache_key = ?").get(cacheKey) as { results: string; created_at: string } | undefined;

  if (cached) {
    const age = Date.now() - new Date(cached.created_at).getTime();
    if (age < 24 * 60 * 60 * 1000) {
      return NextResponse.json({ businesses: JSON.parse(cached.results), cached: true });
    }
    db.prepare("DELETE FROM search_cache WHERE cache_key = ?").run(cacheKey);
  }

  try {
    const businesses = await searchBusinessesWithoutWebsite(keyword, location);

    // Save to cache
    db.prepare("INSERT OR REPLACE INTO search_cache (cache_key, results) VALUES (?, ?)").run(cacheKey, JSON.stringify(businesses));

    return NextResponse.json({ businesses, cached: false });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Search failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
