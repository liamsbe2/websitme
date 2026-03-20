'use client';
import { useEffect, useState } from 'react';

interface ReplyEvent {
  phone: string;
  message: string;
  contactName?: string;
  contactId?: number;
  time: string;
}

export function ReplyNotificationListener() {
  const [notification, setNotification] = useState<ReplyEvent | null>(null);

  useEffect(() => {
    const es = new EventSource('/api/whatsapp/replies');
    es.onmessage = (e) => {
      try {
        const data: ReplyEvent = JSON.parse(e.data);
        setNotification(data);
        setTimeout(() => setNotification(null), 6000);
      } catch { /* ignore */ }
    };
    return () => es.close();
  }, []);

  if (!notification) return null;

  return (
    <div className="fixed top-4 right-4 z-50 bg-green-700 text-white rounded-xl shadow-xl p-4 max-w-sm animate-bounce-once">
      <div className="flex items-start gap-3">
        <span className="text-2xl">💬</span>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">
            {notification.contactName ?? notification.phone} replied!
          </p>
          <p className="text-green-200 text-sm mt-1 line-clamp-2">{notification.message}</p>
        </div>
        <button onClick={() => setNotification(null)} className="text-green-300 hover:text-white text-lg leading-none">×</button>
      </div>
    </div>
  );
}
