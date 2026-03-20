import { subscribeToReplies } from '@/lib/whatsapp-client';
import db from '@/lib/db';

export async function GET() {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      const send = (data: string) => {
        // Find contact by phone and save reply
        try {
          const parsed = JSON.parse(data);
          const contact = db.prepare("SELECT id, name FROM contacts WHERE phone LIKE ?")
            .get(`%${parsed.phone.slice(-8)}%`) as { id: number; name: string } | undefined;

          if (contact) {
            db.prepare("INSERT INTO replies (contact_id, message) VALUES (?, ?)").run(contact.id, parsed.message);
            db.prepare("UPDATE contacts SET status = 'replied', updated_at = datetime('now') WHERE id = ?").run(contact.id);
            // Broadcast with contact name
            const enriched = JSON.stringify({ ...parsed, contactName: contact.name, contactId: contact.id });
            controller.enqueue(encoder.encode(`data: ${enriched}\n\n`));
          } else {
            controller.enqueue(encoder.encode(`data: ${data}\n\n`));
          }
        } catch {
          controller.enqueue(encoder.encode(`data: ${data}\n\n`));
        }
      };

      const unsubscribe = subscribeToReplies(send);

      // Heartbeat every 25s to keep connection alive
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': heartbeat\n\n'));
        } catch {
          clearInterval(heartbeat);
        }
      }, 25000);

      // Cleanup on close
      return () => {
        unsubscribe();
        clearInterval(heartbeat);
      };
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
