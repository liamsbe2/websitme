export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { initWhatsApp } = await import('./lib/whatsapp-client');
    const { sendWhatsAppMessage } = await import('./lib/whatsapp-client');
    const db = (await import('./lib/db')).default;

    // Initialize WhatsApp client
    initWhatsApp();

    // Cron: every 60 seconds — process due follow-ups and scheduled sends
    setInterval(async () => {
      const now = new Date().toISOString();

      // Process due follow-ups
      const dueFollowups = db.prepare(`
        SELECT f.*, c.phone, c.name as business_name
        FROM followups f JOIN contacts c ON f.contact_id = c.id
        WHERE f.status = 'pending' AND f.scheduled_at <= ?
      `).all(now) as { id: number; phone: string; message: string; business_name: string }[];

      for (const f of dueFollowups) {
        if (!f.phone) continue;
        try {
          const result = await sendWhatsAppMessage(f.phone, f.message);
          if (result.success) {
            db.prepare("UPDATE followups SET status = 'sent' WHERE id = ?").run(f.id);
          }
        } catch { /* ignore */ }
      }

      // Process scheduled sends
      const dueSends = db.prepare(`
        SELECT s.*, c.phone
        FROM scheduled_sends s JOIN contacts c ON s.contact_id = c.id
        WHERE s.status = 'pending' AND s.send_at <= ?
      `).all(now) as { id: number; phone: string; message: string; channel: string }[];

      for (const s of dueSends) {
        if (s.channel !== 'whatsapp' || !s.phone) continue;
        try {
          const result = await sendWhatsAppMessage(s.phone, s.message);
          if (result.success) {
            db.prepare("UPDATE scheduled_sends SET status = 'sent' WHERE id = ?").run(s.id);
          }
        } catch { /* ignore */ }
      }
    }, 60_000);
  }
}
