import type { Business, QueueState } from '@/types';

declare global {
  // eslint-disable-next-line no-var
  var __sendQueue: QueueState | undefined;
}

export function getQueueState(): QueueState {
  if (!global.__sendQueue) {
    global.__sendQueue = {
      total: 0, sent: 0, failed: 0, skipped: 0,
      current: null, running: false, errors: [],
    };
  }
  return global.__sendQueue;
}

export function resetQueue(total: number) {
  global.__sendQueue = {
    total, sent: 0, failed: 0, skipped: 0,
    current: null, running: true, errors: [],
  };
}

export function updateQueue(patch: Partial<QueueState>) {
  const q = getQueueState();
  Object.assign(q, patch);
}

export function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export type BulkSendItem = {
  business: Business;
  message: string;
  channel: 'whatsapp' | 'email' | 'both';
  email?: string;
};

// In-memory queue processor — called from API route
export async function processBulkQueue(
  items: BulkSendItem[],
  sendFn: (item: BulkSendItem) => Promise<{ success: boolean; skipped?: boolean; reason?: string }>,
  delayMs = 3000
) {
  resetQueue(items.length);

  for (const item of items) {
    const q = getQueueState();
    q.current = item.business.name;

    const result = await sendFn(item);

    if (result.success) {
      q.sent++;
    } else if (result.skipped) {
      q.skipped++;
      q.errors.push({ name: item.business.name, reason: result.reason ?? 'skipped' });
    } else {
      q.failed++;
      q.errors.push({ name: item.business.name, reason: result.reason ?? 'unknown' });
    }

    await sleep(delayMs);
  }

  const q = getQueueState();
  q.current = null;
  q.running = false;
}
