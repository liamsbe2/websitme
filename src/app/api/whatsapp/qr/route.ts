import { NextResponse } from 'next/server';
import { getQRCode, getWAStatus } from '@/lib/whatsapp-client';

export async function GET() {
  const status = getWAStatus();
  const qr = getQRCode();
  return NextResponse.json({ status, qr });
}
