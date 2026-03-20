import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';
import { generateProposalPDF } from '@/lib/proposal-generator';
import { generateProposalSection } from '@/lib/ai-message';
import type { Contact } from '@/types';

export async function POST(req: NextRequest) {
  const { contactId } = await req.json();
  const contact = db.prepare('SELECT * FROM contacts WHERE id = ?').get(contactId) as Contact | undefined;
  if (!contact) return NextResponse.json({ error: 'Contact not found' }, { status: 404 });

  const category = ''; // Could be stored in DB later
  const recommendationText = await generateProposalSection(contact.name, category || 'local business');

  const pdfBuffer = await generateProposalPDF({
    contact,
    agencyName: process.env.AGENCY_NAME ?? 'Our Agency',
    agencyWebsite: process.env.AGENCY_WEBSITE ?? '',
    agencyEmail: process.env.GMAIL_USER ?? '',
    recommendationText,
  });

  return new Response(pdfBuffer as unknown as BodyInit, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="proposal-${contact.name.replace(/\s+/g, '-')}.pdf"`,
    },
  });
}
