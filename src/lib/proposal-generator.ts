import React from 'react';
import { Document, Page, Text, View, StyleSheet, renderToBuffer } from '@react-pdf/renderer';
import type { Contact } from '@/types';

const styles = StyleSheet.create({
  page: { padding: 48, fontFamily: 'Helvetica', fontSize: 11, color: '#1a1a1a' },
  cover: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  coverTitle: { fontSize: 28, fontFamily: 'Helvetica-Bold', color: '#1e40af', marginBottom: 8 },
  coverSub: { fontSize: 14, color: '#4b5563', marginBottom: 4 },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 14, fontFamily: 'Helvetica-Bold', color: '#1e40af', marginBottom: 8, borderBottom: '1pt solid #dbeafe', paddingBottom: 4 },
  text: { lineHeight: 1.6, marginBottom: 6, color: '#374151' },
  bullet: { flexDirection: 'row', marginBottom: 4 },
  bulletDot: { width: 12, color: '#2563eb' },
  row: { flexDirection: 'row', borderBottom: '1pt solid #f3f4f6', paddingVertical: 6 },
  cell: { flex: 1 },
  cellBold: { flex: 1, fontFamily: 'Helvetica-Bold' },
  headerRow: { flexDirection: 'row', backgroundColor: '#eff6ff', paddingVertical: 8, marginBottom: 4 },
  footer: { position: 'absolute', bottom: 32, left: 48, right: 48, textAlign: 'center', color: '#9ca3af', fontSize: 9 },
});

interface ProposalData {
  contact: Contact;
  agencyName: string;
  agencyWebsite: string;
  agencyEmail: string;
  recommendationText: string;
}

export async function generateProposalPDF(data: ProposalData): Promise<Buffer> {
  const { contact, agencyName, agencyWebsite, agencyEmail, recommendationText } = data;
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  const doc = React.createElement(Document, {},
    // Cover Page
    React.createElement(Page, { size: 'A4', style: styles.page },
      React.createElement(View, { style: styles.cover },
        React.createElement(Text, { style: styles.coverTitle }, agencyName),
        React.createElement(Text, { style: styles.coverSub }, 'Website Proposal'),
        React.createElement(Text, { style: { ...styles.coverSub, fontSize: 18, fontFamily: 'Helvetica-Bold', marginTop: 16 } }, contact.name),
        React.createElement(Text, { style: { ...styles.coverSub, marginTop: 8 } }, date),
      ),
      React.createElement(Text, { style: styles.footer }, `Prepared by ${agencyName} · ${agencyWebsite}`)
    ),

    // Content Page
    React.createElement(Page, { size: 'A4', style: styles.page },
      // About Us
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, 'About Us'),
        React.createElement(Text, { style: styles.text }, `${agencyName} is a professional web & app development agency specializing in helping local businesses establish a powerful online presence. We build fast, modern, and affordable websites tailored to your specific business needs.`),
      ),

      // Recommendation
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, `Our Recommendation for ${contact.name}`),
        React.createElement(Text, { style: styles.text }, recommendationText),
      ),

      // Services
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, 'What We Offer'),
        ...[
          'Custom website design (mobile-friendly & fast)',
          'Local SEO optimization to attract more customers',
          'Online booking / contact forms / WhatsApp integration',
          'Google Maps & social media integration',
          'Ongoing support and maintenance',
        ].map((item) =>
          React.createElement(View, { style: styles.bullet, key: item },
            React.createElement(Text, { style: styles.bulletDot }, '• '),
            React.createElement(Text, { style: { ...styles.text, marginBottom: 0 } }, item),
          )
        ),
      ),

      React.createElement(Text, { style: styles.footer }, `${agencyName} · ${agencyWebsite} · ${agencyEmail}`)
    ),

    // Pricing Page
    React.createElement(Page, { size: 'A4', style: styles.page },
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, 'Pricing Packages'),

        // Header
        React.createElement(View, { style: styles.headerRow },
          React.createElement(Text, { style: styles.cellBold }, 'Package'),
          React.createElement(Text, { style: styles.cellBold }, 'Price'),
          React.createElement(Text, { style: { ...styles.cell, flex: 2 } }, 'Includes'),
        ),

        ...[
          ['Essentiel', '800 DH', 'Site 5 pages, adapté mobile, formulaire de contact, 1 mois de support'],
          ['Professionnel', '1 500 DH', 'Site 10 pages, SEO, réservation en ligne, blog, 3 mois de support'],
          ['Premium', '2 800 DH', 'Design personnalisé, boutique en ligne, WhatsApp, 6 mois de support'],
        ].map(([pkg, price, includes]) =>
          React.createElement(View, { style: styles.row, key: pkg },
            React.createElement(Text, { style: styles.cellBold }, pkg),
            React.createElement(Text, { style: styles.cell }, price),
            React.createElement(Text, { style: { ...styles.cell, flex: 2 } }, includes),
          )
        ),
      ),

      // Timeline
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, 'Timeline'),
        ...[
          ['Week 1', 'Discovery & Planning — understanding your business and goals'],
          ['Week 2–3', 'Design & Development — building your custom website'],
          ['Week 4', 'Review, Testing & Launch — going live!'],
        ].map(([week, desc]) =>
          React.createElement(View, { style: styles.row, key: week },
            React.createElement(Text, { style: styles.cellBold }, week),
            React.createElement(Text, { style: { ...styles.cell, flex: 3 } }, desc),
          )
        ),
      ),

      // Next Steps
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.sectionTitle }, 'Next Steps'),
        React.createElement(Text, { style: styles.text }, `Ready to get started? Reply to this message or contact us directly to schedule your FREE 15-minute consultation. We would love to learn more about ${contact.name} and show you exactly what we can build for you.`),
        React.createElement(Text, { style: { ...styles.text, fontFamily: 'Helvetica-Bold', color: '#2563eb' } }, `📧 ${agencyEmail}   🌐 ${agencyWebsite}`),
      ),

      React.createElement(Text, { style: styles.footer }, `${agencyName} · ${agencyWebsite} · ${agencyEmail}`)
    )
  );

  return renderToBuffer(doc);
}
