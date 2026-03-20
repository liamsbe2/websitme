import { NextRequest, NextResponse } from 'next/server';
import { createTransporter, buildEmailHtml } from '@/lib/mailer';

export async function POST(req: NextRequest) {
  const { to, subject, body } = await req.json();

  if (!to || !subject || !body) {
    return NextResponse.json({ error: 'to, subject, and body are required' }, { status: 400 });
  }

  const agencyName = process.env.AGENCY_NAME ?? 'Our Agency';
  const agencyWebsite = process.env.AGENCY_WEBSITE ?? '';

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"${agencyName}" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html: buildEmailHtml(body, agencyName, agencyWebsite),
    });
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Email send failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
