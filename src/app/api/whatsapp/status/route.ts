import { NextResponse } from 'next/server';
import { getWAStatus } from '@/lib/whatsapp-client';

export async function GET() {
  return NextResponse.json({ status: getWAStatus() });
}
