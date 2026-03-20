import type { Business } from '@/types';

const API_KEY = process.env.GOOGLE_MAPS_API_KEY!;
const BASE = 'https://maps.googleapis.com/maps/api/place';

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function textSearch(query: string, pageToken?: string): Promise<{ results: { place_id: string }[]; next_page_token?: string }> {
  const params = new URLSearchParams({ key: API_KEY });
  if (pageToken) {
    params.set('pagetoken', pageToken);
  } else {
    params.set('query', query);
  }
  const res = await fetch(`${BASE}/textsearch/json?${params}`);
  return res.json();
}

async function getPlaceDetails(place_id: string): Promise<Business | null> {
  const fields = 'place_id,name,formatted_address,formatted_phone_number,website,rating,user_ratings_total,types,geometry,utc_offset';
  const params = new URLSearchParams({ place_id, fields, key: API_KEY });
  const res = await fetch(`${BASE}/details/json?${params}`);
  const data = await res.json();
  if (data.status !== 'OK') return null;
  const r = data.result;
  return {
    place_id: r.place_id,
    name: r.name,
    address: r.formatted_address,
    phone: r.formatted_phone_number,
    rating: r.rating,
    review_count: r.user_ratings_total,
    categories: r.types?.filter((t: string) => !t.startsWith('point_of_interest') && t !== 'establishment') ?? [],
    lat: r.geometry?.location?.lat,
    lng: r.geometry?.location?.lng,
    utc_offset_minutes: r.utc_offset,
    // Only keep if no website
    ...(r.website ? { _hasWebsite: true } : {}),
  } as Business & { _hasWebsite?: boolean };
}

export async function searchBusinessesWithoutWebsite(
  keyword: string,
  location: string,
  onProgress?: (page: number) => void
): Promise<Business[]> {
  const query = `${keyword} in ${location}`;
  const placeIds = new Set<string>();

  // Page 1
  onProgress?.(1);
  const page1 = await textSearch(query);
  page1.results.forEach((r) => placeIds.add(r.place_id));

  // Page 2
  if (page1.next_page_token) {
    await sleep(2000);
    onProgress?.(2);
    const page2 = await textSearch(query, page1.next_page_token);
    page2.results.forEach((r) => placeIds.add(r.place_id));

    // Page 3
    if (page2.next_page_token) {
      await sleep(2000);
      onProgress?.(3);
      const page3 = await textSearch(query, page2.next_page_token);
      page3.results.forEach((r) => placeIds.add(r.place_id));
    }
  }

  // Fetch details in batches of 10
  const ids = Array.from(placeIds);
  const businesses: Business[] = [];

  for (let i = 0; i < ids.length; i += 10) {
    const batch = ids.slice(i, i + 10);
    const details = await Promise.all(batch.map(getPlaceDetails));
    for (const d of details) {
      if (!d) continue;
      const { _hasWebsite, ...business } = d as Business & { _hasWebsite?: boolean };
      if (!_hasWebsite) businesses.push(business);
    }
  }

  // Sort by review count descending
  return businesses.sort((a, b) => (b.review_count ?? 0) - (a.review_count ?? 0));
}
