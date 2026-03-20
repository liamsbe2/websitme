import { NextRequest, NextResponse } from 'next/server';
import { generateOutreachMessage } from '@/lib/ai-message';

export async function POST(req: NextRequest) {
  const { businessName, category, city, reviewCount, rating } = await req.json();

  if (!businessName || !city) {
    return NextResponse.json({ error: 'businessName and city are required' }, { status: 400 });
  }

  try {
    const message = await generateOutreachMessage({
      businessName,
      category: category ?? 'local business',
      city,
      reviewCount,
      rating,
    });
    return NextResponse.json(message);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'AI generation failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
