'use client';
import { useState, useEffect } from 'react';
import type { Business, QueueState } from '@/types';

interface Props {
  businesses: Business[];
  onDone: () => void;
}

export function BulkSendBar({ businesses, onDone }: Props) {
  const [running, setRunning] = useState(false);
  const [businessHoursOnly, setBusinessHoursOnly] = useState(false);
  const [queue, setQueue] = useState<QueueState | null>(null);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(async () => {
      const res = await fetch('/api/bulk-send/status');
      const data: QueueState = await res.json();
      setQueue(data);
      if (!data.running) {
        setRunning(false);
        clearInterval(interval);
        onDone();
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [running, onDone]);

  async function startBulk() {
    setRunning(true);
    await fetch('/api/bulk-send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ businesses, businessHoursOnly }),
    });
  }

  const withPhone = businesses.filter((b) => b.phone).length;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-30 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center gap-4 flex-wrap">
        {!running ? (
          <>
            <span className="text-sm text-gray-600">
              <strong>{businesses.length}</strong> results · <strong>{withPhone}</strong> with phone
            </span>
            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={businessHoursOnly}
                onChange={(e) => setBusinessHoursOnly(e.target.checked)}
                className="rounded"
              />
              Business hours only (9am–6pm)
            </label>
            <button
              onClick={startBulk}
              disabled={withPhone === 0}
              className="ml-auto px-5 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
            >
              💬 Send to All {withPhone} businesses
            </button>
          </>
        ) : (
          <div className="flex-1 flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-gray-600">
                  {queue?.current ? `Sending to: ${queue.current}` : 'Processing...'}
                </span>
                <span className="font-medium">{(queue?.sent ?? 0) + (queue?.failed ?? 0) + (queue?.skipped ?? 0)} / {queue?.total ?? 0}</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full transition-all"
                  style={{ width: `${queue?.total ? (((queue.sent + queue.failed + queue.skipped) / queue.total) * 100) : 0}%` }}
                />
              </div>
              {queue && (
                <div className="flex gap-4 text-xs text-gray-500 mt-1">
                  <span className="text-green-600">✓ {queue.sent} sent</span>
                  {queue.skipped > 0 && <span className="text-yellow-600">↷ {queue.skipped} skipped</span>}
                  {queue.failed > 0 && <span className="text-red-600">✗ {queue.failed} failed</span>}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
