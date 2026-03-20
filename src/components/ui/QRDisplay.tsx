'use client';
import { useEffect, useState } from 'react';

export function QRDisplay() {
  const [status, setStatus] = useState<'initializing' | 'qr' | 'authenticated' | 'disconnected'>('initializing');
  const [qr, setQr] = useState<string | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    async function poll() {
      try {
        const res = await fetch('/api/whatsapp/qr');
        const data = await res.json();
        setStatus(data.status);
        setQr(data.qr);
        if (data.status === 'authenticated') clearInterval(interval);
      } catch { /* ignore */ }
    }

    poll();
    interval = setInterval(poll, 3000);
    return () => clearInterval(interval);
  }, []);

  if (status === 'authenticated') {
    return (
      <div className="flex flex-col items-center gap-4 py-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="text-green-700 font-semibold text-lg">WhatsApp Connected!</p>
        <p className="text-gray-500 text-sm">You can now send messages automatically.</p>
      </div>
    );
  }

  if (status === 'qr' && qr) {
    return (
      <div className="flex flex-col items-center gap-4 py-4">
        <p className="text-gray-700 font-medium">Scan this QR code with your WhatsApp</p>
        <p className="text-gray-500 text-sm text-center">Open WhatsApp → Settings → Linked Devices → Link a Device</p>
        <img src={qr} alt="WhatsApp QR Code" className="w-64 h-64 border-4 border-green-500 rounded-lg" />
        <p className="text-xs text-gray-400 animate-pulse">Waiting for scan...</p>
      </div>
    );
  }

  if (status === 'disconnected') {
    return (
      <div className="flex flex-col items-center gap-4 py-8">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
          <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <p className="text-red-600 font-semibold">WhatsApp Disconnected</p>
        <button onClick={() => window.location.reload()} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Reconnect</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-8">
      <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-gray-500">Initializing WhatsApp...</p>
    </div>
  );
}
