import { NextResponse } from 'next/server';
import { getQueueState } from '@/lib/send-queue';

export async function GET() {
  return NextResponse.json(getQueueState());
}
