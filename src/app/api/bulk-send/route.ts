import { NextRequest, NextResponse } from 'next/server';
import { processBulkQueue, getQueueState } from '@/lib/send-queue';
import { sendWhatsAppMessage } from '@/lib/whatsapp-client';
import { generateOutreachMessage } from '@/lib/ai-message';
import { isBusinessHours } from '@/lib/business-hours';
import db from '@/lib/db';
import type { Business } from '@/types';

export async function POST(req: NextRequest) {
  const q = getQueueState();
  if (q.running) return NextResponse.json({ error: 'Bulk send already running' }, { status: 409 });

  const { businesses, businessHoursOnly } = await req.json() as { businesses: Business[]; businessHoursOnly: boolean };
  const delay = parseInt(process.env.BULK_SEND_DELAY_MS ?? '3000');
  const agencyName = process.env.AGENCY_NAME ?? 'Our Agency';
  const agencyWebsite = process.env.AGENCY_WEBSITE ?? '';

  // Filter by business hours if requested
  const toSend = businessHoursOnly
    ? businesses.filter((b) => b.utc_offset_minutes != null && isBusinessHours(b.utc_offset_minutes!))
    : businesses;

  // Run in background (don't await)
  processBulkQueue(
    toSend.map((b) => ({ business: b, message: '', channel: 'whatsapp' as const })),
    async (item) => {
      const { business } = item;
      if (!business.phone) return { success: false, skipped: true, reason: 'no_phone' };

      try {
        const generated = await generateOutreachMessage({
          businessName: business.name,
          category: business.categories?.[0] ?? 'local business',
          city: business.address?.split(',').slice(-2, -1)[0]?.trim() ?? '',
          reviewCount: business.review_count,
          rating: business.rating,
          agencyName,
          agencyWebsite,
        });

        const result = await sendWhatsAppMessage(business.phone, generated.whatsappText);

        if (result.success) {
          db.prepare(`
            INSERT INTO contacts (place_id, name, address, phone, contact_method, status, crm_stage)
            VALUES (?, ?, ?, ?, 'whatsapp', 'sent', 'contacted')
            ON CONFLICT(place_id) DO UPDATE SET status='sent', updated_at=datetime('now')
          `).run(business.place_id, business.name, business.address, business.phone);
        }

        return result;
      } catch (err: unknown) {
        return { success: false, reason: err instanceof Error ? err.message : 'error' };
      }
    },
    delay
  );

  return NextResponse.json({ success: true, queued: toSend.length });
}
